import { isBook } from "@/lib/follow";
import type { Beat, Mood, World } from "@/lib/types";
import { book, BRIDE, bride, cloud, CROC, crocodile, emojiFigure, HAND, hand, heart, MINI, mini, MONKEY, monkey, RAHMAT, rahmat, stoma, sugar } from "./figures";
import { FORMULA } from "./glyphs";
import { hex, letterize, ramp, SCENERY, Sheet, type Buffers, type Draw, type Ramp, type RGB } from "./paint";

/** Sky and ground colours, shared by the letters and the painted background. */
export const MOODS: Record<Mood, { sky: [string, string, string, string]; ground: [string, string]; accent: string; sun: string; horizon: number }> = {
  dusk: { sky: ["#2b1440", "#6d2549", "#c04f30", "#f0a83c"], ground: ["#1d7f86", "#0a2f47"], accent: "#f7cf7a", sun: "#ffd873", horizon: 806 },
  leaf: { sky: ["#04262a", "#0b433f", "#17614f", "#3d8f66"], ground: ["#5b3a1f", "#21140f"], accent: "#f4d35e", sun: "#fff0a0", horizon: 1400 },
  monsoon: { sky: ["#1d2b3b", "#38536a", "#7195a6", "#d9bd94"], ground: ["#2f7288", "#0d2c40"], accent: "#ffcf87", sun: "#ffc766", horizon: 846 },
  desert: { sky: ["#3a1a2e", "#8a3b2c", "#cc6a38", "#ee8c50"], ground: ["#b06a34", "#4a2320"], accent: "#ffe2a0", sun: "#fff1c4", horizon: 838 },
  night: { sky: ["#0a0f2e", "#1b2360", "#44408c", "#c98a8f"], ground: ["#28356e", "#0c1030"], accent: "#f0cf74", sun: "#f4ecd8", horizon: 838 },
};

type Tip = { x: number; y: number };
type Bark = { x: number; y: number; a: number; w: number };

/** Grows a branching tree, trying seeds until one is wide, level and balanced. */
function tree(s: Sheet, x: number, y: number, len: number, w: number, top: number, half: number, low: number) {
  const grow = (seed: number) => {
    const r = new Sheet(seed);
    const bark: Bark[] = [];
    const tips: Tip[] = [];
    const go = (x: number, y: number, a: number, len: number, w: number, d: number) => {
      const n = Math.floor(len / 3);
      const turn = r.range(-0.006, 0.006) * (d ? 1.6 : 1);
      const end = w * 0.66;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        a += turn + Math.sin(i * 0.05 + d * 2) * 0.006;
        x += Math.cos(a) * 3;
        y += Math.sin(a) * 3;
        bark.push({ x, y, a, w: w + (end - w) * t + (d === 0 ? Math.pow(1 - t, 5) * w * 0.9 : 0) });
        if (d >= 4 && r.r() < 0.05) tips.push({ x, y });
      }
      if (d >= 6 || end < 2.5) return void tips.push({ x, y });
      const k = d === 0 ? 4 : r.r() < 0.4 ? 3 : 2;
      const spread = d === 0 ? 1.75 : r.range(0.75, 1.15);
      for (let i = 0; i < k; i++) {
        let b = a + spread * (i / (k - 1) - 0.5) + r.range(-0.12, 0.12);
        b += (-Math.PI / 2 - b) * 0.06;
        go(x, y, b, len * r.range(0.68, 0.86), end * r.range(0.66, 0.86), d + 1);
      }
    };
    go(x, y, -1.53, len, w, 0);
    return { bark, tips };
  };
  let best = grow(1);
  let score = Infinity;
  for (let k = 1; k < 90; k++) {
    const t = grow(k * 7919);
    if (t.tips.length < 45 || t.tips.length > 260) continue;
    const xs = t.tips.map((p) => p.x);
    const ys = t.tips.map((p) => p.y);
    const [l, r, up, dn] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const c = Math.abs((l + r) / 2 - x) * 1.6 + Math.max(0, dn - (y - low)) * 3 + Math.abs((r - l) / (y - up) - 1.35) * 420;
    if (c < score) [score, best] = [c, t];
  }
  const up = Math.min(...best.tips.map((p) => p.y));
  const out = Math.max(...best.tips.map((p) => Math.abs(p.x - x)));
  const f = Math.min((y - top) / (y - up), half / out);
  for (const p of [...best.bark, ...best.tips]) {
    p.x = x + (p.x - x) * f;
    p.y = y + (p.y - y) * f;
  }
  return { ...best, pickTip: () => s.pick(best.tips) };
}

function bark(s: Sheet, pts: Bark[], c: Ramp, part: number, z: number) {
  for (const p of pts) {
    const n = Math.max(1, Math.floor(p.w / 5));
    for (let i = 0; i < n; i++) {
      if (s.r() > (p.w > 40 ? 0.36 : 0.6)) continue;
      const o = n === 1 ? 0 : ((i + s.r()) / n) * 2 - 1;
      const nx = -Math.sin(p.a);
      const ny = Math.cos(p.a);
      s.add({
        x: p.x + (nx * o * p.w) / 2,
        y: p.y + (ny * o * p.w) / 2,
        z,
        size: Math.max(9, Math.min(27, p.w * 0.2 + s.range(6, 11))),
        rot: p.a + Math.PI / 2 + s.soft() * 0.25,
        color: c(0.5 - o * nx * 0.42 + s.soft() * 0.2),
        part,
        sway: 0.04,
      });
    }
  }
}

function canopy(s: Sheet, tips: Tip[], c: Ramp, each: number, radius: number, size: [number, number], part: number, z: number, alpha = 1) {
  const leaves = tips.flatMap((t) =>
    Array.from({ length: each }, () => {
      const a = s.r() * Math.PI * 2;
      const d = Math.sqrt(s.r());
      return { x: t.x + Math.cos(a) * d * radius * 1.15, y: t.y + Math.sin(a) * d * radius * 0.8, a, k: (-0.6 * Math.cos(a) - 0.8 * Math.sin(a)) * d, o: s.r() };
    }),
  );
  leaves.sort((a, b) => a.k + a.o * 0.8 - b.k - b.o * 0.8);
  leaves.forEach((p, i) =>
    s.add({
      ...p,
      z: z + (i / leaves.length) * 0.8,
      size: s.range(...size),
      rot: p.a + Math.PI / 2 + s.soft() * 0.4,
      color: c(0.5 + p.k * 0.42 + s.soft() * 0.16),
      alpha,
      part,
      sway: 1,
    }),
  );
}

function skyLetters(s: Sheet, mood: Mood, y0: number, y1: number, z = 26, dense = 1) {
  const c = ramp(...MOODS[mood].sky);
  for (let y = y0; y < y1; y += z * 0.8)
    for (let x = -60; x < 1980; x += (z * s.range(0.8, 1.25)) / dense) {
      const t = (y - y0) / (y1 - y0);
      // Quieter on the left, where the page is read.
      const quiet = Math.min(1, Math.max(0.16, (x - 420) / 420));
      s.add({ x, y: y + s.soft() * 5, z: -6 - s.r(), size: z * s.range(0.8, 1.25), rot: s.soft() * 0.15, color: c(t + 0.12 + s.soft() * 0.12), alpha: s.range(0.16, 0.6) * quiet, part: SCENERY, sway: 0.25 });
    }
}

function disc(s: Sheet, x: number, y: number, r: number, c: Ramp, part: number, z: number, o: { glow?: number; alpha?: number; size?: number; gap?: number; out?: number } = {}) {
  const size = o.size ?? 15;
  for (let q = r; q > 0; q -= o.gap ?? size * 0.64)
    for (let a = 0; a < Math.PI * 2; a += (size * 0.8) / q)
      s.add({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, z, size, rot: a + Math.PI / 2, color: c(q / r + s.soft() * 0.1), alpha: o.alpha, part, sway: 0.05, glow: o.glow, speed: o.out ? -o.out : 0 });
}

function water(s: Sheet, y0: number, y1: number, c: Ramp, crest: RGB, part: number, o: { x0?: (y: number) => number; x1?: (y: number) => number; rows?: number; dir?: number; sun?: number } = {}) {
  const rows = o.rows ?? 30;
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1);
    const y = y0 + (y1 - y0) * Math.pow(t, 1.3);
    const size = 10 + t * 21;
    const from = o.x0?.(y) ?? -80;
    const to = o.x1?.(y) ?? 2000;
    for (let x = from; x < to; x += size * s.range(0.52, 0.8)) {
      const f = (x * 0.0045) / (0.5 + t) + r * 0.9;
      const top = Math.sin(f) < -0.76;
      if (top && s.r() < 0.4) continue;
      s.add({
        x,
        y: y + Math.sin(f) * (3 + t * 12) + Math.sin(x * 0.013 + r * 2.1) * 2,
        z: -0.8 + t * 3,
        size: size * s.range(0.85, 1.1),
        rot: Math.cos(f) * 0.12,
        color: top || (o.sun && Math.abs(x - o.sun) < 60 + t * 170 && s.r() < 0.55 - Math.abs(x - o.sun) / (90 + t * 300)) ? crest : c(t * 0.7 + Math.sin(f) * 0.16 + 0.15 + s.soft() * 0.08),
        alpha: top ? 0.8 : s.range(0.6, 0.95),
        part,
        flow: [(o.dir ?? 1) * (50 + t * 80), 0],
        speed: 0.07,
        sway: 0.35,
      });
    }
  }
}

/** Letters laid along a curve, following it. */
function strand(s: Sheet, at: (t: number) => [number, number], o: { part: number; c: Ramp; n: number; size: [number, number]; z?: number; width?: (t: number) => number; flow?: number; speed?: number; glow?: number; alpha?: number }) {
  for (let i = 0; i < o.n; i++) {
    const t = o.flow ? s.r() : i / o.n;
    const [x, y] = at(t);
    const [u, v] = at(Math.min(1, t + 0.01));
    const [p, q] = at(Math.max(0, t - 0.01));
    const a = Math.atan2(v - q, u - p);
    const w = (o.width?.(t) ?? 0) * s.soft();
    s.add({
      x: x - Math.sin(a) * w,
      y: y + Math.cos(a) * w,
      z: o.z ?? 0,
      size: s.range(...o.size),
      rot: a + s.soft() * 0.15,
      color: o.c(0.5 + s.soft() * 0.5),
      alpha: o.alpha,
      part: o.part,
      flow: o.flow ? [Math.cos(a) * o.flow, Math.sin(a) * o.flow] : undefined,
      speed: o.flow ? (o.speed ?? 0.25) : 0,
      glow: o.glow,
      sway: 0.1,
    });
  }
}
const curve =
  (...p: [number, number][]) =>
  (t: number): [number, number] => {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
    return q[0];
  };

function fruit(s: Sheet, x: number, y: number, part: number, z: number, n = 6, fall?: number) {
  const skin = ramp("#3a1052", "#6a2391", "#9a49b8");
  for (let j = 0; j < n; j++) {
    const u = x + s.soft() * 14;
    const v = y + s.range(0, 26);
    for (let i = 0; i < 9; i++)
      s.add({ x: u + s.soft() * 6, y: v + s.soft() * 8, z: z + 0.01 * j, size: s.range(9, 13), rot: s.soft(), color: i > 7 ? hex("#efc4fb") : skin(0.5 - (i % 3) * 0.2 + s.soft() * 0.3), part, sway: 0.7, flow: fall ? [0, fall] : undefined, speed: fall ? 0.35 : 0 });
  }
}

function riverScene(): Sheet {
  const s = new Sheet(11);
  const m = MOODS.dusk;
  skyLetters(s, "dusk", -40, 760);
  disc(s, 846, 566, 108, ramp("#fff6cf", "#ffdc7c", "#f39a35"), SCENERY, -5.4, { size: 14 });
  for (let l = 0; l < 3; l++)
    for (let x = -60; x < 1980; x += 11) {
      const h = 700 + l * 28 - Math.sin(x * 0.004 + l * 2.2) * 40 - Math.sin(x * 0.011 + l) * 13;
      for (let y = h; y < 830; y += 17) s.add({ x: x + s.soft() * 5, y, z: -4.6 + l * 0.5, size: 18, rot: s.soft() * 0.3, color: ramp(["#93405a", "#64305a", "#3a2350"][l], "#e08a40")(Math.max(0, 0.4 - (y - h) / 80) + s.soft() * 0.06), alpha: Math.max(0.12, 0.8 - (y - h) / 150), part: SCENERY });
    }

  // 0: the tree and the river
  water(s, 806, 1100, ramp("#2a9a9b", "#136379", "#0a3350"), hex(m.accent), 0, { sun: 846 });
  const bank = (x: number) => 822 - Math.sin((x - 900) * 0.0032) * 26 + Math.max(0, 1040 - x) * 0.16;
  for (let x = 900; x < 2000; x += 7)
    for (let y = bank(x); y < bank(x) + 52; y += 13) s.add({ x, y, z: -0.5, size: s.range(13, 19), rot: y === bank(x) ? -1.2 + s.soft() * 0.5 : s.soft() * 0.3, color: ramp("#a9b83f", "#3f7a37", "#143a34")((y - bank(x)) / 52 + s.soft() * 0.12), part: 0, sway: 0.5 });
  const t = tree(s, 1390, 822, 225, 84, 128, 470, 250);
  canopy(s, t.tips, ramp("#0a2c30", "#0f4a41"), 9, 76, [20, 32], 0, -2.6, 0.96);
  bark(s, t.bark, ramp("#2a1022", "#6e2c2c", "#c9713a", "#f7ca74"), 0, -1.6);
  canopy(s, t.tips, ramp("#0c3a38", "#1d6b4a", "#5d9a3c", "#c3c04a", "#f8e58a"), 19, 60, [13, 22], 0, -1.4);
  for (let i = 0; i < 58; i++) {
    const p = t.pickTip();
    fruit(s, p.x + s.soft() * 34, p.y + s.range(8, 46), 0, -0.55);
  }

  // As in the old miniatures, one picture holds the whole story, so the friends appear more than once.
  const night = "#26101f";
  const croc = (part: number, x: number, y: number, z: number, k: number, colours: [string, string, string] | [] = [], flip = false) =>
    letterize(s, (g) => (g.scale(k, k), crocodile(...colours)(g)), { x, y, w: CROC[0] * k, h: CROC[1] * k, part, z, step: 2.4 + k * 2.2, size: 5.4 + k * 4.6, sway: 0.16, flip, outline: night, fine: true });
  // 1: friends. A monkey on the bank, fruit in the air, a crocodile below.
  letterize(s, monkey("throw"), { x: 1096, y: 578, w: MONKEY[0], h: MONKEY[1], part: 1, z: 0.4, step: 4.3, size: 9.4, sway: 0.1, flip: true, outline: night, fine: true });
  for (let i = 0; i < 6; i++) {
    const [x, y] = curve([1116, 668], [1010, 640], [1160, 908])(0.1 + i * 0.16);
    fruit(s, x, y, 1, 0.6, 2);
  }
  croc(1, 1122, 850, 1, 0.7);

  // 2: the wife, and the heart she dreams of
  croc(2, 1524, 896, 1.5, 0.7, ["#f0b45c", "#b75a3f", "#5a2440"]);
  letterize(s, (g) => (g.scale(0.9, 0.9), heart()(g)), { x: 1512, y: 672, w: 126, h: 117, part: 2, z: 1.1, step: 4.2, size: 10.4, sway: 0.5, outline: night });
  for (let i = 0; i < 3; i++) disc(s, 1640 - i * 20, 880 - i * 30, 7 + i * 4, ramp("#fff3d0", "#f3b95a"), 2, 1.6, { size: 9 });

  // 3: the crossing, close to us
  croc(3, 596, 880, 2.2, 1);
  letterize(s, monkey("ride"), { x: 818, y: 724, w: MONKEY[0], h: MONKEY[1], part: 3, z: 2.35, step: 4.3, size: 9.4, sway: 0.1, outline: night, fine: true });
  for (let i = 0; i < 300; i++) {
    const x = s.range(560, 1160);
    s.add({ x, y: 1050 + s.soft() * 13 + Math.abs(x - 860) * 0.02, z: 2.5, size: s.range(14, 24), color: ramp("#f7e6b0", "#7fd0c4")(s.r()), alpha: 0.92, part: 3, flow: [90, 0], speed: 0.2, sway: 0.5 });
  }

  // 4: the trick. A golden heart hangs in the tree, tied to the monkey by a thread of words.
  letterize(s, heart("#fff0b0", "#ffb52e", "#b9480f"), { x: 1262, y: 250, w: 140, h: 130, part: 4, z: 1.3, step: 4, size: 11, sway: 0.4, outline: "#5a1f10" });
  strand(s, curve([1006, 784], [984, 560], [1120, 590], [1316, 384]), { part: 4, c: ramp("#f3b95a", "#ffe2a0"), n: 92, size: [11, 16], z: 1.5, width: () => 1.5, flow: 30, speed: 0.4 });

  // 5: the leap, and the crocodile alone, already small, swimming into the sunset
  letterize(s, monkey("leap"), { x: 1600, y: 392, w: MONKEY[0], h: MONKEY[1], part: 5, z: 1.2, step: 4.3, size: 9.4, sway: 0.16, flip: true, outline: night, fine: true });
  strand(s, curve([1700, 812], [1880, 790], [1850, 690], [1790, 640]), { part: 5, c: ramp("#ffe9b0", "#f7cf7a"), n: 46, size: [9, 14], z: 1, width: () => 5, alpha: 0.6 });
  croc(5, 566, 864, 1.1, 0.36, ["#a8c4bf", "#4f7d8b", "#1f465c"]);
  return s;
}

/** Places formulas so that no two ever touch, however they drift. */
function scatter(s: Sheet, n: number, apart: number, at: () => [number, number]) {
  const kept: [number, number][] = [];
  for (let tries = 0; kept.length < n && tries < n * 60; tries++) {
    const [x, y] = at();
    if (kept.every(([u, v]) => Math.abs(u - x) > apart || Math.abs(v - y) > apart * 0.62)) kept.push([x, y]);
  }
  return kept;
}

function leafScene(): Sheet {
  const s = new Sheet(5);
  // The blade: a pointed oval on a stem, whose midrib runs from the soil to the tip.
  const mid = curve([1010, 1000], [1090, 700], [1300, 420], [1690, 96]);
  const stem = 0.13;
  const half = (t: number) => {
    const u = (t - stem) / (1 - stem);
    return u <= 0 ? 0 : 318 * Math.pow(Math.sin(Math.PI * u), u < 0.5 ? 0.95 : 0.74);
  };
  const frame = (t: number) => {
    const [x, y] = mid(t);
    const [u, v] = mid(Math.min(1, t + 0.01));
    const [p, q] = mid(Math.max(0, t - 0.01));
    return { x, y, a: Math.atan2(v - q, u - p) };
  };
  const on = (t: number, d: number): [number, number] => {
    const f = frame(t);
    return [f.x - Math.sin(f.a) * d * half(t), f.y + Math.cos(f.a) * d * half(t)];
  };
  skyLetters(s, "leaf", -40, 960, 30, 0.7);
  // The ground runs the whole width of the sheet, a low hill where the plant stands.
  const soil = ramp("#7a5230", "#472b1a", "#22130e");
  for (let x = -80; x < 2000; x += 13) {
    const top = 990 + Math.pow((x - 1010) / 900, 2) * 34 + Math.sin(x * 0.012) * 5;
    for (let y = top; y < 1110; y += 13) s.add({ x: x + s.soft() * 6, y: y + s.soft() * 5, z: -1.2, size: s.range(16, 24), rot: s.soft() * 0.5, color: soil((y - top) / 105 + s.soft() * 0.14), alpha: 0.95 * Math.min(1, Math.max(0.35, (x - 240) / 420)), part: SCENERY });
  }
  // Panes of glass: each cell between veins has its own green, lit from the upper left.
  const panes = ramp("#07332a", "#0f5a3a", "#2c8a45", "#7cb342", "#d4d95a");
  for (let i = 0; i < 15000; i++) {
    const t = stem + s.r() * (1 - stem);
    // Even over the whole blade, right up to its rim.
    if (s.r() > (half(t) / 318) * (0.6 + 0.4 * t)) continue;
    const d = s.r() * 2 - 1;
    const [x, y] = on(t, d);
    const row = Math.floor((t + Math.abs(d) * 0.16) * 9);
    const tone = ((Math.sin(row * 12.9 + Math.sign(d) * 3) * 43758.5) % 1 + 1) % 1;
    s.add({ x, y, z: -2.6 + s.r() * 0.4, size: s.range(18, 28), rot: frame(t).a + Math.sign(d) * 0.75 + s.soft() * 0.2, color: panes(0.16 + tone * 0.26 + t * 0.26 - d * 0.13 + s.soft() * 0.07), alpha: 0.95, part: SCENERY, sway: 0.25 });
  }
  const vein = ramp("#7f9a35", "#c3cf62", "#efe39a");
  strand(s, mid, { part: SCENERY, c: vein, n: 520, size: [12, 20], z: -1.9, width: (t) => 20 * (1 - t) + 4 });
  const ribs: { at: (t: number) => [number, number] }[] = [];
  for (let i = 0; i < 8; i++)
    for (const side of [-1, 1]) {
      const t0 = stem + 0.045 + i * 0.094;
      const at = curve(mid(t0), on(Math.min(0.97, t0 + 0.06), side * 0.46), on(Math.min(0.98, t0 + 0.17), side * 0.94));
      ribs.push({ at });
      strand(s, at, { part: SCENERY, c: vein, n: 84, size: [9, 14], z: -1.85, width: (t) => 5 * (1 - t) + 1 });
    }
  for (const side of [-1, 1]) strand(s, (t) => on(stem + t * (1 - stem), side), { part: SCENERY, c: ramp("#8fb548", "#dfe07a"), n: 250, size: [10, 15], z: -1.8, width: () => 3 });

  // 0: roots drink, and the water climbs
  const stream = ramp("#c8f1fb", "#4db4e0", "#1f7fc0");
  for (let i = 0; i < 9; i++) {
    const x = 1010 + (i - 4) * 50 + s.soft() * 20;
    const at = curve([x, 1086], [x * 0.5 + 505, 1050], [1010, 992]);
    strand(s, at, { part: 0, c: ramp("#e9d3a0", "#b98a55"), n: 46, size: [10, 15], z: -0.7, width: (t) => 2 + t * 5 });
    strand(s, at, { part: 0, c: stream, n: 18, size: [11, 16], z: -0.6, width: () => 4, flow: 44, speed: 0.6, glow: 0.2 });
  }
  strand(s, mid, { part: 0, c: stream, n: 330, size: [13, 20], z: -0.9, width: (t) => 11 * (1 - t) + 3, flow: 80, speed: 0.55, glow: 0.15 });
  for (const { at } of ribs) strand(s, at, { part: 0, c: stream, n: 15, size: [9, 14], z: -0.9, width: () => 2, flow: 40, speed: 0.5, glow: 0.15 });
  for (const t of [0.05, 0.17, 0.29, 0.79]) {
    const [x, y] = mid(t);
    s.add({ x: x + 46, y: y + 14, z: -0.5, size: 40, glyph: FORMULA.h2o, color: hex("#e2f8ff"), part: 0, flow: [12, -26], speed: 0.3 });
  }

  // 1: openings, and carbon dioxide drawn in. The same openings let oxygen out.
  const holes = ([[0.36, -0.7], [0.52, -0.74], [0.4, 0.74]] as const).map(([t, d]) => on(t, d));
  holes.forEach(([x, y], n) => {
    letterize(s, stoma, { x: x - 52, y: y - 74, w: 104, h: 148, part: 1, z: 0.2, step: 4, size: 9.6, sway: 0.1, outline: "#0a2a1e", fine: true });
    if (n < 2) for (const [u, v] of scatter(s, 11, 58, () => { const k = s.r(); return [x - 40 - 245 * k, y - 40 * k + s.soft() * 90 * k]; }))
      s.add({ x: u, y: v, z: 0.6, size: s.range(32, 42), glyph: FORMULA.co2, color: ramp("#eceee9", "#b9c2c0")(s.r()), part: 1, flow: [40, 5], speed: 0.24, sway: 0.3 });
  });

  // 2: the sun, its light, and the green that catches it
  const [sx, sy] = [930, 150];
  disc(s, sx, sy, 70, ramp("#fff9da", "#ffd97a", "#f5a13c"), 2, -3, { size: 14, glow: 0.3 });
  const lit = [[0.84, -0.42], [0.72, -0.3], [0.645, -0.52], [0.54, -0.3]].map(([t, d]) => on(t, d));
  for (const [x1, y1] of lit) {
    const a = Math.atan2(y1 - sy, x1 - sx);
    const [x0, y0] = [sx + Math.cos(a) * 92, sy + Math.sin(a) * 92];
    strand(s, (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], { part: 2, c: ramp("#fff3b8", "#ffd45a", "#ffb62e"), n: 74, size: [12, 18], z: 0.05, width: () => 5, flow: 60, speed: 0.5, glow: 0.2, alpha: 0.85 });
  }
  for (const [x, y] of [...lit, ...[[0.86, 0.4], [0.78, 0.3], [0.64, 0.3], [0.55, 0.66], [0.25, 0.4]].map(([t, d]) => on(t, d))])
    letterize(s, (g) => {
      g.fillStyle = "#2f9a45";
      g.beginPath();
      g.ellipse(46, 28, 42, 24, 0, 0, 7);
      g.fill();
      g.fillStyle = "#a4dc58";
      for (let j = 0; j < 4; j++) g.fillRect(17 + j * 16, 14 + (j % 3 ? 0 : 4), 9, j % 3 ? 28 : 20);
    }, { x: x - 46, y: y - 28, w: 92, h: 56, part: 2, z: 0.1, step: 3.8, size: 9, sway: 0.4, outline: "#0b3a26", fine: true });

  // 3: sugar
  const [cx, cy] = mid(0.46);
  letterize(s, sugar, { x: cx - 100, y: cy - 115, w: 200, h: 230, part: 3, z: 1.4, step: 4.2, size: 11, sway: 0.15, glow: 0.1, outline: "#5a2a08", fine: true });
  for (const [t, d] of [[0.29, -0.42], [0.69, 0.68]] as const) {
    const [x, y] = on(t, d);
    letterize(s, (g) => (g.scale(0.46, 0.46), sugar(g)), { x: x - 46, y: y - 53, w: 92, h: 106, part: 3, z: 1.2, step: 3.4, size: 8, sway: 0.4, outline: "#5a2a08", fine: true });
  }

  // 4: oxygen drifts out
  const [ox, oy] = holes[2];
  for (const [x, y] of scatter(s, 22, 66, () => { const k = Math.sqrt(s.r()); return [ox + 60 + 400 * k, oy + 10 - 70 * k + s.soft() * 230 * k]; }))
    if (x < 1880) s.add({ x, y, z: 1 + s.r() * 0.5, size: s.range(34, 50), glyph: FORMULA.o2, color: ramp("#ffffff", "#b8fff0", "#7fe6e0")(s.r()), part: 4, flow: [54, -12], speed: 0.2, sway: 0.5, glow: 0.2 });
  return s;
}

function rainScene(): Sheet {
  const s = new Sheet(29);
  skyLetters(s, "monsoon", -40, 820, 28, 0.9);
  // Mountains, whose left foot runs down into the sea
  const ridge = (x: number, l: number) => {
    const peaks = l ? [[1800, 470, 0.95, 0.6], [1480, 600, 0.72, 0.8], [1960, 540, 0.8, 0.8]] : [[1690, 316, 0.92, 0.72], [1400, 612, 0.72, 0.8], [1900, 430, 0.8, 0.7]];
    return Math.min(...peaks.map(([px, py, a, b]) => py + (x < px ? (px - x) * a : (x - px) * b))) + Math.sin(x * 0.06 + l) * 7 + Math.sin(x * 0.021) * 10;
  };
  const rock = ramp("#a3b0b4", "#5d747c", "#33505b", "#1c323b");
  for (const l of [0, 1])
    for (let x = 960; x < 2000; x += 8) {
      const h = ridge(x, l);
      for (let y = h; y < 930; y += 11) {
        const deep = y - h;
        // Light rests on the slopes that face the sun and dies away down the flank, so no slope ends in a hard stripe.
        const facing = Math.max(-1, Math.min(1, (ridge(x - 60, l) - ridge(x + 60, l)) / 90));
        const shade = 0.34 - facing * 0.24 * Math.exp(-deep / 170) + deep / 620 + l * 0.05 + Math.sin(x * 0.03 + y * 0.045) * 0.045;
        const snow = !l && deep < 74 - (h - 316) * 0.42 + Math.sin(x * 0.11) * 12;
        s.add({ x: x + s.soft() * 5, y, z: -3.4 + l, size: s.range(19, 27), rot: (facing > 0 ? -0.7 : 0.7) + s.soft() * 0.3, color: snow ? ramp("#ffffff", "#dfe6e8", "#9fb2bd")(0.42 - facing * 0.4 + s.soft() * 0.12) : rock(shade + s.soft() * 0.1), alpha: 0.97 * Math.min(1, (936 - y) / 80), part: SCENERY });
      }
    }
  const shore = (y: number) => 1130 + (y - 850) * 1.5;
  for (let y = 896; y < 1100; y += 13)
    for (let x = shore(y) - 40; x < 2000; x += 14) s.add({ x: x + s.soft() * 6, y: y + s.soft() * 5 + Math.sin(x * 0.011) * 9, z: 0.5, size: s.range(19, 28), rot: s.soft() * 0.4, color: ramp("#6f8a55", "#6d5a38", "#4a3222", "#2a1c17")((y - 896) / 190 + s.soft() * 0.12), part: SCENERY });

  // 0: the sun, the sea, and vapour rising
  const [sx, sy] = [800, 196];
  disc(s, sx, sy, 76, ramp("#fff9da", "#ffd97a", "#f5a13c"), 0, -3, { size: 14, glow: 0.3 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    strand(s, (t) => [sx + Math.cos(a) * (94 + t * (i % 2 ? 34 : 60)), sy + Math.sin(a) * (94 + t * (i % 2 ? 34 : 60))], { part: 0, c: ramp("#ffe9a8", "#f5a13c"), n: 6, size: [11, 16], z: -3 });
  }
  water(s, 846, 1100, ramp("#4fa9b5", "#226b86", "#0d2f49"), hex("#ffd99a"), 0, { x1: shore, dir: -1 });
  // Vapour cannot be seen, so it is painted as breath: thin wavering threads that thin out as they rise to the cloud.
  for (let k = 0; k < 9; k++) {
    const x0 = 700 + k * 44;
    const wave = (t: number): [number, number] => [x0 + (1060 + k * 13 - x0) * t * t + Math.sin(t * 9 + k * 1.7) * 15, 862 - t * 520];
    for (let i = 0; i < 60; i++) {
      const t = s.r();
      const [x, y] = wave(t);
      s.add({ x: x + s.soft() * 7, y, z: -0.6 + s.r() * 0.5, size: s.range(11, 18), rot: Math.cos(t * 9 + k * 1.7) * 0.5, color: ramp("#ffe9c4", "#e6f2f0", "#cfe6ee")(t + s.soft() * 0.2), alpha: s.range(0.42, 0.8), part: 0, flow: [t * 22, -64], speed: 0.2, sway: 0.7 });
    }
  }

  // 1: the cloud
  letterize(s, (g) => (g.scale(1.42, 1.3), cloud("#f7f4ec", "#a7b3c0", "#46566a")(g)), { x: 1000, y: 92, w: 597, h: 273, part: 1, z: 0.3, step: 5.6, size: 15, sway: 0.4 });

  // 2: rain, in strings
  for (let k = 0; k < 24; k++) {
    const x0 = 1062 + k * 20.5 + s.soft() * 5;
    for (let i = 0; i < 34; i++) {
      const y = s.range(436, 800);
      s.add({ x: x0 - (y - 330) * 0.09, y, z: 0.7, size: s.range(13, 21), rot: 1.66, color: ramp("#f2fbff", "#a9dff2", "#6bbbe0")(s.r()), alpha: s.range(0.65, 1), part: 2, flow: [-19, 210], speed: 0.7, sway: 0 });
    }
  }

  // 3: the river down the mountain, and water in the ground
  const bed = curve([1712, 452], [1590, 590], [1830, 700], [1420, 800], [1170, 905]);
  strand(s, bed, { part: 3, c: ramp("#17414f", "#1c5264"), n: 420, size: [15, 22], z: 0.52, width: (t) => 7 + t * 52 });
  strand(s, (t) => bed(t * 0.4), { part: 3, c: ramp("#f4fdff", "#7fcbe4", "#3a92b8"), n: 210, size: [8, 13], z: 0.6, width: (t) => 3 + t * 11, flow: 60, speed: 0.42 });
  strand(s, (t) => bed(0.32 + t * 0.68), { part: 3, c: ramp("#e9fbff", "#62bddb", "#2580a8"), n: 560, size: [12, 21], z: 0.6, width: (t) => 14 + t * 34, flow: 84, speed: 0.42 });
  for (let k = 0; k < 13; k++) strand(s, (t) => [1420 + k * 40 + Math.sin(t * 6 + k) * 4, 912 + t * (90 + (k % 3) * 34)], { part: 3, c: ramp("#d6f5ff", "#5fbfe2"), n: 9, size: [11, 16], z: 0.9, flow: 40, speed: 0.4 });

  // 4: back to the sea. The whole journey closes into one moving ring.
  strand(s, (t) => {
    const a = -t * Math.PI * 2 + 2.4;
    return [1250 + Math.cos(a) * 405, 556 - Math.sin(a) * 400];
  }, { part: 4, c: ramp("#ffe9b0", "#f3bd58", "#d98a34"), n: 430, size: [12, 20], z: 0.2, width: () => 6, flow: 90, speed: 0.36, glow: 0.12, alpha: 0.9 });
  for (let i = 0; i < 110; i++) s.add({ x: s.range(930, 1250), y: s.range(890, 948), z: 1.6, size: s.range(13, 20), color: ramp("#e9fbff", "#ffe2a8")(s.r()), alpha: 0.8, part: 4, flow: [-110, 14], speed: 0.24, sway: 0.4 });
  return s;
}

/** A lane in Calcutta, the road to Kabul, and between them eight years of iron. */
function kabuliScene(): Sheet {
  const s = new Sheet(29);
  skyLetters(s, "desert", -40, 830);
  const lane = ramp("#e0a45c", "#b06a34", "#7a4428", "#3d1d1c");
  for (let r = 0; r < 22; r++) {
    const t = r / 21;
    for (let x = -80; x < 2000; x += 13 + t * 14) s.add({ x: x + s.soft() * 7, y: 846 + Math.pow(t, 1.2) * 250, z: -2.4 + t * 3.4, size: 16 + t * 15, rot: s.soft() * 0.16, color: lane(0.12 + t * 0.8 + s.soft() * 0.14), alpha: 0.95, part: SCENERY });
  }
  // Rooftops of the city, far off in the dust
  for (let x = 600; x < 1500; ) {
    const w = s.range(54, 130);
    const top = 742 - s.r() * s.r() * 190 + Math.max(0, x - 1100) * 0.12;
    const tone = s.r();
    for (let u = 0; u < w; u += 10)
      for (let y = top; y < 846; y += 12) {
        const lamp = (u > 14 && u < w - 14 && Math.floor(u / 10) % 3 === 1 && Math.floor((y - top) / 12) % 4 === 2 && tone > 0.35) || y === top;
        s.add({ x: x + u + s.soft() * 2, y, z: -4.2, size: 17, rot: s.soft() * 0.1, color: lamp ? hex("#c9783c") : ramp("#5b2a2a", "#7a3b2c")(tone * 0.6 + (y - top) / 400 + s.soft() * 0.1), alpha: 0.62, part: SCENERY, sway: 0.03 });
      }
    x += w + (s.r() < 0.3 ? 16 : 0);
  }
  const shade = (part: number, x: number, y: number, rx: number, ry: number, z: number) => {
    for (let i = 0; i < rx * 1.5; i++) {
      const a = s.r() * 7;
      const d = Math.sqrt(s.r());
      s.add({ x: x + Math.cos(a) * d * rx, y: y + Math.sin(a) * d * ry, z, size: s.range(14, 20), rot: s.soft() * 0.2, color: hex("#1c0c10"), alpha: 0.55 * (1.1 - d * 0.7), part, sway: 0.03 });
    }
  };

  // 0: Mini at her window, upstairs in a house of old plaster
  shade(0, 900, 892, 222, 18, -1.15);
  letterize(s, (g) => {
    const wall = g.createLinearGradient(0, 0, 400, 680);
    wall.addColorStop(0, "#e2b374");
    wall.addColorStop(0.55, "#c98a4e");
    wall.addColorStop(1, "#8f5030");
    g.fillStyle = "#b98050";
    for (let i = 0; i < 11; i++) g.fillRect(16 + i * 34, 6, 16, 30);
    g.fillRect(8, 0, 384, 9);
    g.fillStyle = wall;
    g.fillRect(12, 36, 376, 644);
    g.fillStyle = "#e9c48a";
    g.fillRect(0, 32, 400, 20);
    g.fillRect(4, 392, 392, 12);
    g.fillStyle = "#7d4430";
    g.fillRect(4, 52, 392, 7);
    g.fillRect(12, 404, 376, 5);
    g.fillStyle = "#7d4430";
    g.fill(new Path2D("M208 680 V480 C208 436 248 418 292 418 C336 418 376 436 376 480 V680Z"));
    g.fillStyle = "#32151d";
    g.fill(new Path2D("M220 680 V484 C220 448 256 432 292 432 C328 432 364 448 364 484 V680Z"));
    g.fillStyle = "#a8683f";
    g.fillRect(200, 668, 184, 12);
  }, { x: 700, y: 212, w: 400, h: 680, part: 0, z: -1.1, step: 7, size: 15, sway: 0.05, outline: "#2a1014" });
  letterize(s, mini, { x: 748, y: 266, w: MINI[0], h: MINI[1], part: 0, z: 0.1, step: 4.3, size: 9.6, sway: 0.12, flip: true, outline: "#2a1014", fine: true });
  strand(s, curve([912, 446], [980, 372], [1060, 356], [1150, 400]), { part: 0, c: ramp("#f0c27c", "#ffeecb"), n: 40, size: [15, 23], z: 0.8, width: () => 7, flow: 60, speed: 0.34 });

  // 1: Rahmat, and a stream of raisins and almonds from his hand to hers
  shade(1, 1266, 930, 150, 15, 0.6);
  letterize(s, rahmat, { x: 1112, y: 352, w: RAHMAT[0], h: RAHMAT[1], part: 1, z: 0.7, step: 4.5, size: 10.2, sway: 0.1, outline: "#24100f", fine: true });
  strand(s, curve([1122, 616], [1060, 640], [972, 580], [976, 456]), { part: 1, c: (t) => hex(t < 0.5 ? "#4a1836" : t < 0.8 ? "#fbe0ae" : "#c98a4a"), n: 74, size: [14, 21], z: 0.9, width: () => 11, flow: 44, speed: 0.3 });

  // 2: a cell, and eight bars, one for every year
  shade(2, 1556, 892, 134, 13, 0.4);
  letterize(s, (g) => {
    const stone = g.createLinearGradient(0, 0, 0, 500);
    stone.addColorStop(0, "#6a5a62");
    stone.addColorStop(1, "#3b2f3a");
    g.fillStyle = stone;
    g.fill(new Path2D("M4 498 V112 C4 44 52 4 112 4 C172 4 220 44 220 112 V498Z"));
    const cold = g.createLinearGradient(0, 20, 0, 480);
    cold.addColorStop(0, "#b7c6d8");
    cold.addColorStop(0.5, "#7489a8");
    cold.addColorStop(1, "#3c4a68");
    g.fillStyle = cold;
    const gap = new Path2D("M24 478 V114 C24 58 62 24 112 24 C162 24 200 58 200 114 V478Z");
    g.fill(gap);
    g.save();
    g.clip(gap);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = "#11141f";
      g.fillRect(30.5 + i * 22, 20, 9, 460);
      g.fillStyle = "#55647f";
      g.fillRect(31.5 + i * 22, 20, 2.4, 460);
    }
    g.fillStyle = "#11141f";
    for (const y of [140, 312]) g.fillRect(20, y, 184, 11);
    g.restore();
  }, { x: 1444, y: 392, w: 224, h: 502, part: 2, z: 0.45, step: 4.2, size: 9.4, sway: 0.04, outline: "#1a1018", fine: true });

  // 3: the wedding. Marigolds along the cornice, small lamps, and the bride in the doorway
  letterize(s, (g) => (g.scale(0.9, 0.9), bride(g)), { x: 911, y: 602, w: BRIDE[0] * 0.9, h: BRIDE[1] * 0.9, part: 3, z: 0.2, step: 3.9, size: 8.8, sway: 0.1, outline: "#3a0a18", fine: true });
  const marigold = ramp("#c9540c", "#ee8a18", "#f9b233", "#ffd468");
  for (let k = 0; k < 5; k++) strand(s, curve([706 + k * 78, 262], [724 + k * 78, 322], [766 + k * 78, 322], [784 + k * 78, 262]), { part: 3, c: marigold, n: 60, size: [14, 21], z: 0.25, width: () => 7 });
  for (let k = 0; k < 6; k++) {
    strand(s, (t) => [706 + k * 78 + Math.sin(t * 3 + k) * 2, 264 + t * (k % 2 ? 78 : 54)], { part: 3, c: marigold, n: 24, size: [12, 18], z: 0.3, width: () => 5 });
    disc(s, 706 + k * 78, 240, 12, ramp("#fff8d8", "#ffd45a", "#f08a24"), 3, 0.35, { size: 10, glow: 0.6, out: k === 1 || k === 4 ? 0 : 1 + [0, 0, 0.35, 0.7, 0, 1][k] });
  }

  // 4: the print of his daughter's hand, on its folded paper, high as a moon over his head
  const [px, py, pw, ph] = [1156, 58, 232, 262];
  disc(s, px + pw / 2, py + ph / 2, 196, ramp("#fff1c4", "#f6d28a", "#d9823b"), 4, -1.4, { size: 15, alpha: 0.34, gap: 17, glow: 0.3 });
  for (const [z, gap, size] of [[-0.7, 10, 27], [-0.5, 13, 19]])
    for (let v = 0; v < ph; v += gap)
      for (let u = 0; u < pw; u += gap) {
        const crease = Math.min(Math.abs(u - pw / 2), Math.abs(v - ph / 2)) < 6 ? 0.34 : 0;
        const torn = Math.min(u, v, pw - u, ph - v) < 9 && s.r() < 0.4;
        if (!torn) s.add({ x: px + u + v * 0.06 + s.soft() * 3, y: py + v - u * 0.07 + s.soft() * 3, z, size: s.range(size * 0.9, size * 1.12), rot: -0.07 + s.soft() * 0.3, color: ramp("#a88a58", "#cdb482", "#dfcba0", "#ecdcb8")(0.7 - crease + s.soft() * 0.12), part: 4, sway: 0.05 });
      }
  letterize(s, hand("#1b1718", "#4d4240", 0.82), { x: px + 16, y: py + 2, w: HAND[0] * 0.82, h: HAND[1] * 0.82, part: 4, z: -0.2, step: 3.3, size: 8, sway: 0.06, fine: true });

  // 5: the mountains, the road home, and someone small waiting with a light
  letterize(s, (g) => {
    const rock = g.createLinearGradient(0, 40, 0, 360);
    rock.addColorStop(0, "#c08f98");
    rock.addColorStop(0.5, "#8d5f74");
    rock.addColorStop(1, "#6d3f4a");
    g.fillStyle = rock;
    g.fill(new Path2D("M0 360 L64 244 L108 270 L196 126 L258 210 L318 148 L404 26 L486 170 L540 118 L620 250 V360Z"));
    g.fillStyle = "#f7dccb";
    for (const p of ["M196 126 L160 186 L184 176 L200 198 L216 174 L234 180Z", "M404 26 L346 106 L374 92 L396 124 L420 90 L450 108Z", "M540 118 L512 144 L534 142 L548 160 L568 158Z"]) g.fill(new Path2D(p));
  }, { x: 1412, y: 492, w: 620, h: 360, part: 5, z: -2.7, step: 5.6, size: 13, sway: 0.05 });
  strand(s, curve([1310, 972], [1540, 978], [1660, 950], [1738, 890]), { part: 5, c: ramp("#e9b45c", "#ffdf9c"), n: 230, size: [12, 19], z: 0.55, width: (t) => 17 * (1 - t) + 4, flow: 60, speed: 0.3 });
  shade(5, 1780, 890, 116, 9, 0.35);
  letterize(s, (g) => {
    g.fillStyle = "#c99a62";
    g.fillRect(8, 58, 92, 72);
    g.fillStyle = "#dcb47c";
    g.fillRect(8, 58, 50, 72);
    g.fillStyle = "#7a4a30";
    g.fillRect(2, 47, 104, 14);
    g.fillStyle = "#ffd873";
    g.fillRect(40, 82, 28, 48);
    // The daughter: a teal scarf, a red frock, one arm up with the lamp
    g.fillStyle = "#d0405a";
    g.fill(new Path2D("M112 130 L132 62 H154 L174 130Z"));
    g.fillStyle = "#2f9a8c";
    g.fill(new Path2D("M143 8 C118 8 116 36 119 62 L130 76 H156 L167 62 C170 36 168 8 143 8Z"));
    g.fillStyle = "#c98a58";
    g.beginPath();
    g.ellipse(142, 40, 16, 19, 0, 0, 7);
    g.fill();
    g.fillStyle = "#1a0d0c";
    for (const x of [135, 148]) g.fillRect(x - 2, 35, 4.4, 7);
    g.strokeStyle = "#c98a58";
    g.lineCap = "round";
    g.lineWidth = 9;
    g.stroke(new Path2D("M154 80 L178 72 L186 50"));
  }, { x: 1684, y: 760, w: 204, h: 134, part: 5, z: 0.4, step: 3.2, size: 7.6, sway: 0.06, outline: "#2a1430", fine: true });
  disc(s, 1872, 796, 190, ramp("#ffe6a8", "#f0a04a", "#b85c34"), 5, -0.2, { size: 15, gap: 17, alpha: 0.2, glow: 0.7 });
  disc(s, 1872, 796, 14, ramp("#fffbe0", "#ffd45a", "#f6a13a"), 5, 0.5, { size: 9, glow: 0.6 });
  return s;
}

const pictures = new Map<string, HTMLCanvasElement>();
/** Scenes are painted in one go, so a drawing has to be opened before its world is. */
export async function openPicture(world: World): Promise<void> {
  if (!world.picture || pictures.has(world.id)) return;
  const image = new Image();
  image.src = world.picture;
  try {
    await image.decode();
    // Only the sheet itself is kept, a little inside its edges, without the table or the hands around it.
    const [x0, y0, x1, y1] = world.paper ?? [0, 0, 1, 1];
    const inset = x1 - x0 < 0.985 || y1 - y0 < 0.985 ? 0.012 : 0;
    const sheet = document.createElement("canvas");
    sheet.width = Math.round((x1 - x0 - inset * 2) * image.width);
    sheet.height = Math.round((y1 - y0 - inset * 2) * image.height);
    sheet.getContext("2d")!.drawImage(image, -(x0 + inset) * image.width, -(y0 + inset) * image.height);
    pictures.set(world.id, sheet);
  } catch {
    // The world is still told, with a plain sign in place of the drawing.
  }
}

type Ink = { w: number; h: number; on: Uint8Array; rgb: Uint8ClampedArray; paint: (keep: (x: number, y: number) => boolean) => Draw };
/**
 * Lifts the drawing off its paper. The paper is whatever is brightest nearby, so shadows
 * and lamplight in a photo do not count as ink.
 */
function liftInk(image: HTMLCanvasElement, w: number, h: number): Ink {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h);
  const d = px.data;
  const cell = 40;
  const cw = Math.ceil(w / cell);
  const ch = Math.ceil(h / cell);
  const brightest = Array.from({ length: cw * ch }, (_, n) => {
    const seen: [number, number][] = [];
    for (let y = (Math.floor(n / cw) * cell) | 0; y < Math.min(h, (Math.floor(n / cw) + 1) * cell); y += 4)
      for (let x = (n % cw) * cell; x < Math.min(w, ((n % cw) + 1) * cell); x += 4) {
        const i = (x + y * w) * 4;
        seen.push([Math.min(d[i], d[i + 1], d[i + 2]), i]);
      }
    const i = seen.sort((a, b) => b[0] - a[0])[Math.floor(seen.length * 0.12)][1];
    return [d[i], d[i + 1], d[i + 2]];
  });
  const paper = brightest.map((_, n) => {
    let best = brightest[n];
    for (let b = -3; b <= 3; b++)
      for (let a = -3; a <= 3; a++) {
        const [x, y] = [(n % cw) + a, Math.floor(n / cw) + b];
        const c = x >= 0 && y >= 0 && x < cw && y < ch ? brightest[x + y * cw] : best;
        if (Math.min(...c) > Math.min(...best)) best = c;
      }
    return best;
  });
  const ink = new Uint8Array(w * h);
  let inked = 0;
  for (let i = 0; i < w * h; i++) {
    const c = paper[Math.floor((i % w) / cell) + Math.floor(Math.floor(i / w) / cell) * cw];
    let far = 0;
    for (let k = 0; k < 3; k++) {
      const v = Math.min(1, d[i * 4 + k] / Math.max(60, c[k]));
      far = Math.max(far, 1 - v);
      d[i * 4 + k] = v * 255;
    }
    // A camera greys the crayons. This gives them their colour back.
    const grey = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    for (let k = 0; k < 3; k++) d[i * 4 + k] = grey + (d[i * 4 + k] - grey) * 1.22;
    if (far > 0.15) ink[i] = 1;
    inked += ink[i];
  }
  // A sheet painted to its edges has no paper left to lift it from.
  if (inked > w * h * 0.75) ink.fill(1);
  return {
    w,
    h,
    on: ink,
    rgb: d,
    paint: (keep) => (to) => {
      const out = new ImageData(new Uint8ClampedArray(d), w, h);
      for (let i = 0; i < w * h; i++) out.data[i * 4 + 3] = ink[i] && keep(i % w, Math.floor(i / w)) ? 255 : 0;
      to.putImageData(out, 0, 0);
    },
  };
}

/** Finds each run of one crayon colour, and hands every pixel of it to one owner, so no box edge ever cuts a line of grass in two. */
function strokes(ink: Ink, ownerOf: (x: number, y: number, pad?: number) => number): Int8Array {
  const cell = 4;
  const [cw, ch] = [Math.ceil(ink.w / cell), Math.ceil(ink.h / cell)];
  const tone = new Float32Array(cw * ch * 4);
  for (let i = 0; i < ink.w * ink.h; i++) {
    if (!ink.on[i]) continue;
    const c = (Math.floor((i % ink.w) / cell) + Math.floor(Math.floor(i / ink.w) / cell) * cw) * 4;
    for (let k = 0; k < 3; k++) tone[c + k] += ink.rgb[i * 4 + k];
    tone[c + 3]++;
  }
  for (let c = 0; c < tone.length; c += 4) for (let k = 0; k < 3; k++) tone[c + k] /= tone[c + 3] || 1;
  const who = new Int8Array(cw * ch).fill(SCENERY);
  const seen = new Uint8Array(cw * ch);
  for (let from = 0; from < cw * ch; from++) {
    if (seen[from] || tone[from * 4 + 3] < 3) continue;
    const run = [from];
    const mean = [0, 1, 2].map((k) => tone[from * 4 + k]);
    seen[from] = 1;
    for (let n = 0; n < run.length; n++) {
      const [x, y] = [run[n] % cw, Math.floor(run[n] / cw)];
      for (let v = Math.max(0, y - 2); v <= Math.min(ch - 1, y + 2); v++)
        for (let u = Math.max(0, x - 2); u <= Math.min(cw - 1, x + 2); u++) {
          const c = u + v * cw;
          if (seen[c] || tone[c * 4 + 3] < 3 || Math.hypot(...mean.map((m, k) => tone[c * 4 + k] - m)) > 74) continue;
          seen[c] = 1;
          run.push(c);
          for (let k = 0; k < 3; k++) mean[k] += (tone[c * 4 + k] - mean[k]) / Math.min(run.length, 400);
        }
    }
    const votes = new Array<number>(SCENERY + 1).fill(0);
    let rim = 0;
    for (const c of run) {
      const [x, y] = [(c % cw) * cell, Math.floor(c / cw) * cell];
      votes[ownerOf(x, y)]++;
      if (x < 12 || y < 12 || x > ink.w - 16 || y > ink.h - 16) rim++;
    }
    let best = votes.indexOf(Math.max(...votes));
    // A short run between things, like the string of a kite, goes with the thing it reaches. Grass and sky stay.
    const across = run.map((c) => c % cw);
    if (best === SCENERY && Math.max(...across.slice(0, 9000)) - Math.min(...across.slice(0, 9000)) < cw * 0.45) {
      const reach = new Array<number>(SCENERY + 1).fill(0);
      for (const c of run) reach[ownerOf((c % cw) * cell, Math.floor(c / cw) * cell, 0.05)]++;
      reach[SCENERY] = 0;
      const to = reach.lastIndexOf(Math.max(...reach));
      if (reach[to] > 3) [best, votes[to]] = [to, run.length];
    }
    // A grey run along the rim is the edge of the paper, not the drawing.
    const edge = rim > run.length * 0.12 && Math.max(...mean) - Math.min(...mean) < 34;
    for (const c of run) who[c] = edge ? -1 : votes[best] > run.length * 0.6 ? best : SCENERY;
  }
  return Int8Array.from({ length: ink.w * ink.h }, (_, i) => who[Math.floor((i % ink.w) / cell) + Math.floor(Math.floor(i / ink.w) / cell) * cw]);
}

/** The reader's drawing on its sheet of paper. Each thing in it belongs to one memory; the rest stays as a hint. */
function drawingScene(world: World, image: HTMLCanvasElement): Sheet {
  const s = new Sheet([...world.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  skyLetters(s, world.mood, -40, 1120);
  const fit = Math.min(1080 / image.width, 830 / image.height);
  const w = Math.round(image.width * fit);
  const h = Math.round(image.height * fit);
  const [left, top] = [1270 - w / 2, 536 - h / 2];
  const edge = 26;
  const sheet = ramp("#cdbc94", "#e2d7ba", "#e6dcc4", "#e9dfc9");
  // Two close layers make a calm, whole sheet. The writing in it only shows from near.
  for (const [z, gap, size] of [[-1.3, 11, 30], [-1.1, 14, 21]])
    for (let y = -edge; y < h + edge; y += gap)
      for (let x = -edge; x < w + edge; x += gap) {
        const rim = Math.min(x + edge, y + edge, w + edge - x, h + edge - y) / 60;
        if (rim < 0.16 && s.r() < 0.4) continue;
        s.add({ x: left + x + s.soft() * 4, y: top + y + s.soft() * 4, z, size: s.range(size * 0.9, size * 1.15), rot: s.soft() * 0.35, color: sheet(0.3 + Math.min(1, rim) * 0.5 + s.soft() * 0.1), part: SCENERY, sway: 0.04 });
      }
  const ink = liftInk(image, w, h);
  // A thing inside another, like a cat in a rocket, is the smaller box, and the smaller box wins.
  const [px0, py0, px1, py1] = world.paper ?? [0, 0, 1, 1];
  const onSheet = (b: number[]) => b.map((v, i) => (i % 2 ? (v - py0) / (py1 - py0) : (v - px0) / (px1 - px0)));
  const owner = (x: number, y: number, pad = 0.012) => {
    let who = SCENERY;
    let least = Infinity;
    world.beats.forEach((b, i) => {
      if (!b.box) return;
      const [x0, y0, x1, y1] = onSheet(b.box);
      const size = (x1 - x0) * (y1 - y0);
      if (size < least && x > (x0 - pad) * w && x < (x1 + pad) * w && y > (y0 - pad) * h && y < (y1 + pad) * h) [who, least] = [i, size];
    });
    return who;
  };
  // The rim of a photo often shows the edge of the paper. That is not part of the drawing.
  const rim = 0.03 * Math.min(w, h);
  const within = (x: number, y: number) => x > rim && y > rim && x < w - rim && y < h - rim;
  const owners = strokes(ink, owner);
  for (const part of [SCENERY, ...world.beats.keys()])
    letterize(s, ink.paint((x, y) => owners[x + y * w] === part && (part !== SCENERY || within(x, y))), {
      x: left,
      y: top,
      w,
      h,
      part,
      z: part === SCENERY ? -0.5 : 0.3 + part * 0.05,
      step: 4.4,
      size: 11,
      sway: part === SCENERY ? 0.05 : 0.2,
      fine: true,
    });
  return s;
}

/** Any page: the pictures of each beat, strung along one thread. */
function pageScene(world: World): Sheet {
  const drawn = pictures.get(world.id);
  if (drawn) return drawingScene(world, drawn);
  const s = new Sheet([...world.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const m = MOODS[world.mood];
  skyLetters(s, world.mood, -40, 820);
  disc(s, 780, 146, 60, ramp("#ffffff", m.sun, m.sky[3]), SCENERY, -5, { size: 13 });
  // Every emoji brings its own colours. Pulling them toward the page's palette makes one painting of them.
  const tones = ramp(m.sky[0], m.sky[2], m.accent, "#fffaf0");
  const settle = (c: RGB): RGB => {
    const t = tones(0.06 + (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * 0.98);
    return [0, 1, 2].map((i) => c[i] * 0.42 + t[i] * 0.58) as RGB;
  };
  const land = ramp(m.accent, m.ground[0], m.ground[1]);
  for (let r = 0; r < 20; r++) {
    const t = r / 19;
    for (let x = -80; x < 2000; x += 13 + t * 13) {
      const y = 838 + t * 260 - Math.sin(x * 0.0034 + 1) * 30 * (1 - t);
      s.add({ x: x + s.soft() * 6, y, z: -3 + t * 4, size: 17 + t * 14, rot: s.soft() * 0.2 - Math.cos(x * 0.0034 + 1) * 0.1, color: land(0.16 + t * 0.8 + s.soft() * 0.14), alpha: 0.95 * Math.min(1, Math.max(0.2, (x - 420) / 420)), part: SCENERY });
    }
  }
  const n = world.beats.length;
  const spots = world.beats.map((_, i): [number, number] => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return [800 + t * 884, 520 + (i % 2 ? -165 : 165) + Math.sin(t * 3) * -30];
  });
  const big = n > 4 ? 262 : 300;
  world.beats.forEach((b, i) => {
    const [x, y] = spots[i];
    const [main, side] = b.emoji ?? ["📖"];
    // The thread runs from the rim of one ring to the rim of the next and never crosses a picture.
    const path = curve(spots[Math.max(0, i - 1)], [(spots[Math.max(0, i - 1)][0] + x) / 2, spots[Math.max(0, i - 1)][1]], [(spots[Math.max(0, i - 1)][0] + x) / 2, y], [x, y]);
    const clear = Array.from({ length: 101 }, (_, k) => k / 100).filter((t) => [spots[Math.max(0, i - 1)], [x, y]].every(([u, v]) => Math.hypot(path(t)[0] - u, path(t)[1] - v) > big * 0.62));
    if (i && clear.length) strand(s, (t) => path(clear[0] + (clear[clear.length - 1] - clear[0]) * t), { part: i, c: ramp(m.accent, m.sun), n: 14, size: [12, 17], z: -0.6, width: () => 3, flow: 20, speed: 0.4 });
    disc(s, x, y, big * 0.6, ramp(m.sky[2], m.sky[1], m.accent), i, -0.4, { size: 14, alpha: 0.5, gap: 15 });
    letterize(s, emojiFigure(main, big), { x: x - big / 2, y: y - big / 2, w: big, h: big, part: i, z: 0.6, step: 4.6, size: 10.5, sway: 0.25, color: settle, outline: m.sky[0] });
    if (side) letterize(s, emojiFigure(side, big * 0.52), { x: x + big * 0.18, y: y + big * 0.12, w: big * 0.52, h: big * 0.52, part: i, z: 1, step: 3.8, size: 8.6, sway: 0.3, color: settle, outline: m.sky[0] });
  });
  return s;
}

export function worldScene(world: World): Buffers {
  const sheet = world.scene === "river" ? riverScene() : world.scene === "leaf" ? leafScene() : world.scene === "rain" ? rainScene() : world.scene === "kabuli" ? kabuliScene() : pageScene(world);
  sheet.widen();
  if (isBook(world)) sheet.shrink(ASIDE, 118, asideY(0));
  return sheet.toBuffers();
}
/** In a book the picture moves over, to leave room for a whole page of words. */
const ASIDE = 0.863;
export const asideY = (y: number) => y * ASIDE + 136;

/** The sky of books: each world is an emblem in bone, indigo and gold, centred on the sheet. */
export type Emblem = Pick<World, "id" | "scene"> & { beats: Pick<Beat, "emoji">[] };
/** A book with nothing in it yet. */
export const BLANK: Emblem = { id: "blank", scene: "page", beats: [{}] };
export function skyScene(worlds: Emblem[]): Buffers {
  const s = new Sheet(23);
  const bone = ramp("#5b6db1", "#a9b2d6", "#efe6cf", "#fffaf0");
  const gold = ramp("#8a5d1c", "#d9a93f", "#ffe9a6");
  const byLight = (c: RGB): RGB => bone((c[0] * 0.35 + c[1] * 0.45 + c[2] * 0.2 - 0.2) * 1.3);
  for (let i = 0; i < 2600; i++) s.add({ x: s.range(-900, 2820), y: s.range(-500, 1580), z: -9 + s.r() * 7, size: s.range(5, 15), rot: s.r() * 6, color: ramp("#5168b4", "#8fa3dd", "#dfe4f7")(s.r()), alpha: s.range(0.1, 0.62), part: SCENERY, sway: 1 });
  worlds.slice(0, SCENERY).forEach((w, p) => {
    disc(s, 960, 470, 372, ramp("#3a4f97", "#2c3f84", "#93a4da"), p, -1.6, { size: 16, alpha: 0.42, gap: 16 });
    strand(s, (t) => [960 + Math.cos(t * Math.PI * 2) * 386, 470 + Math.sin(t * Math.PI * 2) * 386], { part: p, c: ramp("#93a4da", "#e4e9fb"), n: 178, size: [15, 19], z: -1.5, alpha: 0.95 });
    const dust = (n: number, spread: number) => {
      for (let i = 0; i < n; i++) s.add({ x: 960 + s.soft() * spread, y: s.range(150, 900), z: s.range(-1, 1.6), size: s.range(6, 15), rot: s.r() * 6, color: gold(s.r()), part: p, sway: 1.6, glow: 0.3 });
    };
    if (w.scene === "river") {
      const t = tree(s, 960, 730, 215, 66, 180, 390, 220);
      for (let i = 0; i < 2100; i++) {
        const u = s.soft();
        const y = 726 + s.r() * (1 - Math.abs(u)) * 92;
        s.add({ x: 960 + u * 300, y, z: -0.4, size: s.range(13, 22), rot: s.soft() * 0.5, color: ramp("#f6ecd0", "#b79a5b", "#4a4468", "#1c2450")((y - 726) / 92 + s.soft() * 0.12), part: p });
      }
      canopy(s, t.tips, ramp("#1b2a60", "#33468c"), 6, 70, [20, 30], p, -1.4, 0.9);
      bark(s, t.bark, ramp("#574a55", "#c9b78e", "#f6eed8", "#ffffff"), p, -0.9);
      canopy(s, t.tips, bone, 13, 56, [12, 21], p, -0.8);
      for (let i = 0; i < 520; i++) {
        const q = t.pickTip();
        s.add({ x: q.x + s.soft() * 50, y: q.y + s.soft() * 42 - 6, z: 0.3, size: s.range(12, 22), rot: s.r() * 6, color: gold(s.r()), part: p, sway: 1 });
      }
      for (let i = 0; i < 20; i++) {
        const q = t.pickTip();
        fruit(s, q.x, q.y + 22, p, 0.4, 4);
      }
    } else if (w.scene === "leaf") {
      const mid = curve([790, 820], [880, 620], [980, 420], [1160, 150]);
      const wide = (t: number) => 190 * Math.pow(Math.sin(Math.PI * (0.04 + t * 0.95)), 0.75);
      const on = (t: number, d: number): [number, number] => {
        const [x, y] = mid(t);
        const [u, v] = mid(Math.min(1, t + 0.02));
        const a = Math.atan2(v - y, u - x || 0.001);
        return [x - Math.sin(a) * d * wide(t), y + Math.cos(a) * d * wide(t)];
      };
      for (let i = 0; i < 8200; i++) {
        const t = s.r() * 0.98;
        if (s.r() > wide(t) / 190) continue;
        const d = s.r() * 2 - 1;
        const [x, y] = on(t, d);
        const row = Math.floor((t + Math.abs(d) * 0.2) * 11);
        s.add({ x, y, z: -0.8, size: s.range(12, 21), rot: -1 + Math.sign(d) * 0.75 + s.soft() * 0.2, color: bone(0.3 + (row % 2) * 0.12 + t * 0.26 - d * 0.2 + s.soft() * 0.08), part: p, sway: 0.4 });
      }
      strand(s, curve([742, 866], [766, 850], mid(0)), { part: p, c: gold, n: 26, size: [13, 19], z: -0.4, width: () => 5 });
      strand(s, mid, { part: p, c: gold, n: 230, size: [14, 22], z: -0.4, width: (t) => 9 * (1 - t) + 2 });
      for (const d of [-1, 1]) strand(s, (t) => on(t, d), { part: p, c: bone, n: 150, size: [10, 14], z: -0.5, width: () => 2 });
      for (let i = 1; i < 8; i++)
        for (const d of [-1, 1]) strand(s, curve(mid(i / 8.6), on(i / 8.6 + 0.06, d * 0.5), on(Math.min(0.96, i / 8.6 + 0.17), d * 0.92)), { part: p, c: gold, n: 40, size: [10, 15], z: -0.4, width: () => 2 });
      dust(110, 420);
    } else if (w.scene === "rain") {
      letterize(s, cloud("#ffffff", "#c3cbe6", "#5b6db1"), { x: 750, y: 250, w: 420, h: 210, part: p, z: -0.4, step: 5, size: 13, sway: 0.4 });
      for (let k = 0; k < 15; k++) {
        const low = 712 - Math.abs(k - 7) * 5;
        for (let i = 0; i < 22; i++) s.add({ x: 806 + k * 22 + s.soft() * 2, y: s.range(514, low), z: 0, size: s.range(11, 16), rot: 1.5, color: k % 5 === 2 ? gold(s.range(0.4, 1)) : bone(s.range(0.45, 1)), alpha: s.range(0.6, 1), part: p, flow: [0, 100], speed: 0.6, sway: 0 });
      }
      // Still water below, with rings where the rain lands
      for (let r = 0; r < 5; r++) strand(s, (t) => [960 + Math.cos(t * Math.PI * 2) * (52 + r * 47), 772 + Math.sin(t * Math.PI * 2) * (10 + r * 10)], { part: p, c: r % 2 ? gold : bone, n: 40 + r * 30, size: [11, 17], z: 0.1, width: () => 2, alpha: 0.95 - r * 0.1 });
      dust(90, 400);
    } else if (w.scene === "kabuli") {
      letterize(s, hand("#f3e9d2", "#aeb0d0", 1.7), { x: 960 - 225, y: 470 - 270, w: 442, h: 510, part: p, z: -0.4, step: 4.6, size: 12.5, sway: 0.25 });
      dust(230, 390);
    } else if (pictures.has(w.id)) {
      const image = pictures.get(w.id)!;
      const fit = Math.min(500 / image.width, 430 / image.height);
      const [iw, ih] = [Math.round(image.width * fit), Math.round(image.height * fit)];
      for (let y = -14; y < ih + 14; y += 11) for (let x = -14; x < iw + 14; x += 11) s.add({ x: 960 - iw / 2 + x + s.soft() * 4, y: 470 - ih / 2 + y + s.soft() * 4, z: -0.7, size: s.range(15, 20), rot: s.soft() * 0.3, color: ramp("#cbbf9f", "#f3ead4", "#fffaf0")(0.55 + s.soft() * 0.3), part: p });
      letterize(s, liftInk(image, iw, ih).paint(() => true), { x: 960 - iw / 2, y: 470 - ih / 2, w: iw, h: ih, part: p, z: 0, step: 3.8, size: 9.4, sway: 0.2, fine: true });
      dust(120, 400);
    } else {
      letterize(s, (g) => (g.scale(1.2, 1.2), book("#fffaf0", "#d9a93f", "#5b6db1")(g)), { x: 780, y: 540, w: 360, h: 252, part: p, z: -0.4, step: 4.6, size: 12, sway: 0.1 });
      const sign = w.beats[0].emoji?.[0];
      if (sign) letterize(s, emojiFigure(sign, 300), { x: 810, y: 232, w: 300, h: 300, part: p, z: 0.1, step: 4.8, size: 12, sway: 0.4, color: byLight });
      dust(150, 380);
    }
  });
  return s.toBuffers();
}
