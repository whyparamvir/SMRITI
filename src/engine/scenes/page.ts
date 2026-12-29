import { find } from "@/lib/cues";
import { wordsOf } from "@/lib/follow";
import type { Cue, World } from "@/lib/types";
import { hex, letterize, ramp, SCENERY, Sheet, type Deed, type Draw, type Live, type RGB, type Thing } from "../paint";
import { PLACE } from "./rooms/anywhere";
import { room } from "./rooms/tools";
import { emojiFigure, lives, paintedAs, placeOf, wholeOf, type Place } from "./things";
import { bone, breathe, disc, dust, hop, limb, MOODS, rock, shade, skyLetters, strand, tremble } from "./tools";

/** 300 x 210. */
export const book =
  (page = "#f6ecd0", edge = "#c79a3f", cover = "#8d2b3b"): Draw =>
  (g) => {
    g.fillStyle = cover;
    g.beginPath();
    g.moveTo(8, 40);
    g.lineTo(150, 62);
    g.lineTo(292, 40);
    g.lineTo(292, 186);
    g.lineTo(150, 206);
    g.lineTo(8, 186);
    g.fill();
    for (const s of [-1, 1]) {
      const X = (x: number) => 150 + s * x;
      g.beginPath();
      g.moveTo(X(0), 56);
      g.bezierCurveTo(X(40), 18, X(96), 18, X(130), 30);
      g.lineTo(X(130), 168);
      g.bezierCurveTo(X(96), 156, X(40), 158, X(0), 194);
      g.fillStyle = page;
      g.fill();
      for (let i = 0; i < 6; i++) limb(g, [[X(18), 74 + i * 18], [X(62), 48 + i * 18], [X(116), 52 + i * 18]], 4, edge);
    }
  };

/** How tall a thing is painted, and how far from us it stands or hangs. */
const LAYERS: Record<Place, { tall: number; y: number; z: number }> = {
  sky: { tall: 210, y: 150, z: -2.6 },
  air: { tall: 180, y: 420, z: -0.2 },
  water: { tall: 240, y: 1006, z: 1.2 },
  far: { tall: 450, y: 878, z: -1.7 },
  near: { tall: 320, y: 1000, z: 0.6 },
  held: { tall: 175, y: 530, z: 1 },
};
const [LEFT, RIGHT] = [765, 1890];

/** Where things come from, and how they move when they are there. */
const COMES: Record<Place, { from: [number, number]; live: Live }> = {
  sky: { from: [0, -240], live: rock(14, 8, 3, 0.02) },
  air: { from: [420, -160], live: rock(4, 26, 14, 0.07) },
  water: { from: [320, 0], live: rock(4.6, 12, 6, 0.045) },
  far: { from: [0, 120], live: rock(9, 0, 0, 0, 0.004) },
  near: { from: [340, 0], live: rock(4, 2, 1, 0.02) },
  held: { from: [0, -260], live: rock(4.4, 4, 7, 0.06) },
};
/** What somebody does when the page says so. `way` is the side with more room, and `free` is how far they can go there without running into anybody. */
type Does = NonNullable<Cue["deeds"]>[number]["does"];
const does = (way: number, free: number): Record<Does, Omit<Deed, "cue">> => ({
  jump: { live: hop(110, 0.7, 0.05) },
  run: { over: 2.4, to: [way * free, 0], live: hop(20, 0.26, 0.05) },
  leave: { over: 3.4, to: [way * 380, 0], gone: 1, live: hop(10, 0.4, 0.03) },
  fly: { over: 2.6, to: [way * 90, -260], live: rock(3, 30, 18, 0.1) },
  fall: { over: 0.9, to: [way * 40, 40], turn: way * 1.35 },
  fight: { live: rock(0.62, 58, 9, 0.13) },
  tremble: { live: tremble(4) },
  grow: { over: 2.6, size: 1.55 },
  shrink: { over: 2.6, size: 0.45 },
  spin: { over: 1.8, turn: way * Math.PI * 4 },
  vanish: { over: 3, gone: 1 },
});
/** After this many words a jump or a fight is over, and nobody goes away sooner than this after coming. */
const LASTS = 9;
/** The director sometimes lets a tree run, or sends somebody off who has only just come. */
const canDo = (does: Does, place: Place, after: number) =>
  place === "far" || place === "sky" ? ["fall", "grow", "tremble"].includes(does) : !["leave", "vanish"].includes(does) || after >= LASTS;
/** How much of the narrower of two neighbours may be hidden by the other. */
const BEHIND = 0.06;
/** What is on the water and what is on land stand side by side, on the same ground. */
const groundOf = (place: Place): Place => (place === "water" ? "near" : place);
/** Where the things hang that are held up to the light, one after another: side by side and one above the other. */
const HANGS = [[74, 0], [74, -178], [-116, -86], [-116, -264], [260, -86]];

/** Any page becomes one landscape. Each passage has its own stretch of it, and brings its people, places and things there. */
export function pageScene(world: World): Sheet {
  const s = new Sheet([...world.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const m = MOODS[world.mood];
  const n = world.beats.length;
  const signs = world.beats.map((b) => (b.emoji ?? ["📖"]).map(wholeOf));
  skyLetters(s, world.mood, -170, 850);
  for (let i = 0; i < 90; i++) s.add({ x: s.range(LEFT, 1940), y: -150 + s.r() * s.r() * 760, z: -5.6, size: s.range(6, 13), rot: s.r() * 6, color: ramp(m.accent, m.sun, "#ffffff")(s.r()), alpha: s.range(0.35, 0.95), part: SCENERY, sway: 0.4, glow: 0.5 });
  // The light of the page: a sun or moon low over the hills, unless the story brings its own.
  if (!signs.flat().some((e) => placeOf(e) === "sky")) {
    disc(s, 1500, 560, 260, ramp(m.sun, m.sky[3], m.sky[2]), SCENERY, -5.4, { size: 17, gap: 19, alpha: 0.24, glow: 0.3 });
    disc(s, 1500, 560, 116, ramp("#ffffff", m.sun, m.sky[3]), SCENERY, -5.2, { size: 14 });
  }
  for (let l = 0; l < 3; l++) {
    const hill = ramp([m.sky[2], m.sky[1], m.ground[0]][l], [m.sky[1], m.sky[0], m.ground[1]][l]);
    for (let x = -60; x < 1980; x += 12) {
      const top = 742 + l * 42 - Math.sin(x * 0.0037 + l * 2.1) * 46 - Math.sin(x * 0.0113 + l) * 14;
      for (let y = top; y < 884; y += 17) s.add({ x: x + s.soft() * 5, y, z: -4.4 + l * 0.5, size: 19, rot: s.soft() * 0.3, color: hill((y - top) / 150 + s.soft() * 0.1), alpha: Math.min(0.95, 0.72 + l * 0.12), part: SCENERY });
    }
  }
  const land = ramp(m.accent, m.ground[0], m.ground[1]);
  for (let r = 0; r < 20; r++) {
    const t = r / 19;
    for (let x = -80; x < 2000; x += 13 + t * 13) {
      const y = 860 + t * 250 - Math.sin(x * 0.0034 + 1) * 12 * (1 - t);
      s.add({ x: x + s.soft() * 6, y, z: -2.4 + t * 2.4, size: 17 + t * 14, rot: s.soft() * 0.2, color: land(0.2 + t * 0.76 + s.soft() * 0.14), alpha: 0.95, part: SCENERY });
    }
  }

  // Every sign brings its own colours. Pulling them toward the page's palette makes one painting of them.
  const tones = ramp(m.sky[0], m.sky[2], m.accent, "#fffaf0");
  const settle = (c: RGB): RGB => {
    const t = tones(0.06 + (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * 0.98);
    return [0, 1, 2].map((i) => c[i] * 0.56 + t[i] * 0.44) as RGB;
  };
  const sizeOf = (sign: string, tall: number) => {
    const known = paintedAs(sign);
    // A long animal is painted smaller, so that it leaves its neighbours in sight.
    const long = known ? known.size[0] / known.size[1] : 1;
    const h = Math.min(tall * (known?.tall ?? 1), 370 / long);
    return { known, h, w: h * long };
  };
  /** Paints one thing with its foot, or its middle if it hangs, at x, y. Returns where it stands. */
  const put = (part: number, sign: string, x: number, y: number, tall: number, z: number, hangs: boolean) => {
    const { known, h, w } = sizeOf(sign, tall);
    const left = Math.max(LEFT, Math.min(RIGHT - w, x - w / 2));
    const top = hangs ? y - h / 2 : y - h * (known ? 1 : 0.96);
    if (!hangs) shade(s, part, left + w / 2, y - 4, w * 0.46, 13, z - 0.1, m.ground[1]);
    const draw = known && ((g: CanvasRenderingContext2D) => (g.scale(h / known.size[1], h / known.size[1]), known.draw(g)));
    letterize(s, draw ?? emojiFigure(sign, h), { x: left, y: top, w, h, part, z, step: 3.4 + h / 200, size: 7.8 + h / 85, sway: hangs ? 0.3 : 0.12, color: known ? undefined : settle, outline: m.sky[0], fine: true });
    return { x: left + w / 2, y };
  };

  /** The places that have been painted, for when the page comes back to them. More of them would be too much paint. */
  const walls = new Map<string, number>();
  const MOST = 5;
  /** Everything that has been painted so far. Nothing is painted twice: whoever comes back walks on from here. */
  const cast = new Map<string, { thing: Thing; x: number; y: number }>();
  signs.forEach((all, part) => {
    const x = LEFT + ((part + 0.5) / n) * (RIGHT - LEFT);
    // Neighbours stand nearer and farther by turns, so that the picture has depth and nothing stands in a row.
    const back = part % 2 === 1;
    // Every passage leaves something of its own in the picture, or there would be nothing to remember it by. If it brings nobody new, its first one is painted once more.
    const again = all.every((sign) => cast.has(sign)) ? all[0] : "";
    // Whoever is new keeps to the middle of the stretch, and those who come back stand around them.
    const things = all.map((sign, k) => ({ sign, place: placeOf(sign), cue: world.beats[part].cues?.[k], share: 0.04 + (k / all.length) * 0.8 })).sort((a, b) => +(cast.has(a.sign) && a.sign !== again) - +(cast.has(b.sign) && b.sign !== again));
    const crowd = things.filter((t) => groundOf(t.place) === "near").length;
    const { passage, places = [] } = world.beats[part];
    places.forEach(({ place, at }, k) => {
      if (place === "open" || (!walls.has(place) && walls.size === MOST)) return;
      const { walls: painted, color, open } = PLACE[place];
      walls.set(place, room(s, part, at ?? 0, { until: places[k + 1]?.at, color, open, bare: true }, walls.get(place) ?? painted));
    });
    const seen = new Map<Place, number>();
    let hung = 0;
    /** How far they reach to both sides, how wide the outermost are, and how many there are. */
    const taken = new Map<Place, { l: number; r: number; first: number; last: number; n: number }>();
    /** The middle of a free spot beside those of this passage who are there already, whether they are new or have come back, first on the side with more room. */
    const beside = (where: Place, middle: number, w: number) => {
      const place = groundOf(where);
      const { l, r, first, last, n } = taken.get(place) ?? { l: middle, r: middle, first: 0, last: 0, n: 0 };
      const right = r + w / 2 - Math.min(w, last) * BEHIND;
      const left = l - w / 2 + Math.min(w, first) * BEHIND;
      const fits = [right + w / 2 <= RIGHT, left - w / 2 >= LEFT];
      const goes = n % 2 === (x > (LEFT + RIGHT) / 2 ? 0 : 1);
      const at = !taken.has(place) ? middle : (goes ? fits[0] || !fits[1] : fits[0] && !fits[1]) ? right : left;
      taken.set(place, { l: Math.min(l, at - w / 2), r: Math.max(r, at + w / 2), first: !n || at === left ? w : first, last: !n || at === right ? w : last, n: n + 1 });
      return at;
    };
    const has = (sign: string) => places.some((p) => p.place !== "open" && [...(PLACE[p.place].has ?? "")].includes([...sign][0]));
    if (things.some((t) => t.place === "water") && !has("🌊")) pond(s, part, x, back ? 940 : 990, m);
    for (const { sign, place, cue, share } of things) {
      const { from, live } = COMES[place];
      const way = x > (LEFT + RIGHT) / 2 ? 1 : -1;
      const gait = place === "near" && lives(sign) ? breathe : live;
      const comes = cue?.word ? find(cue.word, passage) : 0;
      const deeds = (cue?.deeds ?? []).filter((d) => canDo(d.does, place, find(d.at, passage) - comes));
      /** What it does here, from where it stands by then. */
      const acts = ([left, down]: [number, number] = [0, 0]) =>
        deeds.flatMap((d, k): Deed[] => {
          const { to, ...deed } = does(-way, crowd > 1 ? 36 : 150)[d.does];
          const over = find(d.at, passage) + LASTS;
          const calms = (d.does === "jump" || d.does === "fight") && !deeds.slice(k + 1).some((next) => find(next.at, passage) < over);
          return [{ cue: d.at, ...deed, ...(to && { to: [to[0] + left, to[1] + down] }) }, ...(calms ? [{ cue: Math.min(0.99, over / wordsOf(passage).length), live: gait }] : [])];
        });
      const { tall, y, z } = LAYERS[place];
      const middle = x + (things.some((t) => t.place === "far") ? 34 : -20);
      /** The next free place to hang, for a small thing that is held up to the light. */
      const hangs = () => {
        const [right, up] = things.length === 1 ? [0, 110] : HANGS[Math.min(hung++, HANGS.length - 1)];
        return [Math.max(LEFT + 110, Math.min(RIGHT - 110, x + right)), y + up - (back ? 70 : 0)];
      };
      const old = sign !== again && cast.get(sign);
      if (old) {
        // Trees, houses, water and the moon stay where they are.
        const walks = !["far", "sky", "water"].includes(place);
        const [u, v] = place === "held" ? hangs() : [Math.max(LEFT + 110, Math.min(RIGHT - 110, beside(place, middle, sizeOf(sign, tall).w))), place === "near" ? y + 8 - (back ? 62 : 0) : old.y];
        const to: [number, number] = walks ? [u - old.x, v - old.y] : [0, 0];
        (old.thing.guest ??= []).push(part);
        old.thing.then.push(...[{ cue: cue?.word ?? share, over: 1.8, to, turn: 0, size: 1, gone: 0 as const, live: gait }, ...acts(to)].map((d) => ({ ...d, part })));
        continue;
      }
      // Hills, houses and the moon are not seen from indoors, and on a ship nobody needs to be shown the sea. A boat or a fish that is named comes in all the same.
      const outside = has(sign) ? "always" : ["far", "sky"].includes(place) || sign.startsWith("🌊");
      s.name(part, cue?.word ?? share, { outside, from: [way > 0 ? from[0] : Math.max(-from[0], LEFT - x), from[1]], live: gait, then: acts() });
      const more = seen.get(place) ?? 0;
      seen.set(place, more + 1);
      const paint = (...where: [x: number, y: number, tall: number, z: number, hangs: boolean]) => cast.set(sign, { thing: s.things.at(-1)!, ...put(part, sign, ...where) });
      if (place === "far") paint(x + more * 90 - 20, y + more * 14, tall * (more ? 0.62 : back ? 1 : 0.86), z + more * 0.2, false);
      else if (place === "near" || place === "water") {
        // The second one stands a little farther away. A grown man must not look like a child beside his wife.
        const size = tall * (back ? 0.84 : 1) * (more ? (lives(sign) ? 0.92 : 0.8) : 1);
        const at = beside(place, middle, sizeOf(sign, size).w);
        paint(at, y - (back ? 62 : 0) + more * 12, size, z - (back ? 0.4 : 0) + more * 0.2, false);
      }
      else if (place === "held") {
        // Small things are held up to the light, over whoever they belong to.
        const [[u, v], k] = [hangs(), things.length === 1 ? 1.35 : 1];
        disc(s, u, v, tall * 0.78 * k, ramp(m.sun, m.accent, m.sky[2]), part, z - 0.5, { size: 13, gap: 14, alpha: 0.42, glow: 0.35 });
        paint(u, v, tall * k, z, true);
      } else {
        const size = tall * (more ? 0.7 : 1);
        paint(beside(place, x, sizeOf(sign, size).w), y + (back ? 66 : 0) - (place === "air" ? 0 : more * 40), size, z, true);
      }
    }
    // One road runs through the whole story, from each passage to the next.
    const to = LEFT + ((part + 1) / n) * (RIGHT - LEFT);
    const from = LEFT + (part / n) * (RIGHT - LEFT);
    strand(s, (t) => [from + (to - from) * t, 1050 + Math.sin((from + (to - from) * t) * 0.011) * 15], { part: SCENERY, c: ramp(m.accent, m.sun), n: Math.round(300 / n), size: [13, 20], z: 1.4, width: () => 8, flow: 46, speed: 0.3 });
  });
  return s;
}

function pond(s: Sheet, part: number, x: number, y: number, m: (typeof MOODS)[keyof typeof MOODS]) {
  const c = ramp("#8fd3de", "#2f86a6", "#12405f");
  for (let r = -8; r <= 8; r++) {
    const half = 190 * Math.sqrt(1 - (r / 8.6) ** 2);
    for (let u = -half; u < half; u += 11) {
      const wave = Math.sin(u * 0.05 + r * 1.3);
      s.add({ x: x + u + s.soft() * 4, y: y + r * 7 + wave * 2, z: 0.3 + r * 0.02, size: s.range(14, 21), rot: wave * 0.12, color: wave > 0.86 ? hex(m.accent) : c(0.4 + r * 0.035 + s.soft() * 0.16), alpha: 0.92, part, flow: [34, 0], speed: 0.12, sway: 0.4 });
    }
  }
}

const byLight = (c: RGB): RGB => bone((c[0] * 0.35 + c[1] * 0.45 + c[2] * 0.2 - 0.2) * 1.3);
/** A book, and over it the first thing its story is about. */
export function pageEmblem(s: Sheet, part: number, sign?: string) {
  letterize(s, (g) => (g.scale(1.2, 1.2), book("#fffaf0", "#d9a93f", "#5b6db1")(g)), { x: 780, y: 540, w: 360, h: 252, part, z: -0.4, step: 4.6, size: 12, sway: 0.1 });
  if (sign) letterize(s, emojiFigure(sign, 300), { x: 810, y: 232, w: 300, h: 300, part, z: 0.1, step: 4.8, size: 12, sway: 0.4, color: byLight });
  dust(s, part, 150, 380);
}
