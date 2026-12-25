import { FORMULA } from "../glyphs";
import { hex, letterize, ramp, SCENERY, Sheet, type Draw, type RGB } from "../paint";
import { bone, breathe, curve, disc, down, dust, fill, gold, hop, limb, oval, rock, skyLetters, strand, type P, type Scene } from "./tools";

/** 200 x 230. A hexagon with its bonds: the ring of a glucose molecule. */
export const sugar: Draw = (g) => {
  const ring = (r: number) => {
    g.beginPath();
    for (let i = 0; i < 6; i++) g.lineTo(100 + Math.sin((i * Math.PI) / 3) * r, 115 - Math.cos((i * Math.PI) / 3) * r);
    g.closePath();
  };
  ring(92);
  g.fillStyle = down(g, 20, 210, "#fff3b0", "#f7b733", "#b9620f");
  g.fill();
  ring(56);
  g.fillStyle = "#fffbe0";
  g.fill();
  ring(38);
  g.fillStyle = down(g, 70, 160, "#ffd76a", "#e58a1c");
  g.fill();
  for (let i = 0; i < 6; i++)
    oval(g, 100 + Math.sin((i * Math.PI) / 3) * 78, 115 - Math.cos((i * Math.PI) / 3) * 78, 13, 13, i === 1 ? "#d94f1e" : "#fffdf0");
};

/** 104 x 148. Two guard cells, like a pair of lips, around an opening. */
const stoma: Draw = (g) => {
  g.fillStyle = "#04140f";
  g.beginPath();
  g.ellipse(52, 74, 22, 56, 0, 0, 7);
  g.fill();
  for (const d of [-1, 1]) {
    const X = (x: number) => 52 + d * x;
    g.fillStyle = down(g, 4, 144, "#d3ea8c", "#7cc05a", "#2f8a4c");
    g.beginPath();
    g.moveTo(X(0), 6);
    g.bezierCurveTo(X(44), 4, X(50), 144, X(0), 142);
    g.bezierCurveTo(X(4), 128, X(16), 112, X(16), 74);
    g.bezierCurveTo(X(16), 36, X(4), 20, X(0), 6);
    g.fill();
    for (const y of [48, 74, 100]) oval(g, X(26), y, 4, 6, "#1c6a45");
  }
};

/** 60 x 86. A drop of water. */
const drop: Draw = (g) => {
  fill(g, down(g, 4, 84, "#d8f6ff", "#58bfe8", "#1f7fc0"), "M30 2 C40 26 58 38 58 56 C58 74 46 84 30 84 C14 84 2 74 2 56 C2 38 20 26 30 2Z");
  limb(g, [[12, 56], [15, 70], [27, 75]], 5, "#eefcff");
};

/** 170 x 210, facing left. A child who takes a deep breath. */
const child: Draw = (g) => {
  fill(g, down(g, 130, 210, "#ffd25a", "#d9772a"), "M26 210 C28 164 52 140 86 138 C126 138 150 164 156 210Z");
  limb(g, [[92, 108], [94, 142]], 32, "#a9653a");
  oval(g, 86, 70, 49, 51, down(g, 20, 120, "#dc9a64", "#b87244"));
  fill(g, "#d08c58", "M42 58 C39 68 33 75 28 81 C30 88 38 89 48 88Z");
  fill(g, "#1d1418", "M46 36 C54 2 134 0 140 58 C144 92 132 112 114 116 C120 92 112 70 98 56 C78 58 58 52 46 36Z");
  oval(g, 103, 80, 9, 12, "#c07c4c");
  limb(g, [[47, 66], [56, 73], [66, 66]], 4.6, "#1d1418");
  limb(g, [[45, 50], [55, 45], [66, 49]], 4, "#1d1418");
  oval(g, 54, 101, 5, 5.6, "#7a2630");
};

/** Places formulas so that no two ever touch, however they drift. */
function scatter(s: Sheet, n: number, apart: number, at: () => [number, number]) {
  const kept: [number, number][] = [];
  for (let tries = 0; kept.length < n && tries < n * 60; tries++) {
    const [x, y] = at();
    if (kept.every(([u, v]) => Math.abs(u - x) > apart || Math.abs(v - y) > apart * 0.62)) kept.push([x, y]);
  }
  return kept;
}

export const leafScene: Scene = {
  paint() {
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

    // 0: roots drink, and the water climbs. Each stretch of the way fills at its own word.
    s.name(0, "thin", { from: [0, -60] });
    s.name(0, "drink", { from: [0, 30] });
    const stream = ramp("#c8f1fb", "#4db4e0", "#1f7fc0");
    for (let i = 0; i < 9; i++) {
      const x = 1010 + (i - 4) * 50 + s.soft() * 20;
      const at = curve([x, 1086], [x * 0.5 + 505, 1050], [1010, 992]);
      s.name(0, "thin");
      strand(s, at, { part: 0, c: ramp("#e9d3a0", "#b98a55"), n: 46, size: [10, 15], z: -0.7, width: (t) => 2 + t * 5 });
      s.name(0, "drink");
      strand(s, at, { part: 0, c: stream, n: 18, size: [11, 16], z: -0.6, width: () => 4, flow: 44, speed: 0.6, glow: 0.2 });
    }
    const climb = [["climbs", 0, 0.2, 66], ["stem", 0.2, 0.5, 99], ["into", 0.5, 1, 165]] as const;
    for (const [cue, a, b, n] of climb) {
      const on = (t: number) => a + (b - a) * t;
      s.name(0, cue);
      strand(s, (t) => mid(on(t)), { part: 0, c: stream, n, size: [13, 20], z: -0.9, width: (t) => 11 * (1 - on(t)) + 3, flow: 80, speed: 0.55, glow: 0.15 });
    }
    s.name(0, "leaf");
    for (const { at } of ribs) strand(s, at, { part: 0, c: stream, n: 15, size: [9, 14], z: -0.9, width: () => 2, flow: 40, speed: 0.5, glow: 0.15 });
    for (const t of [0.05, 0.17, 0.29, 0.79]) {
      const [x, y] = mid(t);
      s.name(0, climb.find(([, , to]) => t < to)![0]);
      s.add({ x: x + 46, y: y + 14, z: -0.5, size: 40, glyph: FORMULA.h2o, color: hex("#e2f8ff"), part: 0, flow: [12, -26], speed: 0.3 });
    }

    // 1: openings, and carbon dioxide drawn in. The same openings let oxygen out.
    const holes = ([[0.36, -0.7], [0.52, -0.74], [0.4, 0.74]] as const).map(([t, d]) => on(t, d));
    holes.forEach(([x, y], n) => {
      s.name(1, ["tiny", "openings", "stomata"][n], { live: rock(4, 0, 0, 0, 0.03), then: [{ cue: "Through", over: 1, size: 1.25 }, { cue: "air", over: 2.4, size: 1 }] });
      letterize(s, stoma, { x: x - 52, y: y - 74, w: 104, h: 148, part: 1, z: 0.2, step: 4, size: 9.6, sway: 0.1, outline: "#0a2a1e", fine: true });
      s.name(1, "carbon");
      if (n < 2) for (const [u, v] of scatter(s, 11, 58, () => { const k = s.r(); return [x - 40 - 245 * k, y - 40 * k + s.soft() * 90 * k]; }))
        s.add({ x: u, y: v, z: 0.6, size: s.range(32, 42), glyph: FORMULA.co2, color: ramp("#eceee9", "#b9c2c0")(s.r()), part: 1, flow: [40, 5], speed: 0.24, sway: 0.3 });
    });

    // 2: the sun, its light, and the green that catches it
    const [sx, sy] = [930, 150];
    s.name(2, "captures", { from: [-40, -240], live: rock(5, 0, 0, 0.05, 0.03) });
    disc(s, sx, sy, 70, ramp("#fff9da", "#ffd97a", "#f5a13c"), 2, -3, { size: 14, glow: 0.3 });
    const lit = [[0.84, -0.42], [0.72, -0.3], [0.645, -0.52], [0.54, -0.3]].map(([t, d]) => on(t, d));
    s.name(2, "energy", { from: [-160, -60] });
    for (const [x1, y1] of lit) {
      const a = Math.atan2(y1 - sy, x1 - sx);
      const [x0, y0] = [sx + Math.cos(a) * 92, sy + Math.sin(a) * 92];
      strand(s, (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], { part: 2, c: ramp("#fff3b8", "#ffd45a", "#ffb62e"), n: 74, size: [12, 18], z: 0.05, width: () => 5, flow: 60, speed: 0.5, glow: 0.2, alpha: 0.85 });
    }
    const floats = rock(6, 5, 4, 0.01);
    s.name(2, "green", { from: [40, 60], live: floats });
    s.name(2, "chlorophyll", { from: [40, 60], live: floats, then: [{ cue: "sunlight", live: hop(6, 0.45, 0.01) }], after: floats });
    for (const [x, y] of [...lit, ...[[0.86, 0.4], [0.78, 0.3], [0.64, 0.3], [0.55, 0.66], [0.25, 0.4]].map(([t, d]) => on(t, d))]) {
      s.name(2, lit.some(([u, v]) => u === x && v === y) ? "chlorophyll" : "green");
      letterize(s, (g) => {
        g.fillStyle = "#2f9a45";
        g.beginPath();
        g.ellipse(46, 28, 42, 24, 0, 0, 7);
        g.fill();
        g.fillStyle = "#a4dc58";
        for (let j = 0; j < 4; j++) g.fillRect(17 + j * 16, 14 + (j % 3 ? 0 : 4), 9, j % 3 ? 28 : 20);
      }, { x: x - 46, y: y - 28, w: 92, h: 56, part: 2, z: 0.1, step: 3.8, size: 9, sway: 0.4, outline: "#0b3a26", fine: true });
    }

    // 3: sugar
    const [cx, cy] = mid(0.46);
    s.name(3, "sugar", { live: rock(7, 0, 4, 0.12, 0.02) });
    letterize(s, sugar, { x: cx - 100, y: cy - 115, w: 200, h: 230, part: 3, z: 1.4, step: 4.2, size: 11, sway: 0.15, glow: 0.1, outline: "#5a2a08", fine: true });
    for (const [t, d] of [[0.29, -0.42], [0.69, 0.68]] as const) {
      const [x, y] = on(t, d);
      s.name(3, "The sugar", { from: [cx - x, cy - y], live: rock(5, 3, 4, 0.2) });
      letterize(s, (g) => (g.scale(0.46, 0.46), sugar(g)), { x: x - 46, y: y - 53, w: 92, h: 106, part: 3, z: 1.2, step: 3.4, size: 8, sway: 0.4, outline: "#5a2a08", fine: true });
    }

    // 4: oxygen drifts out, first what is near the opening, then the rest
    const [ox, oy] = holes[2];
    s.name(4, "out", { from: [-120, 0] });
    s.name(4, "into the air", { from: [-330, 60] });
    for (const [x, y] of scatter(s, 22, 66, () => { const k = Math.sqrt(s.r()); return [ox + 60 + 400 * k, oy + 10 - 70 * k + s.soft() * 230 * k]; }))
      if (x < 1880) {
        s.name(4, x < 1600 ? "out" : "into the air");
        s.add({ x, y, z: 1 + s.r() * 0.5, size: s.range(34, 50), glyph: FORMULA.o2, color: ramp("#ffffff", "#b8fff0", "#7fe6e0")(s.r()), part: 4, flow: [54, -12], speed: 0.2, sway: 0.5, glow: 0.2 });
      }

    // What is only there in the telling: the same drop, the same gases and the same light, seen on their way.
    /** How far it is from one place to another. */
    const way = ([x, y]: P, [u, v]: P): P => [u - x, v - y];
    /** A few molecules around a place, that can be drawn together into one point. */
    const some = (part: number, glyph: number, color: RGB, [x, y]: P, spots: P[], size = 40, z = 0.25) => {
      for (const [u, v] of spots) s.add({ x: x + u, y: y + v, z, size, glyph, color, part, sway: 0.4, glow: 0.2 });
    };
    const six: P[] = [[-62, -34], [6, -52], [66, -20], [-54, 30], [12, 12], [62, 40]];
    const [blue, grey, pale] = [hex("#d6f6ff"), hex("#eceee9"), hex("#c8fff4")];
    const [foot, heart] = [mid(0.02), [cx, cy] as P];

    s.name(0, "ground", { passing: true, from: [0, 40], live: rock(5, 4, 2), then: [{ cue: "drink", over: 2.2, to: [0, -34], size: 0.4 }, { cue: "The water", over: 1.4, to: [0, -56], size: 0.1, gone: 1 }] });
    some(0, FORMULA.h2o, blue, [1010, 1050], [[-190, 14], [-112, -10], [-48, 22], [40, 20], [118, -8], [186, 16]], 40, -0.4);
    s.name(0, "The water", {
      passing: true,
      live: rock(2, 3, 2, 0.05),
      then: [{ cue: "climbs", over: 1, to: way(foot, mid(0.13)) }, { cue: "the stem", over: 1.1, to: way(foot, mid(0.3)) }, { cue: "into", over: 1.2, to: way(foot, mid(0.5)) }, { cue: "leaf", over: 3, to: way(foot, mid(0.74)), gone: 1 }],
    });
    letterize(s, (g) => (g.scale(1.3, 1.3), drop(g)), { x: foot[0] - 39, y: foot[1] - 56, w: 78, h: 112, part: 0, z: -0.45, step: 3.8, size: 9.4, sway: 0.1, outline: "#0b3550" });
    some(0, FORMULA.h2o, hex("#ffffff"), [foot[0], foot[1] + 14], [[0, 0]], 38, -0.4);

    const cloud = [[900, 400], [856, 610]] as P[];
    s.name(1, "Through", { passing: true, from: [-50, -90], live: rock(3, 5, 4), then: [{ cue: "takes", over: 1.5, to: way(cloud[0], holes[0]), size: 0.14 }, { cue: "dioxide", over: 0.8, gone: 1 }] });
    some(1, FORMULA.co2, grey, cloud[0], six);
    s.name(1, "the leaf takes", { passing: true, from: [-50, 60], live: rock(3, 5, 4), then: [{ cue: "dioxide", over: 1.5, to: way(cloud[1], holes[1]), size: 0.14 }, { cue: "the air", over: 2, gone: 1 }] });
    some(1, FORMULA.co2, grey, cloud[1], six);

    for (const at of lit) {
      s.name(2, "captures the", { passing: true, live: rock(0.8, 0, 0, 0, 0.2), then: [{ cue: "energy", over: 1.3, to: way([sx, sy], at) }, { cue: "sunlight", over: 2.4, size: 1.3, gone: 1 }] });
      for (let i = 0; i < 40; i++) s.add({ x: sx + s.soft() * 24, y: sy + s.soft() * 24, z: 0.15, size: s.range(10, 18), rot: s.r() * 6, color: ramp("#ffe67a", "#ffb62e", "#f58a1c")(s.r()), part: 2, glow: 0.4, sway: 0.3 });
    }

    // Six and six become one: this is how the leaf cooks.
    s.name(3, "energy", { passing: true, from: [-60, -220], live: (t) => [0, 0, t * 1.4], then: [{ cue: "sugar", over: 1.6, size: 0.4, gone: 1 }] });
    for (let i = 0; i < 150; i++) {
      const [a, r] = [s.r() * 7, 122 + s.soft() * 22];
      s.add({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, z: 0.5, size: s.range(9, 18), rot: a, color: ramp("#ffffff", "#ffe67a", "#ffb62e")(s.r()), part: 3, glow: 0.7, sway: 0.4 });
    }
    const gather = (from: P) => [{ cue: "into", over: 1.1, to: way(from, heart), size: 0.12 }, { cue: "The sugar", over: 0.6, gone: 1 as const }];
    const [below, beside] = [[1130, 760], [1030, 520]] as P[];
    s.name(3, "water", { passing: true, from: [-90, 200], live: rock(3, 4, 3), then: gather(below) });
    some(3, FORMULA.h2o, blue, below, six);
    s.name(3, "carbon", { passing: true, from: [-180, -20], live: rock(3, 4, 3), then: gather(beside) });
    some(3, FORMULA.co2, grey, beside, six);
    // Food for the whole plant goes down the stem.
    s.name(3, "is", { passing: true, live: rock(2, 2, 2, 0.1), then: [{ cue: "the plant's", over: 1.6, to: way(heart, mid(0.2)) }, { cue: "food", over: 3, to: way(heart, mid(0)), gone: 1 }] });
    letterize(s, (g) => (g.scale(0.4, 0.4), sugar(g)), { x: cx - 40, y: cy - 46, w: 80, h: 92, part: 3, z: 0.5, step: 3.4, size: 8, sway: 0.1, outline: "#5a2a08", fine: true });

    s.name(4, "Something", { passing: true, live: rock(3, 5, 4), then: [{ cue: "oxygen", over: 0.9, size: 1.35 }, { cue: "lets", over: 1.2, to: way(heart, holes[2]), size: 0.14 }, { cue: "the air", over: 0.6, gone: 1 }] });
    some(4, FORMULA.o2, pale, heart, [[-150, -70], [0, -160], [150, -70], [150, 75], [0, 160], [-150, 75]], 46);
    s.name(4, "and we", { passing: true, from: [160, 0], live: breathe, then: [{ cue: "breathe", live: rock(3, 0, 3, 0.02, 0.05) }] });
    letterize(s, child, { x: 1700, y: 820, w: 170, h: 210, part: 4, z: 1.2, step: 4.4, size: 10.4, sway: 0.06, outline: "#12241e", fine: true });
    s.name(4, "breathe", { passing: true, from: [-60, -40], live: rock(3, 5, 4), then: [{ cue: "in", over: 2.6, to: [170, 40], size: 0.14, gone: 1 }] });
    some(4, FORMULA.o2, pale, [1555, 870], six.slice(1, 5), 46);
    return s;
  },
  emblem(s, part) {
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
      s.add({ x, y, z: -0.8, size: s.range(12, 21), rot: -1 + Math.sign(d) * 0.75 + s.soft() * 0.2, color: bone(0.3 + (row % 2) * 0.12 + t * 0.26 - d * 0.2 + s.soft() * 0.08), part, sway: 0.4 });
    }
    strand(s, curve([742, 866], [766, 850], mid(0)), { part, c: gold, n: 26, size: [13, 19], z: -0.4, width: () => 5 });
    strand(s, mid, { part, c: gold, n: 230, size: [14, 22], z: -0.4, width: (t) => 9 * (1 - t) + 2 });
    for (const d of [-1, 1]) strand(s, (t) => on(t, d), { part, c: bone, n: 150, size: [10, 14], z: -0.5, width: () => 2 });
    for (let i = 1; i < 8; i++)
      for (const d of [-1, 1]) strand(s, curve(mid(i / 8.6), on(i / 8.6 + 0.06, d * 0.5), on(Math.min(0.96, i / 8.6 + 0.17), d * 0.92)), { part, c: gold, n: 40, size: [10, 15], z: -0.4, width: () => 2 });
    dust(s, part, 110, 420);
  },
};
