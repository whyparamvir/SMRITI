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
};

export type Buffers = {
  count: number;
  home: Float32Array;
  look: Uint8Array;
  misc: Float32Array;
  flow: Float32Array;
  /** Middle of each part, in sheet pixels, how far its furthest letter is, and how far most of them are. */
  centers: { x: number; y: number; reach: number; spread: number }[];
};

export class Sheet {
  readonly marks: Mark[] = [];
  readonly r: () => number;
  constructor(seed: number) {
    this.r = random(seed);
  }
  range = (a: number, b: number) => a + (b - a) * this.r();
  /** Roughly normal, between -1 and 1. */
  soft = () => (this.r() + this.r() + this.r() - 1.5) / 1.5;
  pick = <T>(a: readonly T[]): T => a[Math.floor(this.r() * a.length)];
  add(m: Mark) {
    this.marks.push(m);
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
  }

  toBuffers(): Buffers {
    const order = this.marks.map((_, i) => i).sort((a, b) => (this.marks[a].z ?? 0) - (this.marks[b].z ?? 0) || a - b);
    const n = order.length;
    const home = new Float32Array(n * 4);
    const look = new Uint8Array(n * 4);
    const misc = new Float32Array(n * 4);
    const flow = new Float32Array(n * 4);
    const box = Array.from({ length: PARTS }, () => ({ x: 0, y: 0, n: 0, d: 0 }));
    order.forEach((id, i) => {
      const m = this.marks[id];
      const z = m.z ?? 0;
      // Far letters are placed wider and drawn larger, so the front view matches the sheet at any depth.
      const k = (CAMERA - z) / CAMERA / 100;
      home.set([(m.x - SHEET_W / 2) * k, (SHEET_H / 2 - m.y) * k, z, m.size * k], i * 4);
      look.set([m.color[0] * 255, m.color[1] * 255, m.color[2] * 255, (m.alpha ?? 1) * 255], i * 4);
      misc.set([-(m.rot ?? 0), m.glyph ?? FIRST_LETTER + Math.floor(this.r() * (GLYPH_COUNT - FIRST_LETTER)), m.part, m.sway ?? 0.15], i * 4);
      flow.set([(m.flow?.[0] ?? 0) * k, -(m.flow?.[1] ?? 0) * k, m.speed ?? 0, m.glow ?? 0], i * 4);
      if (m.extra) return;
      const b = box[m.part];
      b.x += m.x;
      b.y += m.y;
      b.n++;
    });
    const centers = box.map((b) => ({ x: b.n ? b.x / b.n : 960, y: b.n ? b.y / b.n : 540, reach: 0, spread: 0 }));
    for (const m of this.marks) {
      if (m.extra) continue;
      const c = centers[m.part];
      const far = Math.hypot(m.x - c.x, m.y - c.y);
      c.reach = Math.max(c.reach, far);
      c.spread += far / box[m.part].n;
    }
    return { count: n, home, look, misc, flow, centers };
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
