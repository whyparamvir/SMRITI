import { hex, letterize, ramp, SCENERY, Sheet, type Draw } from "../paint";
import { bone, curve, disc, down, dust, gold, oval, skyLetters, strand, water, type Scene } from "./tools";

/** 420 x 210. */
export const cloud =
  (a = "#f4f1ea", b = "#aab4bf", c = "#5b6875"): Draw =>
  (g) => {
    const q = down(g, 20, 200, a, b, c);
    for (const [x, y, rx, ry] of [
      [92, 142, 82, 50],
      [160, 92, 78, 66],
      [252, 82, 84, 70],
      [334, 132, 76, 54],
      [212, 150, 170, 46],
    ])
      oval(g, x, y, rx, ry, q);
  };

export const rainScene: Scene = {
  paint() {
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
  },
  emblem(s, part) {
    letterize(s, cloud("#ffffff", "#c3cbe6", "#5b6db1"), { x: 750, y: 250, w: 420, h: 210, part, z: -0.4, step: 5, size: 13, sway: 0.4 });
    for (let k = 0; k < 15; k++) {
      const low = 712 - Math.abs(k - 7) * 5;
      for (let i = 0; i < 22; i++) s.add({ x: 806 + k * 22 + s.soft() * 2, y: s.range(514, low), z: 0, size: s.range(11, 16), rot: 1.5, color: k % 5 === 2 ? gold(s.range(0.4, 1)) : bone(s.range(0.45, 1)), alpha: s.range(0.6, 1), part, flow: [0, 100], speed: 0.6, sway: 0 });
    }
    // Still water below, with rings where the rain lands
    for (let r = 0; r < 5; r++) strand(s, (t) => [960 + Math.cos(t * Math.PI * 2) * (52 + r * 47), 772 + Math.sin(t * Math.PI * 2) * (10 + r * 10)], { part, c: r % 2 ? gold : bone, n: 40 + r * 30, size: [11, 17], z: 0.1, width: () => 2, alpha: 0.95 - r * 0.1 });
    dust(s, part, 90, 400);
  },
};
