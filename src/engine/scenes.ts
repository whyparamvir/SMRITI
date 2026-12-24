import type { Mood, World } from "@/lib/types";
import { book, BRIDE, bride, cloud, CROC, crocodile, emojiFigure, HAND, hand, heart, MINI, mini, MONKEY, monkey, RAHMAT, rahmat, stoma, sugar } from "./figures";
import { FORMULA } from "./glyphs";
import { hex, letterize, ramp, SCENERY, Sheet, type Buffers, type Draw, type Ramp, type RGB } from "./paint";

/** Sky and ground colours, shared by the letters and the painted background. */
export const MOODS: Record<Mood, { sky: [string, string, string, string]; ground: [string, string]; accent: string; sun: string; horizon: number }> = {
  dusk: { sky: ["#2b1440", "#6d2549", "#c04f30", "#f0a83c"], ground: ["#1d7f86", "#0a2f47"], accent: "#f7cf7a", sun: "#ffd873", horizon: 806 },
  leaf: { sky: ["#062b26", "#0d4a37", "#1f7345", "#7fae3f"], ground: ["#5b3a1f", "#21140f"], accent: "#f4d35e", sun: "#fff0a0", horizon: 1400 },
  monsoon: { sky: ["#222f3d", "#3d5061", "#6f8492", "#eda24a"], ground: ["#2f7288", "#0d2c40"], accent: "#ffcf87", sun: "#ffc766", horizon: 846 },
  desert: { sky: ["#3a1a2e", "#8a3b2c", "#d9823b", "#f6d28a"], ground: ["#b06a34", "#4a2320"], accent: "#ffe2a0", sun: "#fff1c4", horizon: 838 },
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

function disc(s: Sheet, x: number, y: number, r: number, c: Ramp, part: number, z: number, o: { glow?: number; alpha?: number; size?: number; gap?: number } = {}) {
  const size = o.size ?? 15;
  for (let q = r; q > 0; q -= o.gap ?? size * 0.64)
    for (let a = 0; a < Math.PI * 2; a += (size * 0.8) / q)
      s.add({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, z, size, rot: a + Math.PI / 2, color: c(q / r + s.soft() * 0.1), alpha: o.alpha, part, sway: 0.05, glow: o.glow });
}

function water(s: Sheet, y0: number, y1: number, c: Ramp, crest: RGB, part: number, o: { x0?: (y: number) => number; x1?: (y: number) => number; rows?: number; dir?: number } = {}) {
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
      s.add({
        x,
        y: y + Math.sin(f) * (3 + t * 12) + Math.sin(x * 0.013 + r * 2.1) * 2,
        z: -0.8 + t * 3,
        size: size * s.range(0.85, 1.1),
        rot: Math.cos(f) * 0.12,
        color: top ? crest : c(t * 0.7 + Math.sin(f) * 0.16 + 0.15 + s.soft() * 0.08),
        alpha: top ? 0.95 : s.range(0.6, 0.95),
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
      for (let y = h; y < 830; y += 17) s.add({ x: x + s.soft() * 5, y, z: -4.6 + l * 0.5, size: 18, rot: s.soft() * 0.3, color: ramp(["#93405a", "#64305a", "#3a2350"][l], "#e08a40")(Math.max(0, 0.4 - (y - h) / 80) + s.soft() * 0.06), alpha: 0.92, part: SCENERY });
    }

  // 0: the tree and the river
  water(s, 806, 1100, ramp("#2a9a9b", "#136379", "#0a3350"), hex(m.accent), 0);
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
  // 1: friends. A monkey on the bank, fruit in the air, a crocodile below.
  letterize(s, monkey("throw"), { x: 1056, y: 588, w: MONKEY[0], h: MONKEY[1], part: 1, z: 0.4, step: 4.3, size: 9.4, sway: 0.1, flip: true, outline: night, fine: true });
  for (let i = 0; i < 6; i++) {
    const [x, y] = curve([1076, 676], [970, 600], [936, 800])(0.1 + i * 0.16);
    fruit(s, x, y, 1, 0.6, 2);
  }
  letterize(s, crocodile(), { x: 868, y: 786, w: CROC[0], h: CROC[1], part: 1, z: 0.5, step: 4.6, size: 10, sway: 0.16, outline: night, fine: true });

  // 2: the wife, and the heart she dreams of
  letterize(s, crocodile("#f0b45c", "#b75a3f", "#5a2440"), { x: 1452, y: 838, w: CROC[0], h: CROC[1], part: 2, z: 0.9, step: 4.6, size: 10, sway: 0.16, outline: night, fine: true });
  letterize(s, heart(), { x: 1690, y: 654, w: 140, h: 130, part: 2, z: 1.1, step: 4.4, size: 11, sway: 0.5, outline: night });
  for (let i = 0; i < 3; i++) disc(s, 1672 + i * 24, 846 - i * 24, 6 + i * 4, ramp("#ffe9b0", "#f0a040"), 2, 1.1, { size: 9 });

  // 3: the crossing, close to us
  letterize(s, crocodile(), { x: 590, y: 868, w: CROC[0], h: CROC[1], part: 3, z: 2.2, step: 4.6, size: 10, sway: 0.16, outline: night, fine: true });
  letterize(s, monkey("ride"), { x: 812, y: 712, w: MONKEY[0], h: MONKEY[1], part: 3, z: 2.35, step: 4.3, size: 9.4, sway: 0.1, outline: night, fine: true });
  for (let i = 0; i < 300; i++) {
    const x = s.range(560, 1160);
    s.add({ x, y: 1040 + s.soft() * 15 + Math.abs(x - 860) * 0.02, z: 2.5, size: s.range(14, 24), color: ramp("#f7e6b0", "#7fd0c4")(s.r()), alpha: 0.92, part: 3, flow: [90, 0], speed: 0.2, sway: 0.5 });
  }

  // 4: the trick. A golden heart hangs in the tree, tied to the monkey by a thread of words.
  letterize(s, heart("#fff0b0", "#ffb52e", "#b9480f"), { x: 1262, y: 250, w: 140, h: 130, part: 4, z: 1.3, step: 4, size: 11, sway: 0.4, glow: 0.1, outline: "#5a1f10" });
  strand(s, curve([1002, 776], [1010, 470], [1120, 560], [1312, 384]), { part: 4, c: ramp("#ffe28a", "#ffb52e", "#fff6cf"), n: 150, size: [12, 19], z: 1.5, width: () => 4, flow: 46, speed: 0.5, glow: 0.2 });

  // 5: the leap, and the crocodile alone
  letterize(s, monkey("leap"), { x: 1600, y: 392, w: MONKEY[0], h: MONKEY[1], part: 5, z: 1.2, step: 4.3, size: 9.4, sway: 0.16, flip: true, outline: night, fine: true });
  strand(s, curve([1500, 806], [1840, 800], [1780, 610]), { part: 5, c: ramp("#ffe9b0", "#f7cf7a"), n: 60, size: [10, 16], z: 1, width: () => 6, alpha: 0.7 });
  letterize(s, crocodile("#a8c4bf", "#4f7d8b", "#1f465c"), { x: 1240, y: 946, w: CROC[0], h: CROC[1], part: 5, z: 2.4, step: 4.6, size: 10, sway: 0.16, flip: true, outline: night, fine: true });
  return s;
}

function leafScene(): Sheet {
  const s = new Sheet(5);
  // The blade: a pointed oval whose midrib runs from the stem to the tip.
  const mid = curve([1010, 1000], [1120, 640], [1300, 400], [1700, 70]);
  const half = (t: number) => 330 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.72);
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
  skyLetters(s, "leaf", -40, 1120, 30, 0.7);
  // Panes of glass: each cell between veins has its own green, lit from the upper right.
  const panes = ramp("#07332a", "#0f5a3a", "#2c8a45", "#7cb342", "#d4d95a");
  for (let i = 0; i < 9500; i++) {
    const t = s.r();
    const d = s.soft() * 1.05;
    if (Math.abs(d) > 1) continue;
    const [x, y] = on(t, d);
    const row = Math.floor((t + Math.abs(d) * 0.16) * 9);
    const cell = Math.floor((t * 34 + d * 3) % 5);
    const tone = ((Math.sin(row * 12.9 + cell * 7.1 + Math.sign(d) * 3) * 43758.5) % 1 + 1) % 1;
    s.add({ x, y, z: -2.6 + s.r() * 0.4, size: s.range(16, 27), rot: frame(t).a + Math.sign(d) * 0.75 + s.soft() * 0.2, color: panes(0.12 + tone * 0.42 + t * 0.28 - Math.abs(d) * 0.12), alpha: 0.95, part: SCENERY, sway: 0.25 });
  }
  const vein = ramp("#4a1022", "#9c2a2f", "#e07a3a");
  strand(s, mid, { part: SCENERY, c: vein, n: 620, size: [13, 22], z: -1.9, width: (t) => 24 * (1 - t) + 4 });
  const ribs: { at: (t: number) => [number, number] }[] = [];
  for (let i = 1; i < 9; i++)
    for (const side of [-1, 1]) {
      const t0 = i / 9.4;
      const a = mid(t0);
      const b = on(Math.min(0.97, t0 + 0.17), side * 0.9);
      const c = on(Math.min(0.97, t0 + 0.05), side * 0.5);
      const at = curve(a, c, b);
      ribs.push({ at });
      strand(s, at, { part: SCENERY, c: vein, n: 105, size: [10, 16], z: -1.85, width: (t) => 7 * (1 - t) + 1 });
    }
  strand(s, (t) => on(t, 1), { part: SCENERY, c: ramp("#d4d95a", "#f4e27a"), n: 260, size: [10, 16], z: -1.8, width: () => 3 });
  strand(s, (t) => on(t, -1), { part: SCENERY, c: ramp("#7cb342", "#d4d95a"), n: 260, size: [10, 16], z: -1.8, width: () => 3 });

  // 0: roots drink, and the water climbs
  const soil = ramp("#6b4526", "#3a2215", "#1c0f0c");
  for (let i = 0; i < 1500; i++) {
    const y = 985 + Math.pow(s.r(), 0.8) * 130;
    s.add({ x: s.range(600, 1480), y, z: -0.9, size: s.range(13, 24), rot: s.soft() * 0.5, color: soil((y - 985) / 120 + s.soft() * 0.2), alpha: 0.95, part: 0 });
  }
  for (let i = 0; i < 9; i++) {
    const x = 1010 + (i - 4) * 50 + s.soft() * 20;
    const at = curve([x, 1086], [x * 0.5 + 505, 1050], [1010, 992]);
    strand(s, at, { part: 0, c: ramp("#e9d3a0", "#b98a55"), n: 46, size: [10, 15], z: -0.7, width: (t) => 2 + t * 5 });
    strand(s, at, { part: 0, c: ramp("#9be8ff", "#3fb5ee"), n: 26, size: [12, 18], z: -0.6, width: () => 5, flow: 44, speed: 0.6, glow: 0.4 });
  }
  const stream = ramp("#d2f6ff", "#54c6f5", "#1d86d8");
  strand(s, mid, { part: 0, c: stream, n: 420, size: [14, 23], z: -0.9, width: (t) => 13 * (1 - t) + 3, flow: 80, speed: 0.55, glow: 0.35 });
  for (const { at } of ribs) strand(s, at, { part: 0, c: stream, n: 26, size: [10, 16], z: -0.9, width: () => 3, flow: 46, speed: 0.5, glow: 0.35 });
  for (let i = 0; i < 16; i++) {
    const [x, y] = mid(0.04 + i * 0.045);
    s.add({ x, y, z: -0.5, size: 40, glyph: FORMULA.h2o, color: hex("#f2fdff"), part: 0, flow: [30, -70], speed: 0.3 });
  }

  // 1: openings, and carbon dioxide drawn in
  const holes: [number, number][] = [[0.34, -0.66], [0.5, -0.72], [0.2, -0.6]].map(([t, d]) => on(t, d));
  for (const [x, y] of holes) {
    letterize(s, stoma, { x: x - 60, y: y - 85, w: 120, h: 170, part: 1, z: 0.2, step: 4.4, size: 11, sway: 0.1 });
    for (let i = 0; i < 26; i++) {
      const k = s.r();
      const [u, v] = [x - 330 * k, y - 60 * k + s.soft() * 80 * k];
      s.add({ x: u, y: v, z: 0.6, size: s.range(26, 44), glyph: FORMULA.co2, color: ramp("#c9ced2", "#8d979d")(s.r()), part: 1, flow: [120, 22], speed: 0.24, sway: 0.4, rot: s.soft() * 0.2 });
    }
  }

  // 2: sunlight, and the green that catches it
  for (let i = 0; i < 900; i++) {
    const lane = Math.floor(s.r() * 7);
    const k = s.r();
    const [x0, y0] = [1500 + lane * 78, -60];
    const [x1, y1] = on(0.24 + lane * 0.1, 0.35 + (lane % 3) * 0.12);
    s.add({ x: x0 + (x1 - x0) * k + s.soft() * 10, y: y0 + (y1 - y0) * k, z: 0.4, size: s.range(14, 26), rot: Math.atan2(y1 - y0, x1 - x0), color: ramp("#fff8cf", "#ffdf6b", "#ffb62e")(s.r()), alpha: 0.85, part: 2, flow: [(x1 - x0) * 0.16, (y1 - y0) * 0.16], speed: 0.5, glow: 0.55 });
  }
  for (let i = 0; i < 15; i++) {
    const [x, y] = on(0.2 + (i % 8) * 0.085, i < 8 ? 0.5 : 0.22 + (i % 2) * 0.55);
    letterize(s, (g) => {
      g.fillStyle = "#1f8a3c";
      g.beginPath();
      g.ellipse(48, 30, 46, 27, 0, 0, 7);
      g.fill();
      for (let j = 0; j < 4; j++) {
        g.fillStyle = j % 2 ? "#d9ff7a" : "#8fe04a";
        g.beginPath();
        g.ellipse(20 + j * 19, 30, 7, 17, 0, 0, 7);
        g.fill();
      }
    }, { x: x - 48, y: y - 30, w: 96, h: 60, part: 2, z: 0.1, step: 4.6, size: 11, sway: 0.4, glow: 0.12 });
  }

  // 3: sugar
  const [cx, cy] = mid(0.5);
  letterize(s, sugar, { x: cx - 100, y: cy - 115, w: 200, h: 230, part: 3, z: 1.4, step: 4.2, size: 11, sway: 0.15, glow: 0.1, outline: "#5a2a08", fine: true });
  for (const [t, d] of [[0.3, 0.2], [0.68, -0.25], [0.72, 0.4], [0.38, -0.32]] as const) {
    const [x, y] = on(t, d);
    letterize(s, (g) => (g.scale(0.42, 0.42), sugar(g)), { x: x - 42, y: y - 48, w: 84, h: 97, part: 3, z: 1.2, step: 4, size: 9, sway: 0.4, glow: 0.3 });
  }

  // 4: oxygen drifts out
  for (let i = 0; i < 90; i++) {
    const t = s.range(0.25, 0.85);
    const [x, y] = on(t, 0.95);
    const k = s.r();
    s.add({ x: x + k * 330, y: y + 40 - k * 120 + s.soft() * 40, z: 1 + s.r(), size: s.range(26, 50), glyph: FORMULA.o2, color: ramp("#ffffff", "#b8fff0", "#7fe6e0")(s.r()), part: 4, flow: [170, -70], speed: 0.2, sway: 0.8, glow: 0.45, rot: s.soft() * 0.2 });
  }
  return s;
}

function rainScene(): Sheet {
  const s = new Sheet(29);
  skyLetters(s, "monsoon", -40, 820, 28, 0.9);
  // Mountains
  const ridge = (x: number, l: number) => {
    const peaks = l ? [[1700, 380, 0.78], [1420, 560, 0.7], [1930, 520, 0.8]] : [[1560, 330, 0.7], [1840, 420, 0.75], [1330, 610, 0.62]];
    return Math.min(...peaks.map(([px, py, k]) => py + Math.abs(x - px) * k)) + Math.sin(x * 0.06 + l) * 7 + Math.sin(x * 0.021) * 10;
  };
  for (const l of [0, 1])
    for (let x = 1080; x < 2000; x += 9) {
      const h = ridge(x, l) + l * 60;
      if (h > 880) continue;
      for (let y = h; y < 960; y += 12) {
        const lit = ridge(x + 14, l) > ridge(x - 14, l) ? 0 : 0.28;
        s.add({ x: x + s.soft() * 5, y, z: -3.4 + l, size: s.range(19, 27), rot: (lit ? 0.7 : -0.7) + s.soft() * 0.3, color: !l && y - h < 90 - (h - 330) * 0.4 ? ramp("#f3f1ea", "#b9c4cb")(s.r() * 0.6 + lit) : ramp("#8d9aa0", "#4a6068", "#22363f")((y - h) / 420 + lit + s.soft() * 0.1), alpha: 0.96, part: SCENERY });
      }
    }

  // 0: the sun, the sea, and vapour rising
  disc(s, 770, 226, 82, ramp("#fff9da", "#ffd97a", "#f5a13c"), 0, -3, { size: 14, glow: 0.3 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    strand(s, (t) => [770 + Math.cos(a) * (100 + t * (i % 2 ? 44 : 78)), 226 + Math.sin(a) * (100 + t * (i % 2 ? 44 : 78))], { part: 0, c: ramp("#ffe9a8", "#f5a13c"), n: 7, size: [11, 16], z: -3 });
  }
  const shore = (y: number) => 1130 + (y - 850) * 1.5;
  water(s, 846, 1100, ramp("#4fa9b5", "#226b86", "#0d2f49"), hex("#ffd99a"), 0, { x1: shore, dir: -1 });
  for (let i = 0; i < 640; i++) {
    const [x, y] = curve([s.range(720, 1060), 850], [s.range(780, 960), 600], [s.range(900, 1080), 330])(s.r());
    s.add({ x, y, z: -0.6 + s.r(), size: s.range(12, 25), rot: s.soft() * 0.8, color: ramp("#ffffff", "#cfe9ee", "#9fd0da")(s.r()), alpha: s.range(0.35, 0.85), part: 0, flow: [s.soft() * 40, -170], speed: 0.16, sway: 1.2, glow: 0.2 });
  }

  // 1: the cloud
  letterize(s, (g) => (g.scale(1.5, 1.36), cloud()(g)), { x: 1030, y: 88, w: 630, h: 286, part: 1, z: 0.3, step: 6.2, size: 16, sway: 0.5 });

  // 2: rain
  for (let i = 0; i < 1100; i++) {
    const x = s.range(1120, 1620);
    const y = s.range(330, 760);
    s.add({ x, y, z: 0.1 + s.r(), size: s.range(13, 24), rot: 1.45, color: ramp("#e4f7ff", "#8fd3ee", "#4c9fc9")(s.r()), alpha: s.range(0.55, 0.95), part: 2, flow: [-26, 260], speed: 0.62, sway: 0, glow: 0.12 });
  }

  // 3: the river down the mountain, and water in the ground
  const bed = curve([1600, 560], [1420, 640], [1660, 760], [1260, 800], [1190, 890]);
  strand(s, bed, { part: 3, c: ramp("#f2fdff", "#6ccbe6", "#2a86ad"), n: 760, size: [13, 23], z: 0.6, width: (t) => 9 + t * 34, flow: 84, speed: 0.42 });
  for (let i = 0; i < 1300; i++) {
    const x = s.range(1200, 1960);
    const y = 905 + Math.pow(s.r(), 0.7) * 180;
    s.add({ x: x + (y - 900) * 0.6, y, z: 0.9, size: s.range(19, 30), rot: s.soft() * 0.4, color: ramp("#a6793f", "#5c4027", "#2a1c17")((y - 905) / 170 + s.soft() * 0.2), part: 3 });
  }
  for (let i = 0; i < 150; i++) s.add({ x: s.range(1400, 1920), y: s.range(900, 1060), z: 1.1, size: s.range(12, 20), rot: 1.5, color: ramp("#c9f2ff", "#4fb4dc")(s.r()), part: 3, flow: [0, 70], speed: 0.4, glow: 0.3 });

  // 4: back to the sea. The whole journey closes into one moving ring.
  strand(s, (t) => {
    const a = -t * Math.PI * 2 + 2.4;
    return [1200 + Math.cos(a) * 450, 560 - Math.sin(a) * 398];
  }, { part: 4, c: ramp("#ffe9b0", "#f3bd58", "#d98a34"), n: 430, size: [12, 21], z: 1.7, width: () => 7, flow: 90, speed: 0.36, glow: 0.12, alpha: 0.9 });
  for (let i = 0; i < 260; i++) s.add({ x: s.range(900, 1290), y: s.range(880, 960), z: 1.6, size: s.range(14, 24), color: ramp("#ffffff", "#ffe2a8")(s.r()), alpha: 0.9, part: 4, flow: [-120, 14], speed: 0.24, sway: 0.4, glow: 0.2 });
  return s;
}

/** A lane in Calcutta, the road to Kabul, and between them eight years of iron. */
function kabuliScene(): Sheet {
  const s = new Sheet(29);
  const m = MOODS.desert;
  skyLetters(s, "desert", -40, 830);
  const lane = ramp("#e0a45c", "#b06a34", "#7a4428", "#3d1d1c");
  for (let r = 0; r < 22; r++) {
    const t = r / 21;
    for (let x = -80; x < 2000; x += 13 + t * 14) s.add({ x: x + s.soft() * 7, y: 846 + Math.pow(t, 1.2) * 250, z: -2.4 + t * 3.4, size: 16 + t * 15, rot: s.soft() * 0.16, color: lane(0.12 + t * 0.8 + s.soft() * 0.14), alpha: 0.95, part: SCENERY });
  }
  // The house: a wall of old plaster, with a cornice and a doorway
  letterize(s, (g) => {
    const wall = g.createLinearGradient(0, 0, 380, 600);
    wall.addColorStop(0, "#f0c987");
    wall.addColorStop(0.55, "#d99a55");
    wall.addColorStop(1, "#a8623a");
    g.fillStyle = wall;
    g.fillRect(8, 34, 364, 566);
    g.fillStyle = "#fbe3b4";
    g.fillRect(0, 14, 380, 30);
    g.fillRect(0, 312, 380, 13);
    g.fillStyle = "#8a4a30";
    g.fillRect(0, 44, 380, 8);
    g.fill(new Path2D("M196 600 V404 C196 352 236 330 274 330 C312 330 352 352 352 404 V600Z"));
    g.fillStyle = "#3b1a22";
    g.fill(new Path2D("M208 600 V408 C208 364 242 344 274 344 C306 344 340 364 340 408 V600Z"));
  }, { x: 716, y: 286, w: 380, h: 600, part: SCENERY, z: -1.1, step: 7, size: 15, sway: 0.05 });

  // 0: Mini at her window
  letterize(s, mini, { x: 742, y: 330, w: MINI[0], h: MINI[1], part: 0, z: 0.1, step: 4.3, size: 9.6, sway: 0.12, outline: "#2a1014", fine: true });
  for (let i = 0; i < 34; i++) s.add({ x: 772 + s.soft() * 18, y: 472 + s.soft() * 34, z: 0.8, size: s.range(15, 25), rot: s.soft() * 0.4, color: ramp("#fff3c4", "#ffd873")(s.r()), part: 0, flow: [-70, -46], speed: 0.34, sway: 0.4, glow: 0.25 });

  // 1: Rahmat, and a stream of raisins and almonds from his hand to hers
  letterize(s, rahmat, { x: 1096, y: 316, w: RAHMAT[0], h: RAHMAT[1], part: 1, z: 0.7, step: 4.5, size: 10.2, sway: 0.1, outline: "#24100f", fine: true });
  strand(s, curve([1112, 592], [1040, 470], [930, 500], [872, 612]), { part: 1, c: ramp("#6b2a4a", "#a5483f", "#e2a55a", "#f6d9a0"), n: 210, size: [13, 23], z: 0.9, width: () => 17, flow: 54, speed: 0.3 });

  // 2: eight bars, one for every year
  const iron = ramp("#1b2130", "#39445c", "#6d7b96");
  for (let i = 0; i < 8; i++) {
    const x = 1444 + i * 31;
    strand(s, (t) => [x + Math.sin(t * 9 + i) * 1.4, 362 + t * 532], { part: 2, c: iron, n: 92, size: [14, 19], z: 0.45, width: () => 5.5 });
    strand(s, (t) => [x - 4, 366 + t * 524], { part: 2, c: ramp("#93a2bd", "#c4cfe2"), n: 52, size: [6, 9], z: 0.5, width: () => 1.2 });
  }
  for (const y of [362, 628, 894]) strand(s, (t) => [1424 + t * 258, y], { part: 2, c: iron, n: 62, size: [17, 23], z: 0.55, width: () => 8 });

  // 3: the wedding. Marigolds along the cornice, small lamps, and the bride in the doorway
  letterize(s, bride, { x: 902, y: 566, w: BRIDE[0], h: BRIDE[1], part: 3, z: 0.2, step: 4.1, size: 9.4, sway: 0.1, outline: "#3a0a18", fine: true });
  const marigold = ramp("#d9650f", "#f59a1b", "#ffc93c", "#ffe58a");
  for (let k = 0; k < 5; k++) strand(s, curve([722 + k * 74, 322], [740 + k * 74, 386], [778 + k * 74, 386], [796 + k * 74, 322]), { part: 3, c: marigold, n: 74, size: [15, 23], z: 0.25, width: () => 8 });
  for (let k = 0; k < 6; k++) {
    strand(s, (t) => [722 + k * 74 + Math.sin(t * 3 + k) * 2, 324 + t * (k % 2 ? 92 : 62)], { part: 3, c: marigold, n: 30, size: [13, 19], z: 0.3, width: () => 5 });
    disc(s, 722 + k * 74, 302, 11, ramp("#fff8d8", "#ffd45a", "#f08a24"), 3, 0.35, { size: 10, glow: 0.7 });
  }

  // 4: the print of his daughter's hand, on its folded paper, high as a moon over his head
  const [px, py, pw, ph] = [1150, 34, 232, 262];
  disc(s, px + pw / 2, py + ph / 2, 196, ramp("#fff1c4", "#f6d28a", "#d9823b"), 4, -1.4, { size: 15, alpha: 0.34, gap: 17, glow: 0.3 });
  for (const [z, gap, size] of [[-0.7, 10, 27], [-0.5, 13, 19]])
    for (let v = 0; v < ph; v += gap)
      for (let u = 0; u < pw; u += gap) {
        const crease = Math.min(Math.abs(u - pw / 2), Math.abs(v - ph / 2)) < 6 ? 0.34 : 0;
        const torn = Math.min(u, v, pw - u, ph - v) < 9 && s.r() < 0.4;
        if (!torn) s.add({ x: px + u + v * 0.06 + s.soft() * 3, y: py + v - u * 0.07 + s.soft() * 3, z, size: s.range(size * 0.9, size * 1.12), rot: -0.07 + s.soft() * 0.3, color: ramp("#b99c66", "#e4d2a4", "#f7ebcb", "#fff7e2")(0.7 - crease + s.soft() * 0.12), part: 4, sway: 0.05 });
      }
  letterize(s, hand("#1b1718", "#4d4240", 0.82), { x: px + 16, y: py + 2, w: HAND[0] * 0.82, h: HAND[1] * 0.82, part: 4, z: -0.2, step: 3.3, size: 8, sway: 0.06, fine: true });

  // 5: the mountains, the road home, and someone small waiting with a light
  letterize(s, (g) => {
    const rock = g.createLinearGradient(0, 40, 0, 330);
    rock.addColorStop(0, "#c9a0b8");
    rock.addColorStop(0.5, "#7d5a86");
    rock.addColorStop(1, "#43305c");
    g.fillStyle = rock;
    g.fill(new Path2D("M0 330 L64 214 L108 250 L196 96 L258 190 L318 128 L404 26 L486 170 L540 118 L620 250 V330Z"));
    g.fillStyle = "#fff6ec";
    for (const p of ["M196 96 L160 160 L184 150 L200 172 L216 148 L234 154Z", "M404 26 L346 98 L374 88 L396 118 L420 86 L446 100Z", "M540 118 L512 144 L534 142 L548 160 L568 158Z", "M318 128 L300 150 L320 148 L334 160 L332 146Z"]) g.fill(new Path2D(p));
  }, { x: 1400, y: 524, w: 620, h: 330, part: 5, z: -0.9, step: 5.6, size: 13, sway: 0.05, outline: m.sky[0] });
  strand(s, curve([1286, 960], [1520, 900], [1500, 866], [1716, 838]), { part: 5, c: ramp("#ffe9b0", "#f6c76a", "#fff8e0"), n: 330, size: [12, 20], z: 0.35, width: (t) => 22 * (1 - t) + 4, flow: 70, speed: 0.3, glow: 0.2 });
  letterize(s, (g) => {
    g.fillStyle = "#e9c48c";
    g.fillRect(20, 46, 96, 64);
    g.fillStyle = "#8c5a3a";
    g.fillRect(12, 36, 112, 14);
    g.fillStyle = "#ffdf7a";
    g.fillRect(56, 66, 26, 44);
    g.fillStyle = "#c23a55";
    g.fill(new Path2D("M146 112 L160 68 L174 112Z"));
    g.fillStyle = "#3a2018";
    g.beginPath();
    g.arc(160, 60, 11, 0, 7);
    g.fill();
  }, { x: 1700, y: 736, w: 190, h: 116, part: 5, z: 0.4, step: 3.4, size: 8.2, sway: 0.08, outline: "#2a1430", fine: true });
  disc(s, 1884, 802, 15, ramp("#fffbe0", "#ffd45a", "#f6a13a"), 5, 0.5, { size: 9, glow: 0.8 });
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

type Ink = { w: number; h: number; paint: (keep: (x: number, y: number) => boolean) => Draw };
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
    paint: (keep) => (to) => {
      const out = new ImageData(new Uint8ClampedArray(d), w, h);
      for (let i = 0; i < w * h; i++) out.data[i * 4 + 3] = ink[i] && keep(i % w, Math.floor(i / w)) ? 255 : 0;
      to.putImageData(out, 0, 0);
    },
  };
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
  const sheet = ramp("#d3c19a", "#e6d8b8", "#eee2c8", "#f3e9d3");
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
  const owner = (x: number, y: number) => {
    let who = SCENERY;
    let least = Infinity;
    world.beats.forEach((b, i) => {
      if (!b.box) return;
      const [x0, y0, x1, y1] = onSheet(b.box);
      const size = (x1 - x0) * (y1 - y0);
      if (size < least && x > (x0 - 0.012) * w && x < (x1 + 0.012) * w && y > (y0 - 0.012) * h && y < (y1 + 0.012) * h) [who, least] = [i, size];
    });
    return who;
  };
  // The rim of a photo often shows the edge of the paper. That is not part of the drawing.
  const rim = 0.03 * Math.min(w, h);
  const within = (x: number, y: number) => x > rim && y > rim && x < w - rim && y < h - rim;
  const owners = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) owners[i] = owner(i % w, Math.floor(i / w));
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
  disc(s, 1270, 104, 66, ramp("#ffffff", m.sun, m.sky[3]), SCENERY, -5, { size: 13 });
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
      s.add({ x: x + s.soft() * 6, y, z: -3 + t * 4, size: 17 + t * 14, rot: s.soft() * 0.2 - Math.cos(x * 0.0034 + 1) * 0.1, color: land(0.16 + t * 0.8 + s.soft() * 0.14), alpha: 0.95, part: SCENERY });
    }
  }
  const n = world.beats.length;
  const spots = world.beats.map((_, i): [number, number] => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return [800 + t * 940, 520 + (i % 2 ? -165 : 165) + Math.sin(t * 3) * -30];
  });
  const big = n > 4 ? 262 : 300;
  world.beats.forEach((b, i) => {
    const [x, y] = spots[i];
    const [main, side] = b.emoji ?? ["📖"];
    if (i) strand(s, curve(spots[i - 1], [(spots[i - 1][0] + x) / 2, spots[i - 1][1]], [(spots[i - 1][0] + x) / 2, y], [x, y]), { part: i, c: ramp(m.accent, "#ffffff", m.sun), n: 110, size: [11, 18], z: -0.6, width: () => 5, flow: 40, speed: 0.4, glow: 0.35 });
    disc(s, x, y, big * 0.6, ramp(m.sky[2], m.sky[1], m.accent), i, -0.4, { size: 14, alpha: 0.5, gap: 15 });
    letterize(s, emojiFigure(main, big), { x: x - big / 2, y: y - big / 2, w: big, h: big, part: i, z: 0.6, step: 4.6, size: 10.5, sway: 0.25, color: settle, outline: m.sky[0] });
    if (side) letterize(s, emojiFigure(side, big * 0.52), { x: x + big * 0.18, y: y + big * 0.12, w: big * 0.52, h: big * 0.52, part: i, z: 1, step: 3.8, size: 8.6, sway: 0.3, color: settle, outline: m.sky[0] });
  });
  return s;
}

export function worldScene(world: World): Buffers {
  const sheet = world.scene === "river" ? riverScene() : world.scene === "leaf" ? leafScene() : world.scene === "rain" ? rainScene() : world.scene === "kabuli" ? kabuliScene() : pageScene(world);
  return sheet.toBuffers();
}

/** The sky of books: each world is an emblem in bone, indigo and gold, centred on the sheet. */
export function skyScene(worlds: World[]): Buffers {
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
      for (let i = 0; i < 9; i++) {
        const x = 960 + (i - 4) * 52;
        strand(s, curve([x, 800], [x + (i - 4) * 6, 830], [x + (i - 4) * 18, 846 + s.r() * 26]), { part: p, c: ramp("#cbb98f", "#6d5a3c"), n: 26, size: [9, 14], z: -0.5, width: (t2) => 5 * (1 - t2) });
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
      for (let i = 0; i < 4200; i++) {
        const t = s.r() * 0.98;
        const d = s.soft();
        const [x, y] = on(t, d);
        const row = Math.floor((t + Math.abs(d) * 0.2) * 11);
        s.add({ x, y, z: -0.8, size: s.range(12, 21), rot: -1 + Math.sign(d) * 0.75 + s.soft() * 0.2, color: bone(0.2 + (row % 2) * 0.28 + t * 0.3 - d * 0.18 + s.soft() * 0.1), part: p, sway: 0.4 });
      }
      strand(s, mid, { part: p, c: gold, n: 230, size: [14, 22], z: -0.4, width: (t) => 9 * (1 - t) + 2 });
      for (let i = 1; i < 8; i++)
        for (const d of [-1, 1]) strand(s, curve(mid(i / 8.6), on(i / 8.6 + 0.06, d * 0.5), on(Math.min(0.96, i / 8.6 + 0.17), d * 0.92)), { part: p, c: gold, n: 40, size: [10, 15], z: -0.4, width: () => 2 });
      dust(110, 420);
    } else if (w.scene === "rain") {
      letterize(s, cloud("#ffffff", "#c3cbe6", "#5b6db1"), { x: 750, y: 250, w: 420, h: 210, part: p, z: -0.4, step: 5, size: 13, sway: 0.4 });
      for (let i = 0; i < 520; i++) s.add({ x: s.range(800, 1120), y: s.range(470, 730), z: 0, size: s.range(11, 19), rot: 1.5, color: i % 6 ? bone(s.range(0.3, 1)) : gold(s.r()), part: p, flow: [0, 110], speed: 0.5, sway: 0 });
      for (let r = 0; r < 9; r++) for (let x = -250; x < 250; x += 11) if (Math.abs(x) < 255 - r * 22) s.add({ x: 960 + x, y: 742 + r * 11 + Math.sin(x * 0.04 + r) * 6, z: 0.1, size: s.range(12, 20), color: Math.sin(x * 0.04 + r) < -0.6 ? gold(0.8) : bone(0.75 - r * 0.09), part: p, flow: [40, 0], speed: 0.14 });
      dust(90, 400);
    } else if (w.scene === "kabuli") {
      letterize(s, hand("#f6ecd0", "#a9b2d6", 1.4), { x: 960 - 182, y: 470 - 214, w: 364, h: 420, part: p, z: -0.4, step: 4.6, size: 12.5, sway: 0.25 });
      dust(230, 390);
    } else if (pictures.has(w.id)) {
      const image = pictures.get(w.id)!;
      const fit = Math.min(500 / image.width, 430 / image.height);
      const [iw, ih] = [Math.round(image.width * fit), Math.round(image.height * fit)];
      for (let y = -14; y < ih + 14; y += 11) for (let x = -14; x < iw + 14; x += 11) s.add({ x: 960 - iw / 2 + x + s.soft() * 4, y: 470 - ih / 2 + y + s.soft() * 4, z: -0.7, size: s.range(15, 20), rot: s.soft() * 0.3, color: ramp("#cbbf9f", "#f3ead4", "#fffaf0")(0.55 + s.soft() * 0.3), part: p });
      letterize(s, liftInk(image, iw, ih).paint(() => true), { x: 960 - iw / 2, y: 470 - ih / 2, w: iw, h: ih, part: p, z: 0, step: 3.8, size: 9.4, sway: 0.2, fine: true });
      dust(120, 400);
    } else {
      letterize(s, book("#fffaf0", "#d9a93f", "#5b6db1"), { x: 780, y: 540, w: 360, h: 252, part: p, z: -0.4, step: 4.6, size: 12, sway: 0.1 });
      letterize(s, emojiFigure(w.beats[0].emoji?.[0] ?? "📖", 300), { x: 810, y: 232, w: 300, h: 300, part: p, z: 0.1, step: 4.8, size: 12, sway: 0.4, color: byLight });
      dust(150, 380);
    }
  });
  return s.toBuffers();
}
