import { hex, letterize, ramp, SCENERY, Sheet, type Draw } from "../paint";
import { bone, curve, disc, down, dust, fill, gold, hop, oval, put, rock, skyLetters, strand, tremble, water, type Scene } from "./tools";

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

/** The drop whose journey this is, 60 x 80 around 0, 0, with its point up. */
const drop: Draw = (g) => {
  fill(g, down(g, -40, 38, "#f4ffff", "#8fdcf4", "#2f93c4", "#14507c"), "M0 -40 C10 -18 29 -4 29 14 C29 30 15 38 0 38 C-15 38 -29 30 -29 14 C-29 -4 -10 -18 0 -40Z");
  oval(g, -11, 12, 6, 11, "#ffffff", 0.3);
  oval(g, 9, 26, 10, 5, "#8fdcf4", -0.4);
};

export const rainScene: Scene = {
  paint() {
    const s = new Sheet(29);
    /** Drops, each at a place of its own: where, how large, and how it is turned. */
    const drops = (part: number, z: number, all: [x: number, y: number, k: number, turn?: number][]) => {
      const [x, y] = [Math.min(...all.map((d) => d[0])) - 80, Math.min(...all.map((d) => d[1])) - 80];
      const [w, h] = [Math.max(...all.map((d) => d[0])) - x + 80, Math.max(...all.map((d) => d[1])) - y + 80];
      letterize(s, (g) => all.forEach(([u, v, k, turn = 0]) => put(g, u - x, v - y, k, turn, drop)), { x, y, w, h, part, z, step: 3.6, size: 8.2, sway: 0.1, outline: "#0d2f49", fine: true });
    };
    /** Wisps of vapour, which nobody could see. */
    const wisps = (part: number, all: [x: number, y: number, k: number][]) => {
      for (const [x, y, k] of all) letterize(s, (g) => (g.scale(k, k), cloud("#ffffff", "#e6f2f0", "#cfe6ee")(g)), { x, y, w: 420 * k, h: 210 * k, part, z: 0.4, step: 7, size: 14, sway: 1, alpha: 0.5 });
    };
    skyLetters(s, "monsoon", -40, 820, 28, 0.9);
    // Mountains, whose left foot runs down into the sea
    const ridge = (x: number, l: number) => {
      const peaks = l ? [[1800, 470, 0.95, 0.6], [1480, 600, 0.72, 0.8], [1960, 540, 0.8, 0.8]] : [[1690, 316, 0.92, 0.72], [1400, 612, 0.72, 0.8], [1900, 430, 0.8, 0.7]];
      return Math.min(...peaks.map(([px, py, a, b]) => py + (x < px ? (px - x) * a : (x - px) * b))) + Math.sin(x * 0.06 + l) * 7 + Math.sin(x * 0.021) * 10;
    };
    const stone = ramp("#a3b0b4", "#5d747c", "#33505b", "#1c323b");
    for (const l of [0, 1])
      for (let x = 960; x < 2000; x += 8) {
        const h = ridge(x, l);
        for (let y = h; y < 930; y += 11) {
          const deep = y - h;
          // Light rests on the slopes that face the sun and dies away down the flank, so no slope ends in a hard stripe.
          const facing = Math.max(-1, Math.min(1, (ridge(x - 60, l) - ridge(x + 60, l)) / 90));
          const shade = 0.34 - facing * 0.24 * Math.exp(-deep / 170) + deep / 620 + l * 0.05 + Math.sin(x * 0.03 + y * 0.045) * 0.045;
          const snow = !l && deep < 74 - (h - 316) * 0.42 + Math.sin(x * 0.11) * 12;
          s.add({ x: x + s.soft() * 5, y, z: -3.4 + l, size: s.range(19, 27), rot: (facing > 0 ? -0.7 : 0.7) + s.soft() * 0.3, color: snow ? ramp("#ffffff", "#dfe6e8", "#9fb2bd")(0.42 - facing * 0.4 + s.soft() * 0.12) : stone(shade + s.soft() * 0.1), alpha: 0.97 * Math.min(1, (936 - y) / 80), part: SCENERY });
        }
      }
    const shore = (y: number) => 1130 + (y - 850) * 1.5;
    for (let y = 896; y < 1100; y += 13)
      for (let x = shore(y) - 40; x < 2000; x += 14) s.add({ x: x + s.soft() * 6, y: y + s.soft() * 5 + Math.sin(x * 0.011) * 9, z: 0.5, size: s.range(19, 28), rot: s.soft() * 0.4, color: ramp("#6f8a55", "#6d5a38", "#4a3222", "#2a1c17")((y - 896) / 190 + s.soft() * 0.12), part: SCENERY });

    // 0: the sun, the sea, and vapour rising
    const [sx, sy] = [800, 196];
    /** Its light, on the way down to the sea. */
    const shine = (part: number) => {
      for (let k = 0; k < 7; k++) strand(s, curve([sx + 10 + k * 22, sy + 158 - k * 14], [sx - 20 + k * 62, 850]), { part, c: ramp("#f09a2c", "#ffc95e", "#ffe9a8"), n: 54, size: [12, 20], z: -0.7, width: (t) => 4 + t * 10, flow: 100, speed: 0.6, glow: 0.25, alpha: 0.85 });
    };
    s.name(0, "sun", { from: [30, 420], live: rock(5, 0, 0, 0.05, 0.02), then: [{ cue: "warms", over: 1.2, size: 1.1 }] });
    disc(s, sx, sy, 76, ramp("#fff9da", "#ffd97a", "#f5a13c"), 0, -3, { size: 14, glow: 0.3 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      strand(s, (t) => [sx + Math.cos(a) * (94 + t * (i % 2 ? 34 : 60)), sy + Math.sin(a) * (94 + t * (i % 2 ? 34 : 60))], { part: 0, c: ramp("#ffe9a8", "#f5a13c"), n: 6, size: [11, 16], z: -3 });
    }
    s.name(0, "warms", { passing: true, from: [0, -160], then: [{ cue: "evaporation", over: 2, gone: 1 }] });
    shine(0);
    s.name(0, "sea");
    water(s, 846, 1100, ramp("#4fa9b5", "#226b86", "#0d2f49"), hex("#ffd99a"), 0, { x1: shore, dir: -1 });
    // Drops leap from its waves, and are gone into the air
    s.name(0, "water", { passing: true, from: [0, 90], live: hop(16, 0.5, 0.05), then: [{ cue: "turns", over: 2.6, to: [50, -250], gone: 1 }] });
    drops(0, 1.4, [[850, 850, 0.8], [930, 820, 1.15], [1010, 862, 0.7], [1080, 836, 0.95]]);
    s.name(0, "vapour", { passing: true, from: [-40, 150], live: rock(4, 8, 5, 0.04), then: [{ cue: "rises", over: 4, to: [150, -420], size: 1.4, gone: 1 }] });
    wisps(0, [[800, 700, 0.34], [930, 640, 0.42], [1040, 730, 0.3]]);
    // Vapour cannot be seen, so it is painted as breath: thin wavering threads that thin out as they rise to the cloud.
    s.name(0, "vapour", { from: [-60, 260] });
    for (let k = 0; k < 9; k++) {
      const x0 = 700 + k * 44;
      const wave = (t: number): [number, number] => [x0 + (1060 + k * 13 - x0) * t * t + Math.sin(t * 9 + k * 1.7) * 15, 862 - t * 520];
      for (let i = 0; i < 60; i++) {
        const t = s.r();
        const [x, y] = wave(t);
        s.add({ x: x + s.soft() * 7, y, z: -0.6 + s.r() * 0.5, size: s.range(11, 18), rot: Math.cos(t * 9 + k * 1.7) * 0.5, color: ramp("#ffe9c4", "#e6f2f0", "#cfe6ee")(t + s.soft() * 0.2), alpha: s.range(0.42, 0.8), part: 0, flow: [t * 22, -64], speed: 0.2, sway: 0.7 });
      }
    }

    // 1: cold air, vapour that turns into tiny drops in it, and the cloud they make
    s.name(1, "High", { passing: true, from: [300, 0], live: rock(7, 24, 6), then: [{ cue: "cold", live: tremble(4) }, { cue: "clouds", over: 2.4, gone: 1 }] });
    for (let k = 0; k < 9; k++) strand(s, (t) => [980 + (k % 3) * 60 + t * 520, 96 + k * 32 + Math.sin(t * 8 + k) * 14], { part: 1, c: ramp("#9fc4dc", "#dff2fb", "#ffffff"), n: 40, size: [11, 18], z: 0.2, width: () => 6, flow: -70, speed: 0.4, alpha: 0.85 });
    s.name(1, "vapour", { passing: true, from: [-190, 430], live: rock(4, 8, 5, 0.04), then: [{ cue: "cools", over: 1.2, size: 0.8 }, { cue: "tiny", over: 1.4, gone: 1 }] });
    wisps(1, [[1080, 190, 0.44], [1240, 120, 0.5], [1370, 220, 0.42]]);
    s.name(1, "tiny", { passing: true, live: rock(3, 5, 6, 0.02), then: [{ cue: "gather", over: 2, size: 0.45 }, { cue: "condensation", over: 1.2, gone: 1 }] });
    drops(1, 0.6, Array.from({ length: 34 }, (_, i) => [1298 + Math.cos(i * 2.4) * Math.sqrt(i + 0.5) * 58, 228 + Math.sin(i * 2.4) * Math.sqrt(i + 0.5) * 30, 0.32 + (i % 3) * 0.07]));
    s.name(1, "gather", { live: rock(12, 7, 4, 0, 0.012) });
    letterize(s, (g) => (g.scale(1.42, 1.3), cloud("#f7f4ec", "#a7b3c0", "#46566a")(g)), { x: 1000, y: 92, w: 597, h: 273, part: 1, z: 0.3, step: 5.6, size: 15, sway: 0.4 });

    // 2: two drops join, and the one they make is too heavy for the cloud
    s.name(2, "The", { passing: true, live: rock(1.6, 4, 5, 0.06), then: [{ cue: "join", over: 1.6, to: [74, 8] }, { cue: "heavy", over: 1, gone: 1 }] });
    drops(2, 0.8, [[1210, 268, 0.85]]);
    s.name(2, "The drops", { passing: true, live: rock(1.6, 4, 5, 0.06), then: [{ cue: "join", over: 1.6, to: [-74, 8] }, { cue: "heavy", over: 1, gone: 1 }] });
    drops(2, 0.8, [[1390, 268, 0.85]]);
    s.name(2, "grow", { passing: true, live: rock(2, 2, 2, 0.02, 0.03), then: [{ cue: "heavy", over: 1.1, to: [0, 110], size: 1.35 }, { cue: "fall", over: 0.9, to: [-46, 640] }, { cue: "rain", over: 0.5, gone: 1 }] });
    drops(2, 0.9, [[1300, 280, 1.4]]);
    // Rain, in strings
    s.name(2, "rain", { from: [16, -180] });
    for (let k = 0; k < 24; k++) {
      const x0 = 1062 + k * 20.5 + s.soft() * 5;
      for (let i = 0; i < 34; i++) {
        const y = s.range(436, 800);
        s.add({ x: x0 - (y - 330) * 0.09, y, z: 0.7, size: s.range(13, 21), rot: 1.66, color: ramp("#f2fbff", "#a9dff2", "#6bbbe0")(s.r()), alpha: s.range(0.65, 1), part: 2, flow: [-19, 210], speed: 0.7, sway: 0 });
      }
    }

    // On the cold mountain it is snow, and out of a tall cloud it is hail
    s.name(2, "snow", { passing: true, from: [0, -160], live: rock(6, 10, 0), then: [{ cue: "precipitation", over: 4, gone: 1 }] });
    wisps(2, [[1575, 150, 0.62]]);
    for (let i = 0; i < 150; i++) s.add({ x: s.range(1580, 1820), y: s.range(270, 500), z: 0.8, size: s.range(13, 24), rot: s.r() * 6, color: ramp("#dcebf4", "#ffffff")(s.r()), part: 2, flow: [s.soft() * 50, 110], speed: 0.22, sway: 1.4 });
    s.name(2, "hail", {
      passing: true,
      live: (t) => {
        const k = (t * 0.8) % 1;
        return [-40 * k, k * k * 420, 0, 1, Math.max(0, 1 - k * 9, k * 9 - 8)];
      },
      then: [{ cue: "precipitation", over: 3, gone: 1 }],
    });
    letterize(s, (g) => {
      for (let i = 0; i < 13; i++) {
        const [x, y, r] = [24 + ((i * 97) % 340), 24 + ((i * 61) % 190), 13 + (i % 3) * 3];
        oval(g, x, y, r, r, down(g, y - r, y + r, "#ffffff", "#dcebf4", "#86a8c0"));
      }
    }, { x: 1240, y: 390, w: 390, h: 240, part: 2, z: 1, step: 3.6, size: 8.2, outline: "#33505f", fine: true });

    // 3: the river down the mountain, and water in the ground. Its wet bed grows downhill with every word.
    const bed = curve([1712, 452], [1590, 590], [1830, 700], [1420, 800], [1170, 905]);
    strand(s, bed, { part: 3, c: ramp("#17414f", "#1c5264"), n: 420, size: [15, 22], z: 0.52, width: (t) => 7 + t * 52 });
    s.name(3, "streams", { from: [70, -110] });
    strand(s, (t) => bed(t * 0.4), { part: 3, c: ramp("#f4fdff", "#7fcbe4", "#3a92b8"), n: 210, size: [8, 13], z: 0.6, width: (t) => 3 + t * 11, flow: 60, speed: 0.42 });
    s.name(3, "rivers", { from: [60, -50] });
    strand(s, (t) => bed(0.32 + t * 0.68), { part: 3, c: ramp("#e9fbff", "#62bddb", "#2580a8"), n: 560, size: [12, 21], z: 0.6, width: (t) => 14 + t * 34, flow: 84, speed: 0.42 });
    s.name(3, "soaks", { from: [0, -70] });
    for (let k = 0; k < 13; k++) strand(s, (t) => [1420 + k * 40 + Math.sin(t * 6 + k) * 4, 912 + t * (90 + (k % 3) * 34)], { part: 3, c: ramp("#d6f5ff", "#5fbfe2"), n: 9, size: [11, 16], z: 0.9, flow: 40, speed: 0.4 });

    // One drop runs all the way down it
    const downhill = (t: number): [number, number] => [bed(t)[0] - bed(0.02)[0], bed(t)[1] - bed(0.02)[1]];
    s.name(3, "Some", {
      passing: true,
      from: [0, -150],
      live: hop(7, 0.4, 0.1),
      then: [
        { cue: "flows", over: 0.9, to: downhill(0.26) },
        { cue: "in", over: 0.9, to: downhill(0.46) },
        { cue: "and", over: 1.3, to: downhill(0.8) },
        { cue: "Some soaks", over: 0.8, to: downhill(0.96), gone: 1 },
      ],
    });
    drops(3, 1.1, [[bed(0.02)[0], bed(0.02)[1] - 24, 1.05]]);

    // 4: back to the sea. The whole journey closes into one moving ring, in the order in which it is told.
    const ring = (cue: string, from: number, to: number) => {
      s.name(4, cue);
      strand(s, (t) => {
        const a = 2.4 - (from + t * (to - from)) * Math.PI * 2;
        return [1250 + Math.cos(a) * 405, 556 - Math.sin(a) * 400];
      }, { part: 4, c: ramp("#ffe9b0", "#f3bd58", "#d98a34"), n: Math.round(430 * (to - from)), size: [12, 20], z: 0.2, width: () => 6, flow: 90, speed: 0.36, glow: 0.12, alpha: 0.9 });
    };
    s.name(4, "sun", { passing: true, from: [0, -160] });
    shine(4);
    ring("carry", 0.4, 0.74);
    ring("shines", 0.74, 1.05);
    ring("journey", 0.05, 0.4);
    s.name(4, "The", { passing: true, from: [130, -60], live: hop(7, 0.4, 0.1), then: [{ cue: "carry", over: 2, to: [-330, 70] }, { cue: "shines", over: 2.6, to: [-440, -330], gone: 1 }] });
    drops(4, 1.7, [[1330, 830, 1.05]]);
    // Three drops ride round it, their points behind them
    s.name(4, "begins", { passing: true, live: (t) => [0, 0, t * 0.7] });
    drops(4, 1.2, [0.4, 2.5, 4.6].map((a) => [1250 + Math.cos(a) * 405, 556 + Math.sin(a) * 400, 0.95, a + Math.PI]));
    s.rest(4);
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
