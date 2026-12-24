import { hex, letterize, ramp, SCENERY, Sheet, type Draw } from "../paint";
import { bark, bone, canopy, curve, disc, down, gold, limb, MOODS, oval, skyLetters, strand, tree, water, type P, type Scene } from "./tools";

/** 540 x 200, facing left, jaws open, tail out of the water. */
export const CROC: P = [540, 200];
export const crocodile =
  (top = "#c9d267", mid = "#5d9150", low = "#1c4f4a"): Draw =>
  (g) => {
    limb(g, [[232, 150], [210, 176], [184, 184]], 22, low);
    limb(g, [[368, 146], [392, 172], [420, 180]], 22, low);
    // Lower jaw and the mouth behind it
    g.fillStyle = "#7d1a2c";
    g.fill(new Path2D("M176 88 L22 96 L30 132 L176 142Z"));
    g.fillStyle = down(g, 112, 160, mid, low);
    g.fill(new Path2D("M188 122 C130 130 70 126 26 122 C12 122 10 138 26 143 C80 154 140 160 196 158Z"));
    // Ridges stand clear of the back
    for (let i = 0; i < 15; i++) {
      const x = 214 + i * 18;
      const y = 74 + Math.max(0, i - 5) * 2.6;
      const h = 27 - Math.abs(i - 5) * 1.1;
      g.beginPath();
      g.moveTo(x - 12, y + 12);
      g.lineTo(x + 4, y - h);
      g.lineTo(x + 14, y + 12);
      g.fillStyle = i % 2 ? mid : top;
      g.fill();
    }
    const body = new Path2D(
      "M534 22 C528 74 500 108 452 98 C404 84 340 66 262 70 C246 66 232 58 222 50 C204 30 170 32 160 56 C120 70 70 78 28 78 C8 74 -2 92 14 104 C70 110 128 108 178 104 C184 140 214 166 262 168 C340 172 420 164 470 140 C516 116 538 70 534 22Z",
    );
    g.fillStyle = down(g, 40, 168, top, mid, low);
    g.fill(body);
    g.save();
    g.clip(body);
    oval(g, 300, 172, 150, 22, "#f1e2a4");
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) oval(g, 222 + i * 22 + (r % 2) * 11, 92 + r * 20, 7, 5, (i + r) % 3 ? low : top);
    g.restore();
    g.fillStyle = "#fffbe8";
    for (let i = 0; i < 8; i++) {
      const x = 30 + i * 17;
      g.fill(new Path2D(`M${x} 100 L${x + 6} 116 L${x + 12} 101Z`));
      g.fill(new Path2D(`M${x + 5} 127 L${x + 11} 112 L${x + 17} 128Z`));
    }
    oval(g, 24, 80, 11, 8, mid);
    oval(g, 22, 79, 4, 3, "#10231f");
    oval(g, 190, 52, 23, 21, top);
    oval(g, 187, 52, 15, 15, "#ffe873");
    oval(g, 184, 52, 5.5, 13, "#12080c");
    oval(g, 180, 46, 3, 3, "#ffffff");
  };

type Pose = "throw" | "ride" | "leap";
/** 230 x 250, facing right. */
export const MONKEY: P = [230, 250];
export const monkey =
  (pose: Pose): Draw =>
  (g) => {
    const fur = "#c27a3e";
    const dark = "#7c3d26";
    const light = "#f0b36a";
    const skin = "#ffe0b4";
    if (pose === "leap") {
      g.translate(122, 118);
      g.rotate(-0.42);
      g.translate(-105, -130);
    }
    if (pose === "leap") limb(g, [[62, 172], [10, 170], [-6, 240], [34, 236]], 11, dark);
    else limb(g, [[62, 196], [0, 206], [2, 92], [40, 104]], 11, dark);
    if (pose === "leap") {
      limb(g, [[84, 186], [44, 208], [18, 200]], 21, dark);
      limb(g, [[104, 190], [76, 226], [44, 236]], 22, fur);
      limb(g, [[104, 122], [154, 96], [176, 44]], 17, dark);
    } else {
      limb(g, [[74, 206], [122, 186], [136, 226]], 24, dark);
      limb(g, [[136, 228], [156, 230]], 14, skin);
      limb(g, pose === "throw" ? [[96, 126], [118, 170], [142, 176]] : [[96, 126], [142, 142], [160, 184]], 16, dark);
    }
    oval(g, 90, 160, 41, 55, down(g, 105, 215, light, fur, dark), 0.12);
    oval(g, 104, 166, 24, 38, skin, 0.1);
    oval(g, 72, 72, 14, 15, dark);
    oval(g, 72, 72, 8, 9, skin);
    oval(g, 144, 72, 13, 15, dark);
    oval(g, 109, 72, 41, 39, down(g, 32, 112, light, fur, dark));
    oval(g, 101, 70, 17, 18, skin);
    oval(g, 128, 70, 16, 18, skin);
    oval(g, 117, 90, 24, 17, skin);
    for (const x of [101, 130]) {
      oval(g, x, 68, 11, 12, "#ffffff");
      oval(g, x + 2, 69, 7, 8.5, "#1a0c12");
      oval(g, x + 4, 65, 2.8, 2.8, "#ffffff");
    }
    oval(g, 118, 84, 5, 3.4, dark);
    limb(g, [[103, 94], [118, 106], [134, 93]], 4.4, "#8f2f2c");
    if (pose === "throw") {
      limb(g, [[106, 126], [160, 142], [188, 104]], 17, fur);
      oval(g, 190, 98, 11, 11, skin);
    } else if (pose === "leap") {
      limb(g, [[112, 126], [170, 120], [206, 72]], 18, fur);
      oval(g, 208, 66, 11, 11, skin);
      oval(g, 177, 40, 10, 10, skin);
    } else {
      limb(g, [[106, 126], [166, 128], [184, 82]], 17, fur);
      oval(g, 185, 76, 11, 11, skin);
    }
  };

/** 140 x 130. */
export const heart =
  (a = "#ffcf5c", b = "#e0402f", c = "#7d1230"): Draw =>
  (g) => {
    const p = new Path2D("M70 124 C22 90 4 62 8 36 C13 6 52 0 70 32 C88 0 127 6 132 36 C136 62 118 90 70 124Z");
    g.fillStyle = down(g, 6, 124, a, b, c);
    g.fill(p);
    oval(g, 40, 34, 11, 15, "#fff2c2", 0.5);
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

export const monkeyScene: Scene = {
  paint() {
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
  },
  emblem(s, part) {
    const t = tree(s, 960, 730, 215, 66, 180, 390, 220);
    for (let i = 0; i < 2100; i++) {
      const u = s.soft();
      const y = 726 + s.r() * (1 - Math.abs(u)) * 92;
      s.add({ x: 960 + u * 300, y, z: -0.4, size: s.range(13, 22), rot: s.soft() * 0.5, color: ramp("#f6ecd0", "#b79a5b", "#4a4468", "#1c2450")((y - 726) / 92 + s.soft() * 0.12), part });
    }
    canopy(s, t.tips, ramp("#1b2a60", "#33468c"), 6, 70, [20, 30], part, -1.4, 0.9);
    bark(s, t.bark, ramp("#574a55", "#c9b78e", "#f6eed8", "#ffffff"), part, -0.9);
    canopy(s, t.tips, bone, 13, 56, [12, 21], part, -0.8);
    for (let i = 0; i < 520; i++) {
      const q = t.pickTip();
      s.add({ x: q.x + s.soft() * 50, y: q.y + s.soft() * 42 - 6, z: 0.3, size: s.range(12, 22), rot: s.r() * 6, color: gold(s.r()), part, sway: 1 });
    }
    for (let i = 0; i < 20; i++) {
      const q = t.pickTip();
      fruit(s, q.x, q.y + 22, part, 0.4, 4);
    }
  },
};
