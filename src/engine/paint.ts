import { FIRST_LETTER, GLYPH_COUNT } from "./glyphs";

/**
 * Everything is composed on a 1920 x 1080 sheet, in pixels, with a depth.
 * `Sheet` collects letters and turns them into buffers for the GPU.
 */
const SHEET_W = 1920;
const SHEET_H = 1080;
export const CAMERA = 14;
/** One story asks for at most this many memories. */
export const MEMORIES = 6;
/** The part index for scenery that belongs to no single memory. */
export const SCENERY = MEMORIES;
export const PARTS = SCENERY + 1;
/** The first of these are what is left of each part when everything it names is taken out. Then comes the room, and the others have names. */
export const THINGS = 64;
/** The rooms of a book, and other places away from its picture. Only one can be seen at a time, so they all share this place. */
export const ROOM = PARTS;

export type RGB = [number, number, number];
export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;
export type Ramp = (t: number) => RGB;
export const ramp = (...stops: string[]): Ramp => {
  const c = stops.map(hex);
  return (t) => {
    const u = Math.max(0, Math.min(0.9999, t)) * (c.length - 1);
    return c.length === 1 ? c[0] : mix(c[Math.floor(u)], c[Math.floor(u) + 1], u % 1);
  };
};

export function random(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How something moves while its world lives: across and down in sheet pixels, a turn, a size, and how much of it is gone. `t` is in seconds. */
export type Live = (t: number) => [x: number, y: number, turn?: number, size?: number, gone?: number];
/** What something does later in its passage, at a word of its own. Where it is then, it stays, until the picture is whole. */
export type Deed = {
  /** The word at which it happens, or how far into the passage, from 0 to 1. */
  cue: string | number;
  /** The passage in which it happens, if whoever does it was painted in an earlier one and comes back. */
  part?: number;
  /** Seconds that it takes. */
  over?: number;
  /** Where it goes to, in sheet pixels from its place in the finished picture, and how it is turned and how large it is then. */
  to?: [number, number];
  turn?: number;
  size?: number;
  /** 1 if it vanishes, 0 if it comes back. */
  gone?: 0 | 1;
  /** How it moves from then on. */
  live?: Live;
};
/** Something that a passage names. It comes into the picture when its word is read, and has a life of its own there. */
export type Thing = {
  part: number;
  /** The word that names it, in the English text, or how far into the passage it comes, from 0 to 1. */
  cue: string | number;
  /** How far away it starts, in sheet pixels, when it walks, falls or flies in. */
  from: [number, number];
  live?: Live;
  /** How it moves in the finished picture, if that is different. */
  after?: Live;
  then: Deed[];
  /** The side that vanishes first, as a direction. Without one it crumbles all over. */
  fades: [number, number];
  /** It is only there while its passage is read, and never in the finished picture. */
  passing?: boolean;
  /** It belongs to the open air, and is not seen from inside the room of its passage. Some things are never seen in a room, not even in an open one. */
  outside?: boolean | "always";
  /** The other passages into whose rooms it comes along. */
  guest?: number[];
};
/** Where a passage goes indoors: from which word, until which, and the colour of the dark between the letters of its walls. An `open` one is another place under the sky. */
export type Room = { part: number; cue: string | number; until?: string | number; color: RGB; open?: boolean; live?: Live; walls: number };
type Place = Pick<Room, "until" | "open" | "live"> & { color: string; bare?: boolean };
/** So many rooms fit into a book. */
export const ROOMS = 16;
type Way = Partial<Omit<Thing, "part" | "cue">>;

export type Mark = {
  x: number;
  y: number;
  z?: number;
  size: number;
  rot?: number;
  color: RGB;
  alpha?: number;
  part: number;
  glyph?: number;
  /** Travel, in sheet pixels, along which this letter loops. */
  flow?: [number, number];
  speed?: number;
  sway?: number;
  /** 0 paints over what is behind it, 1 adds light to it. */
  glow?: number;
  /** Lies outside the sheet, and does not count towards the middle of its part. */
  extra?: boolean;
  /** Which thing it belongs to. A letter of a room says which one, as a fraction. */
  thing?: number;
};

export type Box = [number, number, number, number];
export type Buffers = {
  count: number;
  home: Float32Array;
  look: Uint8Array;
  misc: Float32Array;
  flow: Float32Array;
  /** The thing each letter belongs to, and when in its painting it comes, from 0 to 1. */
  cue: Float32Array;
  /** With the middle of each thing, its size from there and its edges (left, bottom, right, top), in units of the stage, and the point it turns around, which lies as deep as it does. */
  things: (Thing & { x: number; y: number; far: number; box: Box; pivot: [number, number] })[];
  rooms: Room[];
  /** Middle of each part, in sheet pixels, how far its furthest letter is, and how far most of them are. */
  centers: { x: number; y: number; reach: number; spread: number }[];
};


export class Sheet {
  readonly marks: Mark[] = [];
  readonly things: Thing[] = [...Array.from({ length: PARTS }, (_, part): Thing => ({ part, cue: 0, from: [0, 0], then: [], fades: [0, 0] })), { part: -1, cue: 0, from: [0, 0], then: [], fades: [0, 0], passing: true }];
  readonly rooms: Room[] = [];
  readonly r: () => number;
  /** What is being painted in each part. */
  private current = this.things.map((_, i) => i);
  constructor(seed: number) {
    this.r = random(seed);
  }
  range = (a: number, b: number) => a + (b - a) * this.r();
  /** Roughly normal, between -1 and 1. */
  soft = () => (this.r() + this.r() + this.r() - 1.5) / 1.5;
  pick = <T>(a: readonly T[]): T => a[Math.floor(this.r() * a.length)];
  add(m: Mark) {
    m.thing ??= this.current[m.part];
    this.marks.push(m);
  }
  /** What is painted in this part from here on is what `cue` names. */
  name(part: number, cue: string | number, way?: Way) {
    const same = way ? -1 : this.things.findIndex((t, i) => i > ROOM && t.part === part && t.cue === cue);
    if (same > 0) return void (this.current[part] = same);
    if (this.things.length === THINGS) throw new Error("too many things in one world");
    this.current[part] = this.things.push({ part, cue, from: [0, 0], then: [], fades: [0, 0], ...way }) - 1;
  }
  /** What is painted in this part from here on has no name. It grows with every word. */
  rest(part: number) {
    this.current[part] = part;
  }

  /**
   * While the passage is read from `cue` on, it takes place in here: whatever `paint` paints stands behind everybody, and the
   * world outside is not seen. With `bare`, what has no name in this part is outside too. Another passage can take place
   * between the same walls: it says the number that came back when they were painted.
   */
  room(part: number, cue: string | number, { color, bare, ...o }: Place, paint: number | (() => void)) {
    const walls = typeof paint === "number" ? paint : this.rooms.length;
    if (this.rooms.push({ part, cue, color: hex(color), walls, ...o }) > ROOMS) throw new Error("too many rooms in one world");
    if (bare) this.things[part].outside = true;
    if (typeof paint === "number") return walls;
    const before = this.current[part];
    this.current[part] = ROOM + walls / ROOMS / 2;
    paint();
    this.current[part] = before;
    return walls;
  }

  /** Lets the ground, the water and the sky run on past a 16:9 sheet, for wider windows, by folding their ends outwards. */
  widen() {
    const ends = new Map<number, [number, number]>();
    for (const { part, x } of this.marks) {
      const [a, b] = ends.get(part) ?? [x, x];
      ends.set(part, [Math.min(a, x), Math.max(b, x)]);
    }
    const [from, to, more] = [-60, SHEET_W + 60, 380];
    for (const m of this.marks.slice()) {
      const [a, b] = ends.get(m.part)!;
      if (m.part !== SCENERY && (a > 0 || b < SHEET_W)) continue;
      if (m.x < from + more) this.marks.push({ ...m, x: 2 * from - m.x, extra: true });
      if (m.x > to - more) this.marks.push({ ...m, x: 2 * to - m.x, extra: true });
    }
  }

  /** Draws everything smaller, keeping the middle of the sheet `right` pixels further over and its top at `down`. */
  shrink(k: number, right: number, down: number) {
    for (const m of this.marks) {
      m.x = (m.x - SHEET_W / 2) * k + SHEET_W / 2 + right;
      m.y = m.y * k + down;
      m.size *= k;
      if (m.flow) m.flow = [m.flow[0] * k, m.flow[1] * k];
    }
    const less = (live?: Live): Live | undefined =>
      live &&
      ((t) => {
        const [x, y, ...more] = live(t);
        return [x * k, y * k, ...more];
      });
    this.things.forEach((t, i) => {
      const then = t.then.map((d) => ({ ...d, to: d.to && ([d.to[0] * k, d.to[1] * k] as [number, number]), live: less(d.live) }));
      this.things[i] = { ...t, from: [t.from[0] * k, t.from[1] * k], live: less(t.live), after: less(t.after), then };
    });
    for (const r of this.rooms) r.live = less(r.live);
  }

  toBuffers(): Buffers {
    const order = this.marks.map((_, i) => i).sort((a, b) => (this.marks[a].z ?? 0) - (this.marks[b].z ?? 0) || a - b);
    const n = order.length;
    const home = new Float32Array(n * 4);
    const look = new Uint8Array(n * 4);
    const misc = new Float32Array(n * 4);
    const flow = new Float32Array(n * 4);
    const cue = new Float32Array(n * 2);
    const box = Array.from({ length: PARTS }, () => ({ x: 0, y: 0, n: 0 }));
    const { middles, far, edges, turnOf } = this.sequence();
    order.forEach((id, i) => {
      const m = this.marks[id];
      const z = m.z ?? 0;
      // Far letters are placed wider and drawn larger, so the front view matches the sheet at any depth.
      const k = (CAMERA - z) / CAMERA / 100;
      home.set([(m.x - SHEET_W / 2) * k, (SHEET_H / 2 - m.y) * k, z, m.size * k], i * 4);
      look.set([m.color[0] * 255, m.color[1] * 255, m.color[2] * 255, (m.alpha ?? 1) * 255], i * 4);
      misc.set([-(m.rot ?? 0), m.glyph ?? FIRST_LETTER + Math.floor(this.r() * (GLYPH_COUNT - FIRST_LETTER)), m.part, m.sway ?? 0.15], i * 4);
      flow.set([(m.flow?.[0] ?? 0) * k, -(m.flow?.[1] ?? 0) * k, m.speed ?? 0, m.glow ?? 0], i * 4);
      const which = m.thing ?? m.part;
      const thing = Math.floor(which);
      // A thing opens out from its middle. The rest of a part is painted in the order in which it was thought of.
      const turn = thing < PARTS ? turnOf[id] : Math.min(1, (Math.hypot(m.x - middles[thing].x, m.y - middles[thing].y) / far[thing]) * 0.8 + this.r() * 0.2);
      cue.set([which, turn], i * 2);
      if (m.extra || this.things[thing].passing) return;
      const b = box[m.part];
      b.x += m.x;
      b.y += m.y;
      b.n++;
    });
    const centers = box.map((b) => ({ x: b.n ? b.x / b.n : 960, y: b.n ? b.y / b.n : 540, reach: 0, spread: 0 }));
    for (const m of this.marks) {
      if (m.extra || this.things[Math.floor(m.thing ?? m.part)].passing) continue;
      const c = centers[m.part];
      const far = Math.hypot(m.x - c.x, m.y - c.y);
      c.reach = Math.max(c.reach, far);
      c.spread += far / box[m.part].n;
    }
    const place = (x: number, y: number): [number, number] => [(x - SHEET_W / 2) / 100, (SHEET_H / 2 - y) / 100];
    const things = this.things.map((t, i) => {
      const [x, y] = place(middles[i].x, middles[i].y);
      const { depth } = middles[i];
      const [left, top, right, bottom] = edges[i];
      return { ...t, x, y, far: far[i] / 100, box: [...place(left, bottom), ...place(right, top)] as Box, pivot: [x * depth, y * depth] as [number, number] };
    });
    return { count: n, home, look, misc, flow, cue, things, rooms: this.rooms, centers };
  }

  /** The middle, the size and the edges of each thing, and the order in which the rest of each part is painted. */
  private sequence() {
    const middles = this.things.map(() => ({ x: 0, y: 0, n: 0, depth: 0 }));
    const far = this.things.map(() => 1);
    const edges = middles.map((): Box => [Infinity, Infinity, -Infinity, -Infinity]);
    const rest: number[][] = Array.from({ length: PARTS }, () => []);
    this.marks.forEach((m, id) => {
      const thing = Math.floor(m.thing ?? m.part);
      if (thing < PARTS && !m.extra) rest[thing].push(id);
      const c = middles[thing];
      c.x += m.x;
      c.y += m.y;
      c.n++;
      c.depth += (CAMERA - (m.z ?? 0)) / CAMERA;
    });
    for (const c of middles) [c.x, c.y, c.depth] = c.n ? [c.x / c.n, c.y / c.n, c.depth / c.n] : [SHEET_W / 2, SHEET_H / 2, 1];
    for (const m of this.marks) {
      const thing = Math.floor(m.thing ?? m.part);
      far[thing] = Math.max(far[thing], Math.hypot(m.x - middles[thing].x, m.y - middles[thing].y));
      const e = edges[thing];
      [e[0], e[1], e[2], e[3]] = [Math.min(e[0], m.x), Math.min(e[1], m.y), Math.max(e[2], m.x), Math.max(e[3], m.y)];
    }
    const turnOf = new Float32Array(this.marks.length).fill(1);
    for (const ids of rest) ids.forEach((id, k) => (turnOf[id] = k / ids.length));
    return { middles, far, edges, turnOf };
  }
}

export type Draw = (g: CanvasRenderingContext2D) => void;

/**
 * Turns any drawing into letters. Each letter takes the colour under it and lies
 * along the nearest edge, the way a brushstroke follows a form.
 */
export function letterize(
  s: Sheet,
  draw: Draw,
  o: {
    x: number;
    y: number;
    w: number;
    h: number;
    part: number;
    z?: number;
    step?: number;
    size?: number;
    sway?: number;
    glow?: number;
    alpha?: number;
    flip?: boolean;
    /** A dark contour, as in miniature painting, so figures read against any ground. */
    outline?: string;
    /** Adds small letters where the drawing has fine detail, such as eyes and teeth. */
    fine?: boolean;
    color?: (c: RGB, u: number, v: number) => RGB;
  },
) {
  const W = Math.ceil(o.w);
  const H = Math.ceil(o.h);
  const step = o.step ?? 5;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  if (o.flip) {
    g.translate(W, 0);
    g.scale(-1, 1);
  }
  draw(g);
  if (o.outline) {
    const inner = document.createElement("canvas");
    inner.width = W;
    inner.height = H;
    inner.getContext("2d")!.drawImage(canvas, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 14; i++) g.drawImage(inner, Math.cos((i / 7) * Math.PI) * 4.5, Math.sin((i / 7) * Math.PI) * 4.5);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = o.outline;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    g.drawImage(inner, 0, 0);
  }
  const px = g.getImageData(0, 0, W, H).data;
  const small = document.createElement("canvas");
  small.width = Math.max(4, Math.round(W / 8));
  small.height = Math.max(4, Math.round(H / 8));
  const q = small.getContext("2d", { willReadFrequently: true })!;
  q.drawImage(canvas, 0, 0, small.width, small.height);
  const soft = q.getImageData(0, 0, small.width, small.height).data;
  const at = (x: number, y: number) => {
    const i = Math.max(0, Math.min(small.width - 1, x)) + Math.max(0, Math.min(small.height - 1, y)) * small.width;
    return soft[i * 4 + 3] + (soft[i * 4] + soft[i * 4 + 1] + soft[i * 4 + 2]) * 0.25;
  };
  // An undercoat of broad, darker letters, so no ground shows through between the strokes above it.
  const wide = step * 1.7;
  for (let y = wide / 2; y < H; y += wide)
    for (let x = wide / 2; x < W; x += wide) {
      const i = (Math.floor(x) + Math.floor(y) * W) * 4;
      if (px[i + 3] < 200) continue;
      const base: RGB = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255];
      const c = o.color ? o.color(base, x / W, y / H) : base;
      s.add({ x: o.x + x, y: o.y + y, z: (o.z ?? 0) - 0.02, size: wide * 2.1, rot: s.soft(), color: c.map((k) => k * 0.85) as RGB, alpha: o.alpha, part: o.part, sway: o.sway });
    }
  for (let y = step / 2; y < H; y += step)
    for (let x = step / 2; x < W; x += step) {
      const u = Math.round(x + s.soft() * step * 0.7);
      const v = Math.round(y + s.soft() * step * 0.7);
      if (u < 0 || v < 0 || u >= W || v >= H) continue;
      const i = (u + v * W) * 4;
      if (px[i + 3] < 110) continue;
      const a = Math.round(u / 8);
      const b = Math.round(v / 8);
      const gx = at(a + 1, b) - at(a - 1, b);
      const gy = at(a, b + 1) - at(a, b - 1);
      const base: RGB = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255];
      const c = o.color ? o.color(base, u / W, v / H) : base;
      const d = 1 + s.soft() * 0.14;
      s.add({
        x: o.x + u,
        y: o.y + v,
        z: o.z,
        size: (o.size ?? step * 2.1) * s.range(0.82, 1.22),
        rot: (Math.abs(gx) + Math.abs(gy) > 14 ? Math.atan2(gx, -gy) : 0) + s.soft() * 0.3,
        color: c.map((k) => Math.max(0, Math.min(1, k * d))) as RGB,
        alpha: o.alpha,
        part: o.part,
        sway: o.sway,
        glow: o.glow,
      });
    }
  if (!o.fine) return;
  const lum = (x: number, y: number) => {
    const i = (Math.max(0, Math.min(W - 1, x)) + Math.max(0, Math.min(H - 1, y)) * W) * 4;
    return (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) * (px[i + 3] / 255);
  };
  for (let y = 1; y < H; y += 2.7)
    for (let x = 1; x < W; x += 2.7) {
      const u = Math.round(x);
      const v = Math.round(y);
      const i = (Math.min(W - 1, u) + Math.min(H - 1, v) * W) * 4;
      if (px[i + 3] < 160) continue;
      if (Math.abs(lum(u + 3, v) - lum(u - 3, v)) + Math.abs(lum(u, v + 3) - lum(u, v - 3)) < 58) continue;
      s.add({ x: o.x + u, y: o.y + v, z: (o.z ?? 0) + 0.02, size: s.range(5.2, 7.4), rot: s.soft() * 0.6, color: [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255], part: o.part, sway: o.sway });
    }
}
