import type { Mood } from "@/lib/types";
import { hex, ramp, SCENERY, Sheet, type Draw, type Live, type Ramp, type RGB } from "../paint";

/** What every built-in world brings with it. */
export type Scene = {
  /** Paints the world on a 1920 x 1080 sheet: one part for each passage, and the scenery behind them. */
  paint: () => Sheet;
  /** The sign of this world in the sky of books, inside a ring of 372 around 960, 470. */
  emblem: (s: Sheet, part: number) => void;
  /** Moves a whole part while the world lives: how far, in sheet pixels, and how clearly it is seen, from 0 to 1. `t` is in seconds. */
  drift?: (part: number, t: number) => [x: number, y: number, seen?: number];
};

/** Sky and ground colours, shared by the letters and the painted background. */
export const MOODS: Record<Mood, { sky: [string, string, string, string]; ground: [string, string]; accent: string; sun: string; horizon: number }> = {
  dusk: { sky: ["#2b1440", "#6d2549", "#c04f30", "#f0a83c"], ground: ["#1d7f86", "#0a2f47"], accent: "#f7cf7a", sun: "#ffd873", horizon: 806 },
  leaf: { sky: ["#04262a", "#0b433f", "#17614f", "#3d8f66"], ground: ["#5b3a1f", "#21140f"], accent: "#f4d35e", sun: "#fff0a0", horizon: 1400 },
  monsoon: { sky: ["#1d2b3b", "#38536a", "#7195a6", "#d9bd94"], ground: ["#2f7288", "#0d2c40"], accent: "#ffcf87", sun: "#ffc766", horizon: 846 },
  desert: { sky: ["#3a1a2e", "#8a3b2c", "#cc6a38", "#ee8c50"], ground: ["#b06a34", "#4a2320"], accent: "#ffe2a0", sun: "#fff1c4", horizon: 838 },
  night: { sky: ["#0a0f2e", "#1b2360", "#44408c", "#c98a8f"], ground: ["#28356e", "#0c1030"], accent: "#f0cf74", sun: "#f4ecd8", horizon: 838 },
  emerald: { sky: ["#081c28", "#0f3a44", "#2a7a68", "#c9c478"], ground: ["#3f6a3a", "#0c2a26"], accent: "#f7d774", sun: "#fff0b8", horizon: 640 },
  wonder: { sky: ["#170e3a", "#4b2272", "#c0588c", "#ffb68c"], ground: ["#3f7a4a", "#12302c"], accent: "#ffd98a", sun: "#ffeec2", horizon: 716 },
  starlit: { sky: ["#070d2c", "#14265c", "#2c5a8f", "#7fb0b8"], ground: ["#1f5f78", "#071e38"], accent: "#ffe08a", sun: "#fff4cf", horizon: 792 },
  jungle: { sky: ["#081a24", "#0f3a3c", "#2f6a48", "#c9964a"], ground: ["#5a6a30", "#12221a"], accent: "#ffc86a", sun: "#ffd070", horizon: 706 },
  crimson: { sky: ["#341028", "#86203a", "#d63c3a", "#ee5a4e"], ground: ["#a79bd8", "#3a2e68"], accent: "#ffb86a", sun: "#ffe6c0", horizon: 846 },
};

// ---- how things move, once their word has brought them in ----

/** Rocks to and fro, as water, wind and breath do: how far across, up and down and round, how much it swells, and how many seconds that takes. */
export const rock =
  (seconds: number, across = 0, down = 0, turn = 0, swell = 0): Live =>
  (t) => {
    const a = (t * Math.PI * 2) / seconds;
    return [Math.sin(a) * across, Math.sin(a * 2 + 1) * down, Math.sin(a + 0.6) * turn, 1 + Math.sin(a * 2) * swell];
  };
/** Someone who stands and breathes, and shifts from foot to foot. */
export const breathe: Live = rock(5, 2, 1.5, 0.014, 0.008);
/** Hops, trots or stamps: how high, how many seconds from one to the next, and how far the body tips. */
export const hop =
  (high: number, seconds: number, tip = 0.04): Live =>
  (t) => {
    const a = (t * Math.PI) / seconds;
    return [0, -Math.abs(Math.sin(a)) * high, Math.sin(a * 2) * tip, 1];
  };
/** Trembles with cold, rage or fright. */
export const tremble =
  (by: number): Live =>
  (t) => [Math.sin(t * 31) * by, Math.sin(t * 37) * by * 0.6, Math.sin(t * 23) * by * 0.004, 1];

type Tip = { x: number; y: number };
type Bark = { x: number; y: number; a: number; w: number };

/** Grows a branching tree, trying seeds until one is wide, level and balanced. */
export function tree(s: Sheet, x: number, y: number, len: number, w: number, top: number, half: number, low: number) {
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

export function bark(s: Sheet, pts: Bark[], c: Ramp, part: number, z: number) {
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

export function canopy(s: Sheet, tips: Tip[], c: Ramp, each: number, radius: number, size: [number, number], part: number, z: number, alpha = 1) {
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

export function skyLetters(s: Sheet, mood: Mood, y0: number, y1: number, z = 26, dense = 1) {
  const c = ramp(...MOODS[mood].sky);
  for (let y = y0; y < y1; y += z * 0.8)
    for (let x = -60; x < 1980; x += (z * s.range(0.8, 1.25)) / dense) {
      const t = (y - y0) / (y1 - y0);
      // Quieter on the left, where the page is read.
      const quiet = Math.min(1, Math.max(0.16, (x - 420) / 420));
      s.add({ x, y: y + s.soft() * 5, z: -6 - s.r(), size: z * s.range(0.8, 1.25), rot: s.soft() * 0.15, color: c(t + 0.12 + s.soft() * 0.12), alpha: s.range(0.16, 0.6) * quiet, part: SCENERY, sway: 0.25 });
    }
}

export function disc(s: Sheet, x: number, y: number, r: number, c: Ramp, part: number, z: number, o: { glow?: number; alpha?: number; size?: number; gap?: number; out?: number } = {}) {
  const size = o.size ?? 15;
  for (let q = r; q > 0; q -= o.gap ?? size * 0.64)
    for (let a = 0; a < Math.PI * 2; a += (size * 0.8) / q)
      s.add({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, z, size, rot: a + Math.PI / 2, color: c(q / r + s.soft() * 0.1), alpha: o.alpha, part, sway: 0.05, glow: o.glow, speed: o.out ? -o.out : 0 });
}

export function water(s: Sheet, y0: number, y1: number, c: Ramp, crest: RGB, part: number, o: { x0?: (y: number) => number; x1?: (y: number) => number; rows?: number; dir?: number; sun?: number } = {}) {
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
export function strand(s: Sheet, at: (t: number) => [number, number], o: { part: number; c: Ramp; n: number; size: [number, number]; z?: number; width?: (t: number) => number; flow?: number; speed?: number; glow?: number; alpha?: number }) {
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
export type Bend = [x: number, y: number, w: number];
/** A smooth line through points, each with a width. */
export const through =
  (p: Bend[]) =>
  (t: number): Bend => {
    const f = Math.min(0.9999, Math.max(0, t)) * (p.length - 1);
    const i = Math.floor(f);
    const u = f - i;
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)) as Bend;
  };
export const curve =
  (...p: [number, number][]) =>
  (t: number): [number, number] => {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
    return q[0];
  };

/** A soft shadow, so that a figure stands on the ground instead of floating over it. */
export function shade(s: Sheet, part: number, x: number, y: number, rx: number, ry: number, z: number, color = "#1c0c10") {
  for (let i = 0; i < rx * 1.5; i++) {
    const a = s.r() * 7;
    const d = Math.sqrt(s.r());
    s.add({ x: x + Math.cos(a) * d * rx, y: y + Math.sin(a) * d * ry, z, size: s.range(14, 20), rot: s.soft() * 0.2, color: hex(color), alpha: 0.55 * (1.1 - d * 0.7), part, sway: 0.03 });
  }
}

// ---- for the signs in the sky ----

export const bone = ramp("#5b6db1", "#a9b2d6", "#efe6cf", "#fffaf0");
export const gold = ramp("#8a5d1c", "#d9a93f", "#ffe9a6");
/** Gold dust that drifts around a sign. */
export function dust(s: Sheet, part: number, n: number, spread: number) {
  for (let i = 0; i < n; i++) s.add({ x: 960 + s.soft() * spread, y: s.range(150, 900), z: s.range(-1, 1.6), size: s.range(6, 15), rot: s.r() * 6, color: gold(s.r()), part, sway: 1.6, glow: 0.3 });
}

// ---- for figures, drawn on a canvas before they are painted ----

export type G = CanvasRenderingContext2D;
export type Paint = string | CanvasGradient;
export const fill = (g: G, c: Paint, ...shapes: string[]) => {
  g.fillStyle = c;
  for (const d of shapes) g.fill(new Path2D(d));
};
export const trace = (g: G, c: Paint, width: number, ...lines: string[]) => {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = "round";
  for (const d of lines) g.stroke(new Path2D(d));
};
/** Draws something moved, turned and scaled. */
export const put = (g: G, x: number, y: number, k: number, turn: number, draw: Draw, mirror = false) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(mirror ? -k : k, k);
  draw(g);
  g.restore();
};
/** Draws only inside a shape, for stripes, folds and shadows. */
export const within = (g: G, shape: string, draw: () => void) => {
  g.save();
  g.clip(new Path2D(shape));
  draw();
  g.restore();
};
/** A gradient from left to right, for light that comes from one side. */
export const across = (g: G, x0: number, x1: number, ...c: string[]) => {
  const q = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
  return q;
};

/** A point, or the width and height of a figure. */
export type P = [number, number];
export const oval = (g: G, x: number, y: number, rx: number, ry: number, color: Paint, a = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, 7);
  g.fillStyle = color;
  g.fill();
};
export const limb = (g: G, pts: P[], width: number, color: string) => {
  g.beginPath();
  g.moveTo(...pts[0]);
  if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]);
  else if (pts.length === 4) g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]);
  else for (const p of pts.slice(1)) g.lineTo(...p);
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
};
export const down = (g: G, y0: number, y1: number, ...c: string[]) => {
  const q = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
  return q;
};
