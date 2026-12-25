import { hex, letterize, ramp, SCENERY, Sheet, type Draw, type Live, type Ramp } from "../paint";
import { burrow, nursery as playroom } from "./rooms/neverland";
import { room } from "./rooms/tools";
import { breathe, canopy, curve, disc, down, dust, fill, gold, hop, limb, oval, put, rock, strand, tremble, water, type G, type P, type Scene } from "./tools";

const SKIN = "#f2b48a";
const NIGHT = "#0b1030";

type Hair = "wild" | "plait" | "crop" | "curls";
type Mouth = "grin" | "smile" | "gasp";
/** A child's head around 0, 0, about 80 across, half turned to the right. */
const head =
  (style: Hair, mouth: Mouth, [lx, ly]: P = [1.5, 0]): Draw =>
  (g) => {
    const [dark, mid, gleam] = { wild: ["#3a1c18", "#7a3b1e", "#d98a3a"], plait: ["#2a1420", "#5a2a24", "#b0643a"], crop: ["#1c1426", "#3d2a3c", "#7d6272"], curls: ["#6e3a1c", "#b5702c", "#f3c065"] }[style];
    if (style === "wild") fill(g, dark, "M-30 26 C-48 14 -50 -12 -44 -24 L-54 -34 L-38 -36 L-42 -54 L-24 -46 L-18 -64 L-4 -48 L10 -64 L18 -46 L38 -52 L34 -36 L48 -30 L38 -16 L38 10 L-20 30Z");
    if (style === "plait") fill(g, dark, "M-34 30 C-50 6 -46 -46 2 -48 C40 -48 44 -14 38 10 L20 30Z");
    if (style === "crop") fill(g, dark, "M-36 14 C-46 -30 -26 -50 6 -48 C38 -46 44 -16 36 4Z");
    if (style === "curls") for (const [x, y, r] of [[-34, 8, 15], [-38, -14, 16], [-26, -34, 17], [-4, -44, 18], [20, -40, 17], [36, -22, 14], [38, -2, 11]]) oval(g, x, y, r, r, dark);
    oval(g, -33, 7, 8, 10, "#d98f6c");
    const face = g.createRadialGradient(4, -10, 6, 0, 0, 48);
    face.addColorStop(0, "#ffd9b4");
    face.addColorStop(0.6, SKIN);
    face.addColorStop(1, "#c9775c");
    fill(g, face, "M-32 -4 C-32 -40 34 -42 36 -4 C38 18 26 37 7 38 C-15 38 -31 20 -32 -4Z");
    for (const x of [-15, 28]) oval(g, x, 17, 8, 5.5, "#ee8064");
    for (const [x, w] of [[-7, 9.5], [21, 8.5]]) {
      oval(g, x, 2, w, 11, "#fffaf0");
      oval(g, x + lx * 1.6, 3 + ly, w * 0.68, 8.6, "#1b1233");
      oval(g, x + lx * 1.6 - 2, ly - 1, 2.7, 3, "#ffffff");
      limb(g, [[x - w - 1, 0], [x, mouth === "gasp" ? -15 : -13], [x + w + 1, 0]], 3.4, "#2a1420");
      limb(g, [[x - 8, mouth === "gasp" ? -19 : -16], [x, mouth === "gasp" ? -25 : -21], [x + 8, mouth === "gasp" ? -20 : -17]], 3.6, dark);
    }
    limb(g, [[8, 9], [13, 14], [8, 16]], 3, "#cf7d5e");
    if (mouth === "gasp") oval(g, 9, 26, 6, 7, "#7a1c2a");
    else if (mouth === "smile") limb(g, [[-3, 22], [8, 30], [19, 21]], 4.4, "#a83040");
    else {
      fill(g, "#7a1c2a", "M-9 19 C0 23 16 23 24 18 C24 38 -4 40 -9 19Z");
      fill(g, "#fffaf0", "M-7 20 C2 24 14 24 22 19 C20 29 -2 30 -7 20Z");
    }
    // Hair over the brow
    if (style === "wild") {
      fill(g, mid, "M-34 12 C-42 -4 -42 -22 -32 -32 L-30 -48 L-16 -40 L-8 -54 L4 -42 L18 -52 L22 -38 L38 -40 L34 -24 L40 -8 C32 -14 28 -20 24 -27 C20 -16 12 -14 6 -26 C0 -14 -8 -12 -14 -24 C-18 -14 -24 -8 -27 0Z");
      for (const p of [[-26, -30, -16, -42], [-6, -34, -4, -46], [10, -36, 16, -46], [-34, -8, -34, -22]]) limb(g, [[p[0], p[1]], [p[2], p[3]]], 4, gleam);
      put(g, -30, -40, 0.5, -0.9, leaf("#e9a83c", "#ffe9a6"));
    } else if (style === "plait") {
      fill(g, mid, "M-35 14 C-44 -22 -26 -46 4 -45 C36 -44 42 -16 37 6 C36 -14 26 -26 12 -31 C-2 -22 -24 -18 -28 -2Z");
      limb(g, [[-30, -16], [-20, -32], [4, -38]], 4, gleam);
      limb(g, [[18, -36], [30, -28], [34, -14]], 3.4, gleam);
    } else if (style === "crop") {
      fill(g, mid, "M-35 8 C-44 -26 -22 -46 8 -45 C34 -44 42 -18 36 -2 C32 -14 24 -22 18 -30 C6 -18 -14 -16 -24 -22 C-28 -14 -29 -4 -29 4Z");
      limb(g, [[-26, -28], [-8, -40], [12, -38]], 4, gleam);
    } else for (const [x, y, r] of [[-30, -12, 12], [-22, -28, 13], [-4, -36, 13], [14, -34, 13], [28, -24, 11]]) {
      oval(g, x, y, r, r, mid);
      oval(g, x - 3, y - 4, r * 0.45, r * 0.4, gleam);
    }
  };

/** The outline of Peter's head and hair, for wherever only his shape is seen. */
const MOP = "M-30 26 C-48 14 -50 -12 -44 -24 L-54 -34 L-38 -36 L-42 -54 L-24 -46 L-18 -64 L-4 -48 L10 -64 L18 -46 L38 -52 L34 -36 L48 -30 L38 -16 C40 20 20 38 4 38 C-14 38 -24 34 -30 26Z";
/** One skeleton leaf around 0, 0, 60 long, its tip to the right. */
const leaf =
  (blade: string, vein: string): Draw =>
  (g) => {
    fill(g, "#4a1f1a", "M-33 0 C-24 -22 4 -24 37 0 C4 24 -24 22 -33 0Z");
    fill(g, blade, "M-30 0 C-22 -18 4 -20 32 0 C4 20 -22 18 -30 0Z");
    limb(g, [[-28, 0], [26, 0]], 2.8, vein);
    for (const x of [-14, 2]) for (const d of [-1, 1]) limb(g, [[x, 0], [x + 9, d * 9]], 2.2, vein);
  };
const LEAVES = ["#a04a1c", "#c47e26", "#83351f", "#d39a38"];
/** Peter's only coat: leaves laid over each other from the neck down, each at x, y, turned by a. */
const coat = (g: G, at: [x: number, y: number, a: number, k: number][]) => at.forEach(([x, y, a, k], i) => put(g, x, y, k, a, leaf(LEAVES[i % 4], i % 2 ? "#ffe3a0" : "#e8a552")));

const foot = (g: G, x: number, y: number, a: number, k = 1) => oval(g, x, y, 13 * k, 7 * k, SKIN, a);

/** 250 x 210, flying to the right. Peter Pan, dressed in skeleton leaves. */
const PETER: P = [250, 210];
export const peter: Draw = (g) => {
  // The far leg and arm
  limb(g, [[92, 134], [58, 118], [30, 134]], 17, "#c98262");
  foot(g, 20, 138, 0.5, 0.9);
  limb(g, [[150, 104], [196, 122], [222, 98]], 14, "#d18a68");
  oval(g, 226, 92, 9, 9, "#d18a68");
  limb(g, [[98, 144], [66, 176], [32, 172]], 19, SKIN);
  foot(g, 20, 170, -0.25);
  fill(g, "#7a3b1e", "M128 92 C100 100 74 126 62 152 C84 170 112 166 134 150 C152 138 166 122 168 104Z");
  coat(g, [[74, 142, 2.6, 0.95], [88, 156, 2.2, 0.9], [106, 160, 1.7, 0.85], [84, 128, 2.9, 0.9], [100, 140, 2.5, 1], [120, 146, 2, 0.95], [104, 118, 2.8, 0.95], [124, 126, 2.4, 1], [142, 130, 1.9, 0.9], [130, 106, 2.7, 0.95], [150, 114, 2.2, 0.95]]);
  // The near arm, flung back to call the others on
  limb(g, [[126, 108], [92, 92], [72, 56]], 15, SKIN);
  oval(g, 70, 47, 10, 11, SKIN, -0.4);
  for (const [x, y] of [[60, 36], [68, 32], [77, 34]]) limb(g, [[70, 46], [x, y]], 5, SKIN);
  put(g, 164, 64, 1, 0.16, head("wild", "grin", [-1, 0]));
};

/** A blade in a hand at x, y, its point at u, v. */
const blade = (g: G, x: number, y: number, u: number, v: number) => {
  limb(g, [[x, y], [(x + u) / 2 + 6, (y + v) / 2 + 8], [u, v]], 10, "#8f9cb8");
  limb(g, [[x, y], [(x + u) / 2 + 5, (y + v) / 2 + 6], [u, v]], 4, "#ffffff");
  limb(g, [[x + 1, y - 16], [x + 17, y + 4]], 7, "#ffd45a");
};
/** 340 x 210. Peter, with a sword in his hand. */
const FENCER: P = [340, 210];
const fencer: Draw = (g) => {
  blade(g, 232, 88, 330, 52);
  peter(g);
};

/** A nightgown that the wind has filled. */
const cloth = (g: G, path: string, folds: [P, P, P][], light: string, mid: string, dark: string, y0: number, y1: number) => {
  fill(g, down(g, y0, y1, light, mid, dark), path);
  for (const f of folds) limb(g, f, 4, dark);
};

/** 290 x 230, flying to the right. */
const WENDY: P = [290, 230];
const wendy: Draw = (g) => {
  limb(g, [[62, 168], [28, 180]], 13, SKIN);
  foot(g, 18, 184, 0.1, 0.9);
  limb(g, [[70, 188], [40, 204]], 14, SKIN);
  foot(g, 30, 210, -0.3);
  limb(g, [[196, 112], [240, 118], [268, 92]], 13, "#d18a68");
  oval(g, 272, 86, 9, 9, "#d18a68");
  cloth(g, "M170 88 C130 92 84 100 40 130 C52 138 44 150 34 158 C54 162 52 180 46 194 C70 190 76 206 92 212 C128 194 188 158 206 118 C206 100 192 88 170 88Z", [[[166, 104], [110, 122], [60, 148]], [[182, 116], [130, 148], [66, 176]], [[190, 126], [150, 168], [98, 196]]], "#fffaf0", "#dfe3f3", "#8b98c9", 90, 214);
  limb(g, [[150, 100], [168, 122], [204, 122]], 6, "#f2a93c");
  limb(g, [[184, 116], [178, 158], [146, 178]], 15, "#eef0fa");
  oval(g, 140, 182, 10, 9, SKIN);
  // The plait streams out behind her
  for (let i = 0; i < 7; i++) oval(g, 142 - i * 15, 62 - Math.sin(i * 0.8) * 10 + i * 2, 12 - i * 0.8, 9.5 - i * 0.7, i % 2 ? "#5a2a24" : "#8a4a30", -0.3);
  fill(g, "#f06a5a", "M44 62 L22 50 L30 68 L18 80 L42 76Z");
  put(g, 186, 60, 1, 0.1, head("plait", "smile", [2, -1]));
};

/** 250 x 190, flying to the right. */
const JOHN: P = [250, 190];
const john: Draw = (g) => {
  limb(g, [[82, 124], [48, 108], [22, 118]], 14, "#d18a68");
  foot(g, 13, 121, 0.3, 0.9);
  limb(g, [[82, 142], [48, 152], [22, 146]], 15, SKIN);
  foot(g, 12, 143, -0.2);
  limb(g, [[152, 104], [198, 118], [228, 104]], 13, "#d18a68");
  oval(g, 234, 100, 9, 8, "#d18a68");
  const shirt = "M148 84 C114 88 80 100 56 112 C64 124 56 136 48 146 C64 150 66 160 70 168 C106 170 154 154 172 122 C176 100 166 86 148 84Z";
  fill(g, down(g, 84, 170, "#f3ead2", "#c9cfe6", "#7f8cc0"), shirt);
  g.save();
  g.clip(new Path2D(shirt));
  for (let i = 0; i < 8; i++) limb(g, [[60 + i * 17, 78], [52 + i * 17, 126], [66 + i * 17, 176]], 5, "#4a68b0");
  g.restore();
  limb(g, [[148, 118], [176, 146], [212, 142]], 14, "#e6e2da");
  oval(g, 220, 140, 10, 8, SKIN);
  put(g, 152, 58, 0.96, 0.12, head("crop", "gasp", [1.5, 1]));
};

/** 200 x 170, flying to the right. The smallest of them. */
const MICHAEL: P = [200, 170];
const michael: Draw = (g) => {
  limb(g, [[66, 128], [38, 118], [16, 128]], 13, "#d18a68");
  limb(g, [[72, 142], [44, 152], [20, 146]], 14, SKIN);
  foot(g, 13, 128, 0.4, 0.8);
  foot(g, 14, 145, -0.2, 0.85);
  limb(g, [[124, 106], [160, 116], [182, 90]], 12, "#d18a68");
  oval(g, 184, 83, 8, 8, "#d18a68");
  cloth(g, "M120 86 C88 92 62 104 42 120 C54 128 50 140 46 150 C62 152 72 158 80 164 C112 160 140 144 146 116 C146 98 138 86 120 86Z", [[[114, 104], [82, 118], [58, 134]], [[128, 116], [104, 138], [76, 152]]], "#fff0b8", "#f4bf5a", "#b86a34", 88, 164);
  limb(g, [[104, 104], [76, 92], [62, 66]], 13, "#ffe29a");
  oval(g, 60, 58, 9, 9, SKIN);
  put(g, 124, 56, 0.98, 0.1, head("curls", "grin", [1, 0]));
};

/** 210 x 260, facing right. Peter sits still for once, with one foot held out. */
const seated: Draw = (g) => {
  limb(g, [[92, 192], [124, 196], [120, 236]], 17, "#c98262");
  foot(g, 126, 246, 0.2);
  limb(g, [[104, 124], [136, 136], [142, 166]], 13, "#d18a68");
  limb(g, [[80, 188], [142, 156], [174, 196]], 19, SKIN);
  foot(g, 184, 200, 0.5, 1.05);
  fill(g, "#7a3b1e", "M68 100 C48 130 40 170 44 204 C70 216 104 212 124 194 C120 160 112 120 104 102Z");
  coat(g, [[56, 196, 1.9, 0.95], [80, 200, 1.5, 0.95], [104, 194, 1.1, 0.9], [58, 170, 1.8, 1], [84, 174, 1.5, 1.05], [106, 168, 1.2, 0.9], [66, 142, 1.8, 1], [92, 144, 1.4, 1], [76, 116, 1.9, 0.95], [96, 116, 1.3, 0.9]]);
  limb(g, [[72, 122], [36, 150], [36, 192]], 14, SKIN);
  oval(g, 38, 200, 11, 8, SKIN);
  put(g, 88, 66, 1, 0.12, head("wild", "grin", [2, 3]));
};

/** 210 x 230, facing right, on her knees with a needle and gold thread. */
const sewing: Draw = (g) => {
  for (let i = 0; i < 8; i++) oval(g, 64 - i * 3 - Math.sin(i * 0.7) * 5, 66 + i * 14, 12 - i * 0.6, 9.5 - i * 0.5, i % 2 ? "#5a2a24" : "#8a4a30", 1.3);
  fill(g, "#f06a5a", "M36 164 L24 190 L38 184 L48 194 L48 166Z");
  limb(g, [[116, 116], [152, 118], [170, 82]], 14, "#c5cbe6");
  oval(g, 172, 76, 9, 9, "#d18a68");
  cloth(g, "M88 94 C64 108 52 150 20 206 C58 226 146 228 184 212 C166 184 136 156 126 112 C120 96 104 90 88 94Z", [[[92, 136], [78, 170], [56, 210]], [[108, 140], [106, 180], [100, 216]], [[124, 156], [136, 188], [152, 212]]], "#fffaf0", "#e3e4f2", "#97a2cf", 94, 222);
  limb(g, [[74, 106], [98, 118], [122, 108]], 6, "#f2a93c");
  limb(g, [[92, 122], [116, 162], [158, 160]], 16, "#f3f1f4");
  oval(g, 168, 158, 10, 8.5, SKIN);
  limb(g, [[174, 70], [200, 96], [196, 160]], 3, "#ffd45a");
  limb(g, [[164, 160], [194, 168]], 4, "#ffffff");
  put(g, 104, 58, 1, 0.2, head("plait", "smile", [2, 3]));
};

/** 170 x 250, facing right. Peter hangs in the air outside a window, seen from behind. */
const OUTSIDE: P = [170, 250];
export const outside: Draw = (g) => {
  limb(g, [[88, 176], [100, 206], [84, 232]], 15, "#c98262");
  foot(g, 80, 240, 1.2, 0.95);
  limb(g, [[68, 178], [52, 212], [58, 228]], 16, SKIN);
  foot(g, 56, 238, 1.4);
  limb(g, [[96, 112], [130, 108], [150, 80]], 14, SKIN);
  oval(g, 153, 72, 9, 10, SKIN);
  fill(g, "#7a3b1e", "M56 100 C44 130 42 160 48 190 C70 198 96 196 112 182 C112 150 108 120 100 100Z");
  coat(g, [[56, 184, 1.8, 0.9], [78, 188, 1.5, 0.95], [100, 180, 1.2, 0.85], [58, 160, 1.8, 0.95], [82, 162, 1.5, 1], [102, 154, 1.2, 0.85], [62, 132, 1.9, 0.95], [88, 134, 1.4, 1], [70, 110, 1.9, 0.9], [92, 110, 1.3, 0.85]]);
  limb(g, [[60, 114], [34, 136], [32, 166]], 14, SKIN);
  put(g, 84, 64, 0.95, 0.06, (h) => {
    oval(h, 6, 0, 33, 38, SKIN);
    oval(h, 32, 17, 7, 5, "#ee8064");
    limb(h, [[34, 0], [37, 5]], 5, "#1b1233");
    fill(h, "#3a1c18", "M-20 34 C-44 24 -52 -8 -44 -24 L-54 -34 L-38 -36 L-42 -54 L-24 -46 L-18 -64 L-4 -48 L10 -64 L18 -46 L36 -52 L32 -36 L44 -28 C26 -22 22 -8 24 6 C18 10 18 20 14 28 L4 24 L-2 36 L-10 26Z");
    fill(h, "#7a3b1e", "M-16 26 C-38 18 -44 -8 -36 -24 L-40 -30 L-28 -34 L-28 -44 L-14 -38 L-8 -50 L4 -40 L12 -50 L18 -36 L30 -38 C18 -24 14 -8 14 4 L8 16 L0 14 L-6 26Z");
    for (const p of [[-28, -10, -26, 8], [-14, -22, -14, 2], [0, -28, 0, -8], [-10, -40, -6, -30]]) limb(h, [[p[0], p[1]], [p[2], p[3]]], 4, "#d98a3a");
  });
};

/** 170 x 226. A shadow hung up by one heel. */
const SHADOW: P = [170, 226];
export const shadow: Draw = (g) => {
  const ink = "#07081c";
  limb(g, [[104, 4], [92, 34], [92, 68]], 15, ink);
  limb(g, [[82, 66], [50, 48], [34, 18]], 15, ink);
  fill(g, ink, "M72 54 C62 84 58 104 62 128 L104 130 C112 104 112 80 106 56Z");
  limb(g, [[66, 118], [38, 132], [26, 176]], 12, ink);
  limb(g, [[102, 120], [134, 128], [146, 166]], 12, ink);
  put(g, 82, 172, 0.86, 3.2, (h) => fill(h, ink, MOP));
};

/** 260 x 350, facing right. Captain Hook, who hears something behind him. */
const HOOK: P = [260, 350];
export const hook: Draw = (g) => {
  // Hair behind the head, then legs
  for (const [x, y, n] of [[84, 60, 96], [98, 50, 112], [150, 52, 104], [164, 62, 84]]) limb(g, [[x, y], [x, y + n]], 15, "#0b0a18");
  limb(g, [[104, 270], [100, 340]], 22, "#d9d3e4");
  limb(g, [[148, 270], [158, 340]], 22, "#a9a4c4");
  // The far hand, held up against what is coming
  limb(g, [[158, 168], [206, 188], [222, 146]], 26, "#3b2258");
  limb(g, [[220, 152], [224, 134]], 24, "#efe6da");
  oval(g, 226, 122, 11, 13, "#e6c8b4");
  for (const [x, y] of [[214, 104], [223, 99], [232, 100], [241, 108]]) limb(g, [[226, 122], [x, y]], 6, "#e6c8b4");
  // A long coat in the fashion of a dead king
  fill(g, down(g, 146, 320, "#6a3f8c", "#43255f", "#21133c"), "M92 146 C70 190 62 250 44 304 C88 326 176 326 214 300 C196 250 184 190 166 146Z");
  fill(g, down(g, 150, 314, "#e9c98a", "#b07f3c", "#6d4526"), "M118 150 L112 312 L148 314 L142 150Z");
  for (const p of [[[84, 200], [74, 250], [66, 306]], [[180, 200], [186, 250], [194, 302]]] as P[][]) limb(g, p, 4, "#1c1034");
  for (const p of [[[116, 152], [112, 230], [108, 314]], [[144, 152], [148, 230], [154, 314]]] as P[][]) limb(g, p, 6, "#f3c64e");
  for (let i = 0; i < 6; i++) oval(g, 104 - i * 1.4, 182 + i * 22, 4.6, 4.6, "#ffe08a");
  limb(g, [[80, 226], [128, 244], [182, 222]], 13, "#d9503f");
  limb(g, [[92, 238], [84, 262], [88, 290]], 11, "#b53a38");
  // The near arm, and the iron at the end of it
  limb(g, [[94, 164], [46, 196], [44, 142]], 29, "#573175");
  limb(g, [[44, 150], [44, 132]], 30, "#f6eee2");
  limb(g, [[34, 122], [54, 122]], 9, "#8a5a2c");
  limb(g, [[44, 118], [44, 92]], 9, "#8f9cb8");
  g.lineWidth = 11;
  g.lineCap = "round";
  g.strokeStyle = "#c9d3e6";
  g.stroke(new Path2D("M44 94 C44 78 66 74 66 54 C66 34 40 28 30 46"));
  g.lineWidth = 3.4;
  g.strokeStyle = "#ffffff";
  g.stroke(new Path2D("M47 88 C52 78 69 72 69 54 C68 40 54 32 42 34"));
  // Lace, face, and curls like black candles
  fill(g, "#fbf4e6", "M96 138 C82 150 84 172 100 174 C108 190 122 184 128 172 C138 188 152 184 156 172 C172 168 172 148 160 138Z");
  for (const x of [104, 120, 138, 154]) limb(g, [[x, 150], [x, 166]], 3, "#b9b3cc");
  const face = g.createRadialGradient(130, 74, 8, 126, 86, 58);
  face.addColorStop(0, "#fbe6d6");
  face.addColorStop(0.6, "#e6c8b4");
  face.addColorStop(1, "#a8808a");
  fill(g, face, "M94 72 C94 34 160 34 160 74 C160 104 146 140 130 142 C112 142 94 104 94 72Z");
  for (const [x, w] of [[114, 10], [143, 9]]) {
    oval(g, x, 82, w, 9.5, "#fffaf0");
    oval(g, x + 3.4, 82, 6.4, 7.6, "#5b93f0");
    oval(g, x + 4, 82, 3, 4.2, "#0b0a18");
    limb(g, [[x - w - 1, 80], [x, 70], [x + w + 1, 80]], 3.4, "#1b1022");
  }
  limb(g, [[101, 66], [112, 58], [124, 68]], 5, "#0b0a18");
  limb(g, [[134, 67], [146, 57], [156, 65]], 5, "#0b0a18");
  limb(g, [[133, 80], [143, 103], [130, 107]], 4.6, "#b17f82");
  limb(g, [[108, 100], [112, 110], [120, 120]], 3, "#c39a98");
  oval(g, 131, 122, 8, 6.5, "#541426");
  limb(g, [[122, 118], [131, 114], [140, 118]], 3.4, "#9c4650");
  fill(g, "#0b0a18", "M86 88 C74 30 102 12 128 14 C160 12 180 34 170 86 C166 66 154 54 130 46 C112 54 98 66 86 88Z");
  for (const [x, y, n] of [[84, 72, 90], [96, 60, 74], [162, 60, 70], [174, 74, 84]]) {
    limb(g, [[x, y], [x, y + n]], 13, "#0f0d20");
    for (let i = 0; i < n - 8; i += 15) limb(g, [[x - 5, y + i + 4], [x + 5, y + i]], 3.6, "#4f5fa8");
  }
  limb(g, [[104, 34], [126, 24], [150, 32]], 4, "#4f5fa8");
};

/** 350 x 350. The Captain, with his cutlass drawn. */
const CORSAIR: P = [350, 350];
const corsair: Draw = (g) => {
  blade(g, 230, 112, 338, 66);
  hook(g);
};

/** A small open hand around 0, 0, its thumb to the right. */
const palm =
  (skin: string, cuff: string): Draw =>
  (g) => {
    limb(g, [[0, 16], [0, 28]], 21, cuff);
    for (let i = 0; i < 4; i++) limb(g, [[-9 + i * 6, 0], [-14 + i * 9, -22 + Math.abs(i - 1.4) * 4]], 7, skin);
    limb(g, [[8, 10], [21, -1]], 7, skin);
    oval(g, 0, 6, 13, 14, skin);
  };

/** 320 x 130. A rowing boat, its bow to the left. */
export const BOAT: P = [320, 130];
export const boat: Draw = (g) => {
  fill(g, down(g, 10, 124, "#a9693a", "#6b3a2a", "#2c1826"), "M6 10 C30 84 66 122 120 124 L246 124 C284 120 304 84 312 26 L286 34 C220 52 110 52 34 24Z");
  for (const [a, b, c] of [[34, 66, 48], [58, 92, 74]]) limb(g, [[18 + a * 0.4, a], [160, b], [302 - a * 0.2, c - 6]], 4, "#2c1826");
  limb(g, [[8, 10], [150, 62], [312, 26]], 9, "#dca05c");
};

/** 640 x 260, facing left. A crocodile that has tasted a hand. */
const BEAST: P = [640, 260];
const beast: Draw = (g) => {
  const [rim, top, mid, low] = ["#dcefc4", "#8db573", "#2f7a6c", "#0f3448"];
  limb(g, [[258, 196], [230, 224], [196, 232]], 28, low);
  limb(g, [[468, 188], [498, 222], [530, 226]], 28, low);
  fill(g, "#7d1a2c", "M196 116 L96 104 C120 126 118 150 100 168 L200 176Z");
  limb(g, [[176, 166], [110, 176], [60, 146]], 15, "#f0697a");
  // Ridges along the back and up the tail
  for (let i = 0; i < 20; i++) {
    const [x, y] = curve([212, 84], [330, 20], [470, 124], [560, 128], [616, 30])(i / 19);
    const h = 30 - Math.abs(i - 6) * 1.2;
    fill(g, i % 2 ? mid : top, `M${x - 15} ${y + 16} L${x + 3} ${y - h} L${x + 16} ${y + 16}Z`);
  }
  const body = new Path2D("M190 82 C230 62 300 46 360 60 C430 76 480 112 530 112 C580 110 602 74 606 22 C642 70 634 134 590 158 C552 182 506 188 462 206 C400 232 268 234 212 190 C186 168 176 108 190 82Z");
  g.fillStyle = down(g, 50, 220, top, mid, low);
  g.fill(body);
  g.save();
  g.clip(body);
  oval(g, 330, 232, 150, 26, "#e9dc9c");
  for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) oval(g, 214 + i * 22 + (r % 2) * 11, 92 + r * 24 + Math.max(0, i - 7) * 2, 7.5, 5.5, (i + r) % 3 ? "#225a5c" : "#6fa07a");
  g.lineWidth = 7;
  g.strokeStyle = rim;
  g.stroke(body);
  g.restore();
  // The clock will shine through here
  const light = g.createRadialGradient(330, 146, 30, 330, 146, 78);
  light.addColorStop(0, "#ffb52e");
  light.addColorStop(1, "#ffb52e00");
  oval(g, 330, 146, 78, 74, light);
  // Jaws
  fill(g, down(g, 130, 206, mid, low), "M206 128 C150 158 84 172 36 164 C16 162 12 184 32 190 C92 206 168 208 222 188Z");
  for (let i = 0; i < 9; i++) fill(g, "#fffbe8", `M${40 + i * 16} ${170 - i * 2.6} L${50 + i * 16} ${144 - i * 2.4} L${58 + i * 16} ${168 - i * 2.8}Z`);
  fill(g, down(g, 26, 140, top, mid, low), "M214 84 C196 46 158 40 142 64 C110 66 72 48 44 28 C24 16 2 30 12 52 C40 90 116 126 204 142Z");
  limb(g, [[38, 28], [90, 60], [142, 66]], 6, rim);
  for (let i = 0; i < 9; i++) fill(g, "#fffbe8", `M${26 + i * 17} ${62 + i * 7.6} L${34 + i * 17} ${92 + i * 6} L${46 + i * 17} ${71 + i * 7}Z`);
  oval(g, 34, 32, 12, 9, mid);
  oval(g, 30, 32, 5, 4, "#0b1a20");
  oval(g, 176, 62, 27, 25, top);
  oval(g, 172, 63, 18, 18, "#ffe873");
  oval(g, 167, 64, 6.5, 15, "#12080c");
  oval(g, 163, 57, 4, 4, "#ffffff");
  limb(g, [[150, 54], [170, 40], [198, 52]], 8, mid);
};

/** The clock inside it, on the same 640 x 260. */
const clock: Draw = (g) => {
  oval(g, 330, 146, 51, 51, "#7a4312");
  oval(g, 330, 146, 47, 47, "#ffc94a");
  oval(g, 330, 146, 38, 38, "#fff6d8");
  for (let i = 0; i < 12; i++) limb(g, [[330 + Math.sin(i * 0.5236) * 33, 146 - Math.cos(i * 0.5236) * 33], [330 + Math.sin(i * 0.5236) * 28, 146 - Math.cos(i * 0.5236) * 28]], i % 3 ? 3 : 6, "#5a2c14");
  limb(g, [[330, 146], [330, 120]], 6, "#2a1220");
  limb(g, [[330, 146], [313, 137]], 7, "#2a1220");
  oval(g, 330, 146, 5, 5, "#d9503f");
};

/** 150 x 210, facing right. Wendy in the middle of a story, with a sock still to be darned. */
const TELLING: P = [150, 210];
export const telling: Draw = (g) => {
  for (let i = 0; i < 7; i++) oval(g, 34 - i * 1.4, 74 + i * 13, 10 - i * 0.6, 9 - i * 0.5, i % 2 ? "#5a2a24" : "#8a4a30", 1.4);
  limb(g, [[82, 112], [118, 118], [130, 78]], 14, "#c5cbe6");
  oval(g, 132, 70, 9, 9, SKIN);
  for (const [x, y] of [[123, 58], [132, 55], [141, 60]]) limb(g, [[132, 70], [x, y]], 4.6, SKIN);
  cloth(g, "M52 92 C32 110 26 146 22 168 C18 190 14 198 12 206 H122 C126 186 132 172 128 160 C110 150 92 140 88 106 C82 92 64 88 52 92Z", [[[52, 130], [44, 170], [34, 204]], [[72, 146], [78, 176], [70, 204]], [[92, 156], [104, 178], [102, 204]]], "#fffaf0", "#f0e0d8", "#b98a92", 92, 206);
  limb(g, [[42, 102], [64, 114], [86, 106]], 5.6, "#f2a93c");
  fill(g, "#f06a5a", "M78 142 L98 138 L104 162 L124 166 C130 178 112 180 92 176Z");
  limb(g, [[52, 118], [58, 156], [86, 154]], 15, "#f7ece4");
  oval(g, 92, 152, 9, 8, SKIN);
  put(g, 66, 56, 0.98, 0.08, head("plait", "grin", [2, 0]));
};

/** 130 x 156, facing right. A lost boy in his bear skin, on a mushroom. */
const CUB: P = [130, 156];
export const cub =
  (dark = "#5a2f22", mid = "#9a5a34", tip = "#d99a56", awe = false): Draw =>
  (g) => {
    g.translate(0, 6);
    fill(g, "#e9d9b8", "M50 116 H82 L88 148 H44Z");
    fill(g, "#d9503f", "M10 124 C16 100 114 100 122 124 C100 134 32 134 10 124Z");
    for (const [x, y] of [[30, 118], [66, 112], [102, 119]]) oval(g, x, y, 6, 4, "#fff0d0");
    for (const [x, y] of [[37, 13], [85, 11]]) {
      oval(g, x, y, 12, 12, mid);
      oval(g, x, y + 1, 6, 6, tip);
    }
    oval(g, 58, 88, 43, 35, down(g, 54, 122, mid, dark));
    for (let i = 0; i < 9; i++) limb(g, [[26 + i * 8, 76 + (i % 3) * 13], [23 + i * 8, 84 + (i % 3) * 13]], 4, tip);
    limb(g, [[76, 110], [98, 108], [106, 118]], 15, dark);
    limb(g, [[58, 78], [84, 96], [100, 84]], 14, mid);
    oval(g, 102, 81, 7, 7, SKIN);
    oval(g, 62, 46, 40, 37, down(g, 10, 84, mid, dark));
    oval(g, 68, 50, 29, 29, SKIN);
    fill(g, dark, "M40 44 C44 22 88 18 96 42 C84 34 78 40 70 32 C62 40 52 34 40 44Z");
    for (const x of [59, 82]) {
      oval(g, x, 50, 7, 8.4, "#fffaf0");
      oval(g, x + 1.6, 50, 5, 6.6, "#1b1233");
      oval(g, x + 0.4, 47, 2.2, 2.4, "#ffffff");
    }
    for (const x of [51, 88]) oval(g, x, 62, 6, 4, "#ee8064");
    if (awe) oval(g, 71, 67, 5, 6, "#7a1c2a");
    else fill(g, "#7a1c2a", "M60 63 C66 66 76 66 82 62 C80 77 63 78 60 63Z");
  };

/** 170 x 170, facing left. Tinker Bell, as she looks in the one second that she holds still. */
export const TINK: P = [170, 170];
export const tink: Draw = (g) => {
  const pale = "#fff6d0";
  for (const [x, y, rx, ry, a] of [[128, 62, 46, 17, -0.7], [134, 98, 38, 13, 0.1]]) {
    oval(g, x, y, rx, ry, "#ffe28a", a);
    oval(g, x + 2, y - 1, rx * 0.8, ry * 0.62, "#fffdf0", a);
    limb(g, [[96, 84], [x, y], [x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * rx * 0.8]], 2.6, "#e9a83c");
  }
  limb(g, [[104, 128], [128, 134], [146, 152]], 10, "#ffe6b8");
  limb(g, [[96, 130], [92, 152], [112, 162]], 11, pale);
  fill(g, down(g, 78, 146, "#ffe9a6", "#f0b23c", "#b9701c"), "M80 78 C70 98 70 118 76 140 L88 130 L96 146 L104 130 L120 134 C112 112 104 92 96 78Z");
  for (const p of [[[90, 84], [92, 108], [94, 140]], [[91, 100], [84, 108], [79, 120]], [[92, 104], [102, 112], [110, 126]]] as P[][]) limb(g, p, 2.8, "#fff6d0");
  limb(g, [[82, 86], [62, 104], [40, 98]], 9, pale);
  oval(g, 36, 97, 6, 6, pale);
  limb(g, [[94, 86], [74, 114], [48, 118]], 8, "#ffe6b8");
  fill(g, "#b9701c", "M56 34 C66 8 108 6 112 40 C116 62 122 70 112 86 C102 78 96 84 86 72Z");
  oval(g, 74, 48, 25, 27, pale);
  fill(g, "#f0b23c", "M50 44 C52 14 100 8 106 42 C108 58 114 66 108 78 C98 70 98 54 92 42 C82 30 66 32 50 44Z");
  limb(g, [[62, 24], [84, 18], [100, 36]], 4, "#fff0b0");
  for (const [a, b] of [[53, 65], [73, 87]]) limb(g, [[a, 48], [(a + b) / 2, 58], [b, 48]], 4.6, "#5a2c14");
  limb(g, [[60, 66], [67, 70], [74, 65]], 4.4, "#c2503c");
  oval(g, 55, 61, 4.5, 3, "#ffb489");
  oval(g, 86, 61, 5, 3, "#ffb489");
};

/** 90 x 110. Peter's cup, with something in it that he did not pour. */
const CUP: P = [90, 110];
export const cup: Draw = (g) => {
  oval(g, 45, 100, 26, 7, "#4a2f52");
  limb(g, [[45, 74], [45, 98]], 13, "#8f8bb8");
  fill(g, down(g, 18, 80, "#f3efe4", "#b3b0d4", "#5d5a90"), "M8 18 C10 60 26 80 45 80 C64 80 80 60 82 18Z");
  fill(g, "#e9b23c", "M12 34 C22 42 68 42 78 34 L75 46 C60 54 30 54 15 46Z");
  oval(g, 45, 18, 38, 10, "#efe9da");
  oval(g, 45, 19, 32, 7, "#6ad08a");
};

/** 190 x 130. Peter on the left, Hook on the right, dark against the moon. */
const DUEL: P = [190, 130];
const duel: Draw = (g) => {
  const ink = "#150d24";
  g.translate(42, 124);
  g.scale(1.14, 1.14);
  limb(g, [[-4, -34], [-26, -30], [-34, -10]], 8, ink);
  limb(g, [[0, -32], [16, -22], [8, -4]], 8, ink);
  fill(g, "#b5502a", "M-8 -66 L12 -64 L10 -26 L2 -34 L-4 -22 L-10 -32 L-20 -24Z");
  limb(g, [[-6, -60], [-22, -56], [-32, -64]], 7, ink);
  put(g, 4, -76, 0.34, 0.1, (h) => fill(h, ink, MOP));
  limb(g, [[8, -58], [22, -60]], 7, ink);
  limb(g, [[20, -60], [70, -88]], 4, ink);
  limb(g, [[80, -22], [74, -2]], 9, ink);
  limb(g, [[96, -22], [104, -2]], 9, ink);
  fill(g, "#3f2260", "M78 -76 L100 -76 C106 -50 112 -34 120 -16 C104 -10 84 -10 68 -18 C74 -36 76 -54 78 -76Z");
  limb(g, [[82, -68], [72, -62], [64, -62]], 8, ink);
  limb(g, [[66, -62], [18, -90]], 4, ink);
  limb(g, [[98, -68], [118, -72], [118, -92]], 8, ink);
  g.lineWidth = 4;
  g.strokeStyle = ink;
  g.stroke(new Path2D("M118 -96 C118 -106 132 -108 130 -98"));
  oval(g, 88, -88, 11, 13, ink);
  for (const x of [78, 84, 93, 99]) limb(g, [[x, -92], [x + (x - 88) * 0.4, -66]], 5, ink);
};

/** 640 x 640, sailing to the left. A black ship with torn sails. */
export const SHIP: P = [640, 640];
export const ship: Draw = (g) => {
  const wood = "#120d24";
  // Ropes first, so that everything lies over them
  for (const [x, y, a, b] of [[172, 112, 8, 408], [312, 60, 172, 150], [312, 60, 172, 250], [486, 170, 312, 110], [486, 170, 590, 392], [172, 112, 96, 478], [486, 170, 540, 440]]) limb(g, [[x, y], [a, b]], 3, "#2a2144");
  limb(g, [[104, 486], [2, 402]], 9, wood);
  for (const [x, y0, y1, w] of [[178, 100, 490, 11], [318, 34, 500, 13], [490, 150, 460, 10]]) limb(g, [[x - 5, y0], [x, y1]], w, wood);
  /** A square sail on its yard: middle, top, width above, width below, height, and where it is torn. */
  const sail = (x: number, y: number, a: number, b: number, h: number, holes: [number, number, number][]) => {
    const [l, r] = [x - b / 2 - 10, x + b / 2 - 8];
    const cut = new Path2D(`M${x - a / 2} ${y} C${x - a / 2 - 26} ${y + h * 0.4} ${l - 14} ${y + h * 0.7} ${l} ${y + h} L${l + b * 0.12} ${y + h - 16} L${l + b * 0.22} ${y + h + 10} L${l + b * 0.34} ${y + h - 22} L${l + b * 0.5} ${y + h - 6} L${l + b * 0.6} ${y + h - 34} L${l + b * 0.7} ${y + h + 4} L${l + b * 0.84} ${y + h - 18} L${r} ${y + h - 2} C${r - 16} ${y + h * 0.6} ${x + a / 2 - 14} ${y + h * 0.4} ${x + a / 2} ${y}Z`);
    const q = g.createLinearGradient(l, 0, r, 0);
    q.addColorStop(0, "#584a7c");
    q.addColorStop(0.35, "#2a2148");
    q.addColorStop(1, "#15102c");
    g.fillStyle = q;
    g.fill(cut);
    for (const t of [0.25, 0.5, 0.75]) limb(g, [[x - a / 2 + a * t, y + 6], [l - 8 + b * t, y + h * 0.5], [l + b * t, y + h - 34]], 3.4, "#120d28");
    g.globalCompositeOperation = "destination-out";
    for (const [u, v, k] of holes) put(g, x + u * b * 0.5 - 8, y + v * h, k, u, (c) => fill(c, "#000", "M-12 -14 L4 -8 L14 -18 L10 4 L16 14 L-2 10 L-14 16 L-8 0Z"));
    g.globalCompositeOperation = "source-over";
    limb(g, [[x - a / 2 - 10, y], [x + a / 2 + 8, y]], 8, wood);
  };
  sail(174, 142, 92, 122, 100, [[0.4, 0.45, 0.9]]);
  sail(177, 254, 128, 156, 92, [[-0.4, 0.5, 1.1], [0.5, 0.3, 0.7]]);
  sail(313, 60, 76, 104, 54, []);
  sail(314, 122, 118, 158, 106, [[0.35, 0.6, 1.1], [-0.55, 0.4, 0.7]]);
  sail(317, 238, 166, 196, 106, [[-0.3, 0.62, 1.4], [0.55, 0.42, 1]]);
  sail(487, 190, 76, 100, 78, [[0.2, 0.5, 0.8]]);
  fill(g, down(g, 240, 400, "#352a55", "#1a1434"), "M492 284 L584 234 C602 300 606 336 600 384 L574 370 L560 390 L536 374 L494 394Z");
  limb(g, [[488, 288], [590, 230]], 7, wood);
  // The black flag
  fill(g, "#0c0a1c", "M308 36 C286 24 262 46 226 30 C230 46 222 56 226 74 C258 88 284 66 308 78Z");
  oval(g, 266, 50, 10, 9, "#f3ead2");
  g.fillStyle = "#f3ead2";
  g.fillRect(261, 56, 10, 7);
  for (const x of [262, 270]) oval(g, x, 50, 2.6, 3, "#0c0a1c");
  for (const d of [-1, 1]) limb(g, [[266 - 15 * d, 60], [266 + 15 * d, 72]], 3.6, "#f3ead2");
  // Hull
  const hull = new Path2D("M44 462 C120 494 226 508 404 498 L408 458 C440 458 470 454 502 446 L506 408 C540 402 570 392 606 376 C602 470 586 560 552 636 H150 C96 596 66 532 44 462Z");
  g.fillStyle = down(g, 380, 636, "#3a2c50", "#1b1434", "#0a0a1c");
  g.fill(hull);
  g.save();
  g.clip(hull);
  for (const [y, c, w] of [[22, "#c9913c", 6], [52, "#4d3f6e", 3.4], [80, "#4d3f6e", 3.4], [112, "#8a6428", 5], [140, "#3d3260", 3.4]] as const) limb(g, [[36, 462 + y], [230, 520 + y], [620, 430 + y]], w, c);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = "#07060f";
    g.fillRect(150 + i * 54, 538 + Math.sin(i * 0.6) * 7 - i * 5, 22, 20);
    g.fillStyle = "#b5622c";
    g.fillRect(155 + i * 54, 543 + Math.sin(i * 0.6) * 7 - i * 5, 12, 9);
  }
  g.restore();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = "#ffcf6a";
    g.fillRect(520 + i * 25, 424 - i * 5, 15, 24);
    g.fillStyle = "#7a4312";
    g.fillRect(526 + i * 25, 424 - i * 5, 3, 24);
  }
  limb(g, [[600, 376], [612, 348]], 5, wood);
  oval(g, 613, 340, 8, 10, "#ffd873");
};

/** The shape of the nursery window. */
const ROOM = "M36 540 V302 C36 226 100 192 170 192 C240 192 304 226 304 302 V540Z";
/** The nursery's house, 340 x 800, with a hole where the window goes. */
const house: Draw = (g) => {
  g.fillStyle = down(g, 20, 150, "#6d5a86", "#3a2f60");
  g.fillRect(246, 30, 46, 110);
  for (const x of [250, 268]) g.fillRect(x, 10, 14, 26);
  g.fillStyle = down(g, 120, 800, "#6a5a8c", "#6c639c", "#4a4a86", "#1c2250");
  g.fill(new Path2D("M18 800 V150 L170 26 L322 150 V800Z"));
  for (let r = 0; r < 18; r++) for (let i = 0; i < 5; i++) limb(g, [[36 + i * 64 + (r % 2) * 28, 150 + r * 36], [62 + i * 64 + (r % 2) * 28, 150 + r * 36]], 6, r % 3 ? "#554d84" : "#82739f");
  const warm = g.createRadialGradient(170, 380, 120, 170, 380, 290);
  warm.addColorStop(0, "#f0a04ab0");
  warm.addColorStop(1, "#f0a04a00");
  g.fillStyle = warm;
  g.fillRect(18, 130, 304, 560);
  fill(g, "#232a5c", "M0 168 L170 14 L340 168 L330 188 L170 50 L10 188Z");
  limb(g, [[172, 20], [336, 168]], 8, "#c3cfee");
  limb(g, [[20, 170], [168, 40]], 5, "#4a5592");
  oval(g, 170, 122, 26, 26, "#d9c9b4");
  oval(g, 170, 122, 18, 18, "#ffc766");
  limb(g, [[170, 104], [170, 140]], 5, "#d9c9b4");
  limb(g, [[152, 122], [188, 122]], 5, "#d9c9b4");
  g.globalCompositeOperation = "destination-out";
  g.fill(new Path2D(ROOM));
  g.globalCompositeOperation = "source-over";
};

/** The open window, and the lamplit room behind it. */
const nursery: Draw = (g) => {
  fill(g, "#efe4d2", "M22 548 V300 C22 212 92 178 170 178 C248 178 318 212 318 300 V548Z");
  const room = new Path2D(ROOM);
  const light = g.createRadialGradient(170, 262, 10, 170, 330, 230);
  light.addColorStop(0, "#fff3c4");
  light.addColorStop(0.4, "#ffc766");
  light.addColorStop(0.8, "#d9793a");
  light.addColorStop(1, "#8a3b32");
  g.fillStyle = light;
  g.fill(room);
  g.save();
  g.clip(room);
  for (let i = 0; i < 9; i++) limb(g, [[44 + i * 32, 190], [44 + i * 32, 470]], 3, "#e09a4c");
  fill(g, "#7a3b3a", "M206 540 V430 C230 414 280 414 310 430 V540Z");
  fill(g, "#c8d0ee", "M176 540 V478 C210 462 270 470 310 456 V540Z");
  g.restore();
  g.fillStyle = "#f6ecda";
  g.fillRect(12, 540, 316, 15);
  // The curtains, pulled out by the wind
  fill(g, down(g, 200, 400, "#fff6e0", "#c5cbe6"), "M36 224 C20 260 26 330 -4 392 C14 398 26 390 38 402 C50 350 66 270 82 206Z");
  fill(g, down(g, 200, 400, "#fff6e0", "#aab4de"), "M304 224 C322 262 316 330 344 380 C326 388 314 380 302 394 C290 344 274 270 258 206Z");
  for (const p of [[[56, 224], [38, 300], [22, 388]], [[284, 224], [302, 300], [320, 378]]] as P[][]) limb(g, p, 3.6, "#8f98c8");
};

/** Roofs of the sleeping town, 420 x 150. */
const roofs: Draw = (g) => {
  for (const [x, y, w, tone] of [[-20, 34, 130, 0], [250, 66, 120, 0], [84, 58, 110, 1], [176, 40, 104, 0], [330, 88, 96, 1]]) {
    g.fillStyle = down(g, y, 150, tone ? "#3c4c94" : "#33417f", "#1c2a5c", "#123a5c");
    g.fillRect(x + 8, y + 40, w - 16, 150);
    fill(g, "#222d66", `M${x} ${y + 46} L${x + w * 0.5} ${y} L${x + w} ${y + 46}Z`);
    limb(g, [[x + w * 0.5, y], [x + w, y + 46]], 4.6, "#8ea2dc");
    g.fillStyle = "#222d66";
    g.fillRect(x + w * 0.2, y - 6, 15, 34);
    for (const u of [0.32, 0.62]) {
      g.fillStyle = (x + u * 10) % 3 < 2 ? "#f3b45a" : "#3c4a8c";
      g.fillRect(x + w * u, y + 60, 11, 15);
    }
  }
};

/** The island, cut open like a fruit, 500 x 580: a dark wood above, and the home under the ground. */
const island: Draw = (g) => {
  const trunk = (x: number, y: number, w: number, to: number) => fill(g, down(g, y, to, "#3b2c4c", "#5a3a3c", "#8a5434"), `M${x - w} ${to} C${x - w * 0.5} ${to - 60} ${x - w * 0.8} ${y + 70} ${x - w * 0.45} ${y} H${x + w * 0.45} C${x + w * 0.8} ${y + 70} ${x + w * 0.5} ${to - 60} ${x + w} ${to}Z`);
  trunk(236, 110, 20, 300);
  trunk(330, 80, 24, 290);
  const land = new Path2D("M0 560 C16 500 26 420 70 350 C110 292 170 300 230 282 C300 262 400 270 500 236 V600 H0Z");
  g.fillStyle = down(g, 250, 600, "#5a3a48", "#38264a", "#1a1a3c");
  g.fill(land);
  g.save();
  g.clip(land);
  for (let i = 0; i < 28; i++) oval(g, 20 + ((i * 97) % 480), 380 + ((i * 61) % 210), 9 + (i % 4) * 3, 6 + (i % 3) * 2, i % 2 ? "#4d3a5c" : "#2b2148");
  g.restore();
  const cave = new Path2D("M58 548 C40 480 50 392 126 366 C200 340 320 332 392 350 C442 364 450 460 442 548 C340 566 160 566 58 548Z");
  const glow = g.createRadialGradient(270, 500, 10, 262, 470, 230);
  glow.addColorStop(0, "#fff0b0");
  glow.addColorStop(0.3, "#ffb84e");
  glow.addColorStop(0.65, "#c9582f");
  glow.addColorStop(1, "#5a1f34");
  g.fillStyle = glow;
  g.fill(cave);
  g.save();
  g.clip(cave);
  oval(g, 252, 560, 220, 30, "#7a3a2c");
  // Hollow trees come down through the roof
  for (const x of [92, 414]) {
    trunk(x, 300, 30, 560);
    fill(g, "#241230", `M${x - 13} 552 V480 C${x - 13} 448 ${x + 13} 448 ${x + 13} 480 V552Z`);
  }
  for (const [x, y, a, b] of [[150, 354, 168, 402], [196, 344, 186, 384], [246, 338, 262, 392], [300, 338, 292, 378], [346, 340, 362, 396]]) limb(g, [[x, y], [x - 8, (y + b) / 2], [a, b]], 7, "#4a2430");
  // The fire
  for (const [x, h, c] of [[-24, 44, "#e0502c"], [22, 50, "#e0502c"], [0, 78, "#f47a2c"], [-8, 50, "#ffc24a"], [8, 40, "#fff0b0"]] as const) fill(g, c, `M${272 + x - 17} 546 C${272 + x - 24} ${546 - h * 0.5} ${272 + x - 4} ${546 - h * 0.6} ${272 + x + 4} ${546 - h} C${272 + x + 8} ${546 - h * 0.6} ${272 + x + 24} ${546 - h * 0.4} ${272 + x + 17} 546Z`);
  limb(g, [[236, 552], [306, 542]], 11, "#3a1a20");
  limb(g, [[238, 542], [308, 552]], 11, "#54262a");
  g.restore();
  // Grass, silver where the moon finds it
  limb(g, [[4, 548], [18, 470], [68, 356]], 9, "#7fa8c8");
  g.lineWidth = 15;
  g.strokeStyle = "#2f7a6c";
  g.stroke(new Path2D("M66 356 C110 294 170 302 230 284 C300 264 400 272 500 238"));
  g.lineWidth = 6;
  g.strokeStyle = "#a9d8b8";
  g.stroke(new Path2D("M64 350 C108 288 170 296 230 278 C300 258 400 266 500 232"));
};

/** A mushroom broad enough to be a table, 260 x 190. */
const table: Draw = (g) => {
  fill(g, down(g, 66, 190, "#fff0d0", "#b98f8a", "#5a3f68"), "M104 66 C112 110 100 150 86 190 H176 C160 150 150 110 158 66Z");
  for (const [x, a] of [[116, 106], [130, 130], [144, 154]]) limb(g, [[x, 90], [a, 182]], 3.4, "#8a6478");
  fill(g, "#8a5a6a", "M10 62 C60 84 200 84 250 62 C240 92 20 92 10 62Z");
  fill(g, down(g, 2, 80, "#ff9a78", "#d9503f", "#8f2a3a"), "M4 60 C14 14 82 2 130 2 C178 2 246 14 256 60 C200 82 60 82 4 60Z");
  for (const [x, y, r] of [[52, 40, 12], [96, 58, 9], [202, 44, 13], [168, 62, 8], [28, 60, 7], [232, 62, 7]]) oval(g, x, y, r, r * 0.62, "#fff0d0");
};

const SEA = 792;
const [MX, MY, MR] = [1352, 484, 304];
/** The grey seas of the moon: where from its middle, and how wide and high. */
const SEAS = [[-150, -96, 78, 62], [-62, -152, 74, 40], [-186, 24, 52, 84], [38, -128, 52, 46], [98, -66, 48, 58], [-104, 84, 60, 36], [150, 22, 34, 44], [40, 190, 26, 18]];
/** The night, the enormous moon and the sea, before anybody has flown. */
function night(s: Sheet) {
  // The wind can be seen in this sky: it runs in long bands, and turns around the moon.
  const blue = ramp("#0a1238", "#142a66", "#234f8c", "#4a86a8", "#8fbcc0");
  for (let y = -165; y < SEA; y += 20)
    for (let x = 560; x < 1990; x += 24) {
      const d = Math.hypot(x - MX, y - MY);
      if (d < MR - 10) continue;
      const near = Math.max(0, 1 - (d - MR) / 330);
      const wave = Math.sin(y * 0.021 + x * 0.004 + 1.9 * Math.sin(x * 0.0056 - y * 0.0034));
      const [u, v] = [1 - near + (near * -(y - MY)) / d, 0.42 * Math.cos(x * 0.0056 - y * 0.0034) * (1 - near) + (near * (x - MX)) / d];
      const a = Math.atan2(v, u);
      const band = near > 0.05 ? wave * 0.6 + Math.sin(d * 0.09) * near : wave;
      s.add({ x: x + s.soft() * 9, y: y + s.soft() * 6, z: -6 - s.r() * 0.5, size: s.range(19, 29), rot: a + s.soft() * 0.12, color: blue(0.16 + ((y + 165) / 960) * 0.4 + near * 0.3 + band * 0.12 + s.soft() * 0.08), alpha: Math.min(1, 0.42 + band * 0.24 + near * 0.26), part: SCENERY, flow: [Math.cos(a) * 44, Math.sin(a) * 44], speed: 0.045, sway: 0.2 });
    }
  // The moon, ring by ring, with its grey seas, cut off by the water
  const pale = ramp("#fffdf0", "#fff4d0", "#f8e6b4", "#f1dca6");
  for (const [z, gap, size] of [[-5.1, 13, 38], [-5, 11, 21]])
    for (let q = MR; q > 0; q -= gap)
      for (let a = 0; a < Math.PI * 2; a += (gap * 1.2) / q) {
        const [x, y] = [MX + Math.cos(a) * q, MY + Math.sin(a) * q];
        if (y > SEA + 4) continue;
        const sea = SEAS.some(([u, v, w, h]) => Math.hypot((x - MX - u) / w, (y - MY - v) / h) < 1 + 0.16 * Math.sin(x * 0.06) * Math.cos(y * 0.07));
        s.add({ x, y, z, size, rot: a + Math.PI / 2, color: sea ? hex("#efdfb2") : pale((q / MR) * 0.8 + s.soft() * 0.12), part: SCENERY, sway: 0.05 });
      }
  // Stars, and the two that show the way: second to the right
  for (let i = 0; i < 180; i++) {
    const [x, y] = [s.range(690, 1940), s.range(-150, 520)];
    if (Math.hypot(x - MX, y - MY) > MR + 24) s.add({ x, y, z: -4.8, size: s.range(6, 14), rot: s.r() * 6, color: gold(0.4 + s.r() * 0.6), alpha: s.range(0.4, 1), part: SCENERY, sway: 0.4, glow: 0.7 });
  }
  star(s, 1786, 44, 30);
  star(s, 1862, 150, 48);
  water(s, SEA, 1110, ramp("#3a8ea6", "#1f6488", "#123f6c", "#0a2148"), hex("#6fb0c4"), SCENERY, { rows: 21, x0: () => 600 });
  // The road of light that the moon lays on the water
  for (let i = 0; i < 900; i++) {
    const t = Math.pow(s.r(), 1.2);
    s.add({ x: MX + s.soft() * (220 - t * 60) * (1 + 0.35 * Math.sin(t * 44)), y: SEA + 3 + t * 290, z: -0.6 + t * 2.4, size: 11 + t * 9, rot: s.soft() * 0.12, color: ramp("#fff3c8", "#f3d694", "#9fc4c4")(t * 0.7 + s.r() * 0.4), alpha: s.range(0.4, 0.95) * (1 - t * 0.45), part: SCENERY, flow: [s.range(-26, 26), 0], speed: 0.16, sway: 0.3 });
  }
}
/** Light in the air: letters that thin out from x, y, and beams that leave it. */
function aura(s: Sheet, part: number, x: number, y: number, r: number, n: number, c: Ramp, z: number, beams = 0) {
  for (let i = 0; i < n; i++) {
    const d = s.r() * (0.3 + 0.7 * s.r());
    const a = beams && i % 3 ? (Math.floor(s.r() * beams) / beams) * Math.PI * 2 + s.soft() * 0.05 : s.r() * 7;
    s.add({ x: x + Math.cos(a) * d * r, y: y + Math.sin(a) * d * r, z, size: s.range(9, 17), rot: beams ? a : s.r() * 6, color: c(d + s.soft() * 0.1), alpha: 0.75 * (1 - d) + 0.1, part, flow: [Math.cos(a) * 26, Math.sin(a) * 26], speed: 0.22, sway: 0.5, glow: 0.8 });
  }
}
/** A star with four long points. */
function star(s: Sheet, x: number, y: number, r: number) {
  for (let i = 0; i < r * 3; i++) {
    const [a, q] = [(Math.floor(s.r() * 4) * Math.PI) / 2, Math.pow(s.r(), 1.5) * r];
    const w = s.soft() * (1 - q / r) * r * 0.2;
    s.add({ x: x + Math.cos(a) * q - Math.sin(a) * w, y: y + Math.sin(a) * q + Math.cos(a) * w, z: -4.7, size: s.range(7, 12), rot: a, color: gold(1 - (q / r) * 0.6), part: SCENERY, sway: 0.1, glow: 0.8 });
  }
}

/** 500 x 400. A boy in flight, all of him one shape. */
const flyer: Draw = (g) => {
  const ink = "#141d4c";
  limb(g, [[206, 244], [128, 262], [34, 326]], 30, ink);
  limb(g, [[214, 250], [206, 336], [118, 352]], 32, ink);
  limb(g, [[300, 160], [232, 120], [150, 124]], 25, ink);
  limb(g, [[316, 172], [410, 160], [474, 74]], 27, ink);
  fill(g, ink, "M286 134 C240 158 188 206 158 236 L128 230 L150 262 L122 284 L166 282 L164 318 L200 288 L222 318 L236 278 L268 286 L262 252 C300 226 332 200 344 170 C338 142 312 128 286 134Z");
  put(g, 352, 104, 1.16, 0.3, (h) => fill(h, ink, MOP));
};

/** The same boy made of light, as he is in a story told by the fire. */
const tale: Draw = (g) => {
  flyer(g);
  g.globalCompositeOperation = "source-in";
  fill(g, "#fff8d8", "M0 0H500V400H0Z");
  g.globalCompositeOperation = "source-over";
};

/** Every thing keeps its own time, 1.7 seconds ahead of the one named before it. This sets it back by `n` of them, so that what belongs together moves together. */
const inStep = (live: Live, n = 1): Live => (t) => live(t - 1.7 * n);
/** A fight. The one on the left has side 1, the other -1. They drive each other to and fro, and in between their swords meet. */
const fights =
  (side: 1 | -1): Live =>
  (t) => {
    const a = (t * Math.PI * 2) / 1.7;
    return [Math.sin(a) * 52 + Math.sin(a * 4) * 20 * side, Math.sin(a * 2) * 9, Math.cos(a * 4) * 0.11 * side];
  };
/** Hands that clap: one comes from the left, the other from the right. */
const claps =
  (side: 1 | -1): Live =>
  (t) => [(1 - Math.abs(Math.sin((t * Math.PI) / 0.425))) * 16 * side, 0];
/** Darts about, as a light does that cannot keep still. */
const darts: Live = (t) => [Math.sin(t * 3.1) * 70 + Math.sin(t * 1.3) * 46, Math.sin(t * 4.3) * 66];
/** Bumps against a ceiling, again and again. */
const bumps: Live = (t) => [Math.sin(t * 2) * 12, Math.abs(Math.sin(t * 5)) * 38, Math.sin(t * 5) * 0.14];
/** A clock that ticks, and everything that has swallowed it. */
const ticks: Live = (t) => [0, 0, Math.sin((t * Math.PI) / 0.85) > 0 ? 0.05 : -0.05, 1 + 0.05 * Math.max(0, 1 - (t % 0.85) * 5)];
const swims = rock(3.4, 9, 6, 0.02);
const floats = rock(6, 12, 9, 0.05);

/** The nursery, the open night, and an island that is not on any map. */
export const panScene: Scene = {
  paint() {
    const s = new Sheet(1911);
    night(s);
    type Options = Partial<Parameters<typeof letterize>[2]>;
    /** Paints a figure with its corner at x, y, made k times as large. */
    const cast = (draw: Draw, [w, h]: P, x: number, y: number, k: number, part: number, z: number, o: Options = {}) =>
      letterize(s, (g) => (g.scale(k, k), draw(g)), { x, y, w: w * k, h: h * k, part, z, step: 4.4, size: 9.8, sway: 0.1, outline: NIGHT, fine: true, ...o });

    // 0: the nursery window, a boy, a small light, and a shadow on a thread
    const [hx, hy] = [696, 18];
    room(s, 0, 0, { color: "#1c2550", bare: true }, playroom);
    s.name(0, "nursery", { outside: true });
    cast(house, [340, 800], hx, hy, 1, 0, -1, { step: 6.8, size: 16, fine: false });
    s.name(0, "window", { outside: true, live: rock(0.36, 3, 2, 0.012), then: [{ cue: "night", live: rock(7, 1, 1, 0.003) }] });
    aura(s, 0, hx + 200, hy + 340, 300, 420, ramp("#ffdf9a", "#f0a04a", "#8a4a5c"), -1.2);
    cast((g) => (g.translate(12, -170), nursery(g)), [366, 390], hx - 12, hy + 170, 1, 0, -0.95, { step: 6.3, size: 14.2, fine: false });
    s.name(0, "boy", {
      passing: true,
      from: [40, -260],
      live: rock(2.4, 9, 12, 0.07),
      then: [
        { cue: "Peter Pan", over: 1.2, to: [30, -30], size: 1.2 },
        { cue: "leaves", live: hop(16, 0.4, 0.09) },
        { cue: "lost", over: 0.9, to: [-20, 40], size: 1, live: rock(1.2, 16, 5, 0.1) },
        { cue: "stick", over: 0.7, to: [70, 50], turn: 0.3 },
        { cue: "sat", over: 0.8, to: [-30, 90], gone: 1 },
      ],
    });
    cast(peter, PETER, 772, 312, 0.92, 0, -0.6, { flip: true });
    s.name(0, "light", { from: [80, -420], live: darts, then: [{ cue: "Tinker", over: 0.9, to: [250, -400], live: rock(1.1, 7, 9) }, { cue: "dressed", over: 2, to: [0, 0], live: rock(3, 3, 3, 0, 0.08) }] });
    strand(s, curve([hx + 30, hy + 480], [hx - 6, hy + 560], [hx + 20, hy + 610], [hx + 66, hy + 616]), { part: 0, c: gold, n: 50, size: [5, 10], z: -0.7, width: (t) => 14 - t * 10, flow: 40, speed: 0.6, glow: 0.6 });
    aura(s, 0, hx + 70, hy + 618, 62, 130, ramp("#fffbe0", "#ffdf7a", "#f0a030"), -0.7, 8);
    s.name(0, "Tinker", { passing: true, live: rock(1.1, 7, 9, 0.04), then: [{ cue: "dressed", over: 0.9, gone: 1 }] });
    cast(tink, TINK, 928, 142, 0.76, 0, -0.55, { step: 4, size: 9, outline: undefined });
    s.name(0, "leaves", { passing: true, from: [0, -160], live: rock(2.6, 26, 12, 0.2), then: [{ cue: "teeth", over: 3, to: [0, 210], gone: 1 }] });
    for (const [x, y, a] of [[752, 330, 0.4], [806, 250, 2.2], [874, 206, 1.1], [952, 262, 2.8], [1000, 356, 0.7], [934, 418, 1.9]]) cast((g) => put(g, 40, 40, 0.72, a, leaf(LEAVES[x % 4], "#ffe3a0")), [80, 80], x - 40, y - 40, 1, 0, -0.5);
    // It hangs by its heel in the end. Until it is caught, it stands up and will not keep still.
    s.name(0, "shadow", {
      live: rock(1.3, 34, 12, 0.24),
      then: [
        { cue: "shadow", over: 0.01, to: [60, -196], turn: 3.1 },
        { cue: "stick", over: 1, to: [262, -120], turn: 2.3 },
        { cue: "sewed", over: 1.8, to: [0, 0], turn: 0, live: rock(5, 3, 1, 0.04) },
      ],
    });
    cast(shadow, SHADOW, hx + 99, hy + 494, 0.94, 0, -0.8, { step: 4.8, size: 11, fine: false, outline: undefined });
    const inside = (draw: Draw): Draw => (g) => (g.clip(new Path2D(ROOM)), draw(g));
    s.name(0, "sat", { from: [0, -90], live: breathe, then: [{ cue: "cried", live: tremble(2.6) }, { cue: "Wendy", live: breathe }] });
    cast(inside((g) => put(g, 44, 330, 0.82, 0, seated)), [310, 542], hx, hy, 1, 0, -0.9);
    s.name(0, "Wendy", { from: [90, 60], live: breathe, then: [{ cue: "sewed", live: rock(0.9, 3, 3, 0.035) }] });
    cast(inside((g) => put(g, 336, 356, 0.82, 0, sewing, true)), [310, 542], hx, hy, 1, 0, -0.89);
    s.rest(0);
    cast(roofs, [420, 150], 676, 742, 1, 0, 0.1, { step: 6.8, size: 16, fine: false });
    strand(s, curve([hx + 268, hy + 4], [hx + 262, -60], [hx + 210, -70], [hx + 176, -128]), { part: 0, c: ramp("#4a5c94", "#9fb0dc"), n: 60, size: [11, 19], z: -1.1, width: (t) => 5 + t * 18, flow: 46, speed: 0.2, alpha: 0.5 });

    // 1: four children in the wind, on their way to the second star. They leave by the window, and pass before the moon
    const sky = { step: 4.7, size: 10.4 };
    s.name(1, "flew", {
      from: [-740, 440],
      live: floats,
      then: [
        { cue: "blown", over: 1.4, to: [-130, 150], turn: -0.2 },
        { cue: "lovely", over: 1, to: [-60, 90], turn: 0, live: hop(20, 0.42, 0.08) },
        { cue: "up they", over: 1.2, to: [0, 0] },
        { cue: "stars", over: 2.2, to: [-10, 330], live: floats },
        { cue: "Second", over: 1.8, to: [130, 90], turn: -0.12 },
        { cue: "made", over: 1.6, to: [0, 0], turn: 0, live: hop(12, 0.3, 0.07) },
      ],
    });
    cast(peter, PETER, 1500, -66, 1, 1, 1.1, sky);
    /** One of the three: how far behind the others, and where the moon is crossed. */
    const follow = (cue: string, own: string, from: P, moon: P) =>
      s.name(1, cue, {
        from,
        live: floats,
        then: [
          { cue: "blown", over: 1.4, to: [0, 100] },
          { cue: own, over: 0.6, to: [0, 60], live: hop(22, 0.45, 0.1) },
          { cue: "up they", over: 1.2, to: [0, -12] },
          { cue: "bumping", live: bumps },
          { cue: "stars", over: 2.4, to: moon, live: floats },
          { cue: "straight", over: 2.6, to: [50, 40], turn: -0.1 },
          { cue: "only", over: 1.6, to: [0, 0], turn: 0 },
        ],
      });
    follow("three", "Wendy", [-520, 480], [-30, 390]);
    cast(wendy, WENDY, 1262, -100, 0.86, 1, 1, sky);
    follow("children", "John", [-340, 400], [20, 480]);
    cast(john, JOHN, 1096, -36, 0.84, 1, 0.9, sky);
    follow("behind", "Michael", [-210, 230], [50, 220]);
    cast(michael, MICHAEL, 1010, 112, 0.84, 1, 1, sky);
    s.name(1, "dust", { from: [0, -200], live: rock(7, 10, 8, 0.01) });
    strand(s, curve([1010, 330], [1120, -190], [1560, -190], [1800, 330]), { part: 1, c: gold, n: 440, size: [5, 12], z: 0.6, width: (t) => 26 + t * 26, flow: 70, speed: 0.3, glow: 0.35 });

    // 2: the island and the home under it
    const underground = room(s, 2, "Down there", { color: "#2c1812" }, burrow);
    s.name(2, "island", { outside: true, then: [{ cue: "island", over: 0.01, to: [0, 560] }, { cue: "rose", over: 3, to: [0, 0] }] });
    cast(island, [500, 580], 1490, 326, 1, 2, 0.4, { step: 6.6, size: 15, fine: false });
    s.name(2, "dark trees", { outside: true, from: [0, 260], live: rock(6, 4, 2, 0.012) });
    for (const [x, y, n] of [[1618, 560, 5], [1668, 510, 7], [1726, 470, 9], [1820, 424, 10], [1910, 500, 7]]) {
      const tips = Array.from({ length: n }, () => ({ x: x + s.soft() * 74, y: y + s.soft() * 66 }));
      canopy(s, tips, ramp("#0a2a38", "#12503f", "#2f7a5c", "#7fb884", "#d5ecc4"), 29, 46, [13, 24], 2, 0.5);
    }
    s.name(2, "light", { live: rock(0.9, 2, 3, 0.03, 0.05), then: [{ cue: "fire", over: 1, size: 1.6 }, { cue: "tucked", over: 2, size: 1 }] });
    strand(s, curve([1762, 836], [1754, 790], [1776, 760], [1764, 716]), { part: 2, c: ramp("#f47a2c", "#ffe9a6"), n: 46, size: [5, 10], z: 0.72, width: (t) => 8 + t * 22, flow: 40, speed: 0.45, glow: 0.8 });
    const boy = { step: 4.2, size: 9 };
    /** A lost boy, and the top of the hollow tree through which he slides down, again and again. */
    const comes = (cue: string, tree: P, beat: number) =>
      s.name(2, cue, {
        from: tree,
        live: hop(16, beat, 0.09),
        then: [
          { cue: "mushrooms", over: 0.8, to: tree },
          { cue: "through", over: 1.1, to: [0, 0], live: rock(4, 2, 1, 0.03) },
          { cue: "tucked", over: 1.4, to: [0, 10], turn: tree[0] > 0 ? 0.42 : -0.42, live: rock(4, 0, 2, 0, 0.02) },
          { cue: "story", over: 1, to: [0, 0], turn: 0, live: rock(3, 3, 2, 0.05) },
        ],
      });
    comes("lost", [-14, -400], 0.4);
    cast(cub(), CUB, 1552, 780, 0.7, 2, 0.8, boy);
    comes("boys", [62, -440], 0.46);
    cast(cub("#33384f", "#66708f", "#aab6cf", true), CUB, 1784, 752, 0.66, 2, 0.75, { ...boy, flip: true });
    comes("bear", [24, -400], 0.36);
    cast(cub("#6a4020", "#c08a48", "#f0cf8a"), CUB, 1830, 794, 0.72, 2, 0.85, { ...boy, flip: true });
    s.name(2, "Wendy", { from: [-80, -420], live: rock(0.8, 2, 2, 0.035), then: [{ cue: "tucked", over: 0.8, to: [22, 6], turn: 0.08, live: breathe }, { cue: "told", over: 0.6, to: [0, 0], turn: 0, live: rock(2.2, 5, 3, 0.07) }] });
    cast(telling, TELLING, 1622, 722, 0.76, 2, 0.75, boy);
    // Her story rises from the fire, and flies
    s.name(2, "told", { passing: true, from: [0, 110], live: rock(3.4, 16, 8, 0.12), then: [{ cue: "every", over: 4, to: [30, -40], gone: 1 }] });
    cast(tale, [500, 400], 1700, 640, 0.32, 2, 1, { step: 3.6, size: 8, fine: false, outline: "#7a2a30" });

    // 3: Hook in his boat, and what is behind him
    s.name(3, "Captain", { from: [860, 60], live: rock(5, 9, 5, 0.025), then: [{ cue: "followed", over: 1.8, to: [-70, 0] }, { cue: "rest", over: 1.6, to: [0, 0] }, { cue: "Here", over: 1.2, to: [-36, 0], live: rock(1.7, 9, 6, 0.05) }, { cue: "came", over: 3.4, to: [-380, 0], gone: 1 }] });
    cast(boat, BOAT, 948, 934, 0.92, 3, 1.65, { fine: false, step: 5 });
    s.name(3, "Hook", {
      from: [860, 60],
      live: inStep(rock(5, 9, 5, 0.025)),
      then: [
        { cue: "Hook", over: 0.01, to: [0, 96] },
        { cue: "stood", over: 1, to: [0, 0] },
        { cue: "pale", live: tremble(2.6) },
        { cue: "curls", live: inStep(rock(5, 9, 5, 0.025)) },
        { cue: "iron", over: 1, to: [0, -34], size: 1.14, turn: -0.07 },
        { cue: "Long ago", over: 1, to: [0, 0], size: 1, turn: 0 },
        { cue: "fight", live: fights(1) },
        { cue: "that hand", over: 0.6, turn: -0.16, live: tremble(3) },
        { cue: "followed", over: 1.8, to: [-70, 0], turn: 0, live: inStep(rock(5, 9, 5, 0.025)) },
        { cue: "rest", over: 1.6, to: [0, 0] },
        { cue: "Here", over: 1.2, to: [-44, 0], turn: -0.12, live: tremble(4) },
        { cue: "came", over: 3.4, to: [-388, 0], gone: 1 },
      ],
    });
    cast(hook, HOOK, 988, 700, 0.86, 3, 1.6, { step: 4.6 });
    s.name(3, "Long ago", { passing: true, from: [340, -340], live: fights(-1), then: [{ cue: "that hand", over: 0.7, to: [40, -60], turn: 0.2, live: floats }, { cue: "tasted", over: 1.6, to: [160, -200], gone: 1 }] });
    cast(fencer, FENCER, 1160, 690, 0.94, 3, 1.75, { flip: true });
    s.name(3, "that hand", { passing: true, then: [{ cue: "that hand", over: 1.2, to: [90, -150], turn: 2.4 }, { cue: "tasted", over: 0.8, to: [150, 146], turn: 5 }, { cue: "good", over: 0.4, gone: 1 }] });
    cast((g) => put(g, 40, 40, 1.35, 0.1, palm("#e6c8b4", "#efe6da")), [80, 90], 1142, 768, 1, 3, 1.8, { step: 4 });
    // It falls out of the air into the jaws, and goes on ticking in the belly
    s.name(3, "luck", {
      live: ticks,
      then: [
        { cue: "luck", over: 0.01, to: [-130, -420] },
        { cue: "also", over: 0.8, to: [-130, -40] },
        { cue: "clock", over: 0.8, to: [70, 6] },
        { cue: "Here", over: 1.4, to: [-44, -8], size: 1.12 },
        { cue: "came", over: 4.4, to: [-520, 0], gone: 1 },
      ],
    });
    cast(clock, BEAST, 1200, 872, 0.82, 3, 1.55, { step: 4.6, size: 10.4, outline: undefined });
    s.name(3, "crocodile", {
      from: [420, 90],
      live: swims,
      then: [
        { cue: "good", live: rock(0.5, 5, 4, 0.05) },
        { cue: "followed", over: 1.8, to: [70, 6], live: swims },
        { cue: "licking", live: rock(1, 8, 4, 0.045) },
        { cue: "swallowed", live: inStep(ticks) },
        { cue: "Here", over: 1.4, to: [-44, -8], size: 1.12 },
        { cue: "came", over: 4.4, to: [-520, 0], gone: 1 },
      ],
    });
    cast(beast, BEAST, 1200, 872, 0.82, 3, 1.5, { step: 5.6, size: 12.6 });
    s.rest(3);
    for (let i = 0; i < 260; i++) {
      const [a, k] = [s.r() * 7, i % 3];
      const [u, v] = [Math.cos(a), Math.sin(a)];
      if (u > -0.7) s.add({ x: 1490 + u * (240 + k * 62), y: 1008 + v * (46 + k * 16), z: v > 0 ? 2 : 1.45, size: s.range(13, 18), rot: Math.atan2(u * 0.22, -v), color: gold(1 - k * 0.3), alpha: 0.95 - k * 0.22, part: 3, flow: [u * 34, v * 9], speed: 0.5, sway: 0.1 });
    }

    // 4: the cup, and the light over it
    room(s, 4, 0, { color: "#2c1812" }, underground);
    s.name(4, "cup", {
      from: [0, -260],
      then: [
        { cue: "poured", live: tremble(1.6) },
        { cue: "woke", live: rock(4, 1, 1, 0.02) },
        { cue: "lifted", over: 1.4, to: [146, -128], turn: 0.42 },
        { cue: "Quick", over: 0.8, to: [66, -60], turn: 0 },
        { cue: "drank", over: 0.7, to: [40, -66], turn: 0.75 },
        { cue: "wings", over: 1, to: [0, 0], turn: 0 },
      ],
    });
    cast(cup, CUP, 730, 856, 0.96, 4, 2.4);
    s.name(4, "stood", { from: [0, 200], then: [{ cue: "mushroom", live: rock(1.4, 0, 2, 0.02, 0.03) }, { cue: "Hook", live: breathe }] });
    cast(table, [260, 190], 692, 938, 0.92, 4, 2.2, { step: 5, size: 11 });
    s.name(4, "Hook", {
      passing: true,
      from: [420, 40],
      live: rock(1.4, 9, 6, 0.04),
      then: [
        { cue: "poured", over: 0.7, to: [-26, -10], turn: -0.14, live: breathe },
        { cue: "Peter woke", over: 1.4, to: [420, 60], turn: 0, gone: 1 },
      ],
    });
    cast(hook, HOOK, 806, 664, 0.86, 4, 2.1, { step: 4.8, flip: true });
    s.name(4, "poison", { passing: true, then: [{ cue: "woke", over: 0.8, gone: 1 }] });
    strand(s, curve([812, 762], [786, 752], [776, 800], [774, 872]), { part: 4, c: ramp("#1f7a4a", "#6af08a", "#d8ffd0"), n: 90, size: [7, 14], z: 2.45, width: (t) => 9 - t * 3, flow: 40, speed: 0.9, glow: 0.6 });
    s.name(4, "Peter woke", {
      passing: true,
      from: [160, -200],
      live: breathe,
      then: [
        { cue: "flew", over: 0.6, to: [60, 0], turn: 0.1 },
        { cue: "faint", over: 1.6, to: [20, 10], turn: -0.08 },
        { cue: "Peter cried", over: 0.6, to: [40, -30], turn: 0, live: hop(20, 0.42, 0.06) },
        { cue: "blazed", over: 2.4, gone: 1 },
      ],
    });
    cast(seated, [210, 260], 880, 690, 0.94, 4, 2.15, { flip: true });
    // Children everywhere: a left hand and a right hand for each of them
    const all: P[] = [[678, 716], [772, 612], [902, 580], [1030, 634], [1100, 748], [1086, 884]];
    for (const [cue, side] of [["children", 1], ["everywhere", -1]] as const) {
      s.name(4, cue, { passing: true, from: [side * -120, 90], live: rock(3, 6, 4), then: [{ cue: "clap", live: inStep(claps(side), side === 1 ? 0 : 1) }, { cue: "blazed", over: 3, gone: 1 }] });
      all.forEach(([x, y], i) => cast((g) => put(g, 44, 44, 1.6, 0.12 * side, palm(["#f2b48a", "#8a5236", "#ffd9b4", "#5e3524"][i % 4], ["#d9503f", "#4a68b0", "#f2a93c", "#fff6e0"][(i * 3) % 4]), side === -1), [88, 100], x - 44 - side * 36, y - 50, 1, 4, 2.6, { step: 4.4 }));
    }
    s.name(4, "spark", {
      from: [560, -640],
      live: rock(1.7, 5, 6, 0.03, 0.05),
      // Her light grows faint, and comes back
      after: (t) => [0, 0, 0, 1, 0.05 * Math.max(0, Math.sin(t * 0.55)) ** 6],
      then: [{ cue: "light grew", over: 2.4, to: [0, 60], size: 0.3, live: (t) => [0, 0, 0, 1, 0.5 + 0.2 * Math.sin(t * 9)] }, { cue: "blazed", over: 1, to: [0, 0], size: 1.35, live: rock(1.7, 4, 4, 0.1, 0.07) }],
    });
    aura(s, 4, 858, 838, 210, 780, ramp("#fffbe0", "#ffdf7a", "#f0a030", "#b8642c"), 2.3, 14);
    strand(s, curve([1066, 640], [1060, 740], [990, 800], [890, 830]), { part: 4, c: gold, n: 130, size: [5, 11], z: 2.3, width: (t) => 34 - t * 24, flow: 60, speed: 0.5, glow: 0.5 });
    disc(s, 852, 838, 92, ramp("#ffd873", "#f5a93a", "#c9742c"), 4, 2.35, { size: 17, gap: 12, alpha: 0.5, glow: 0.7 });
    s.name(4, "Tinker", {
      from: [560, -640],
      live: rock(1.1, 5, 7, 0.05),
      then: [
        { cue: "wings", over: 1.6, to: [0, 50], turn: 0.5, size: 0.84, live: rock(5, 1, 2, 0.02) },
        { cue: "blazed", over: 0.9, to: [0, -30], turn: 0, size: 1.3, live: hop(18, 0.4, 0.08) },
      ],
    });
    cast(tink, TINK, 774, 756, 1, 4, 2.5, { step: 4, size: 9, outline: undefined });

    // 5: the black ship, and Peter outside the window
    const rolls = rock(15.7, 11, 5, 0.008);
    s.name(5, "ship", { live: rolls, then: [{ cue: "ship", over: 0.01, to: [420, 20] }, { cue: "lay", over: 2.2, to: [0, 0] }] });
    cast(ship, SHIP, 1066, 214, 0.93, 5, -0.5, { outline: undefined, step: 5.6, size: 14.6, fine: false });
    cast(ship, [320, 92], 1066, 214, 0.93, 5, -0.45, { outline: undefined, step: 4 });
    // In the finished picture they are still at it, far off and small
    s.name(5, 1, { live: inStep(rolls) });
    cast(duel, DUEL, 1356, 525, 0.93, 5, -0.4, { step: 3.6, size: 8, outline: undefined });
    s.name(5, "moon", {
      passing: true,
      from: [260, -40],
      live: breathe,
      then: [
        { cue: "Peter fought", over: 0.3, live: fights(-1) },
        { cue: "last", over: 0.5, to: [50, -30], turn: 0.35, live: tremble(3) },
        { cue: "over", over: 0.5, to: [10, -110], turn: -0.5 },
        { cue: "the side", over: 1.1, to: [-130, 350], turn: -2.6, size: 0.6 },
        { cue: "crocodile", over: 0.8, gone: 1 },
      ],
    });
    cast(corsair, CORSAIR, 1284, 384, 0.86, 5, -0.2, { step: 4.6, flip: true });
    s.name(5, "on its", {
      passing: true,
      from: [-320, -300],
      live: floats,
      then: [
        { cue: "Peter fought", over: 0.3, live: fights(1) },
        { cue: "last", over: 0.4, to: [90, -10], turn: 0.12 },
        { cue: "the side", over: 1.2, to: [70, -70], turn: 0, live: hop(16, 0.36, 0.08) },
        { cue: "children", over: 2.4, to: [-160, -330], gone: 1 },
      ],
    });
    cast(fencer, FENCER, 1030, 396, 0.96, 5, -0.1);
    s.name(5, "fought", { passing: true, live: (t) => [Math.sin((t * Math.PI * 2) / 1.7) * 52, 0, 0, 0.35 + Math.max(0, Math.sin((t * Math.PI * 8) / 1.7 + 1.6)) * 0.9], then: [{ cue: "last", over: 0.6, gone: 1 }] });
    aura(s, 5, 1318, 440, 96, 170, ramp("#fffbe0", "#ffdf7a", "#f0a030"), 0, 9);
    s.name(5, "crocodile", { passing: true, from: [0, 220], live: rock(0.85, 4, 5, 0.05), then: [{ cue: "clock", live: ticks }, { cue: "stopped", over: 0.4, live: () => [0, 0] }, { cue: "flew", over: 2.4, to: [0, 190], gone: 1 }] });
    for (const [draw, z] of [[beast, 1.5], [clock, 1.55]] as const) cast(draw, BEAST, 1200, 850, 0.82, 5, z, { step: 5.4 });
    // Home again, one after the other, in at the window
    for (const [i, [draw, box, x, y]] of ([[wendy, WENDY, 760, 330], [john, JOHN, 800, 290], [michael, MICHAEL, 806, 380]] as const).entries()) {
      s.name(5, i ? 0.49 + i * 0.012 : "children", { passing: true, live: floats, then: [{ cue: "children", over: 0.01, to: [430 + i * 70, -90 + i * 90] }, { cue: "flew", over: 1.7 + i * 0.25, to: [0, 0], size: 0.62 }, { cue: "shut", over: 1, size: 0.4, gone: 1 }] });
      cast(draw, box, x, y, 0.8, 5, 0.7 + i * 0.05, { ...sky, flip: true });
    }
    s.name(5, "Peter could", {
      from: [420, -340],
      live: rock(3.4, 6, 9, 0.04),
      after: floats,
      then: [{ cue: "grow", live: rock(0.7, 3, 1, 0.07) }, { cue: "looked", over: 1.2, to: [-30, 14], live: rock(3.4, 3, 5, 0.03) }, { cue: "then he", over: 2.4, to: [460, -430], size: 0.35, turn: 0.4 }, { cue: "gone", over: 1.8, gone: 1 }],
    });
    cast(outside, OUTSIDE, 1026, 290, 0.76, 5, 0.8, { flip: true });
    return s;
  },
  emblem(s, part) {
    // The boy himself, dark against the moon, and the light that goes before him
    for (const [z, gap, size] of [[-1.1, 12, 34], [-1, 9, 24]]) disc(s, 960, 480, 296, ramp("#fffaf0", "#fbf3dc", "#e6dccb", "#a9b2d6"), part, z, { size, gap });
    letterize(s, (g) => (g.scale(1.06, 1.06), flyer(g)), { x: 694, y: 262, w: 530, h: 424, part, z: 0, step: 6.4, size: 16, sway: 0.1 });
    strand(s, curve([636, 640], [760, 930], [1250, 960], [1226, 330]), { part, c: gold, n: 560, size: [8, 20], z: 0.4, width: (t) => 40 * (1 - t) + 5, flow: 50, speed: 0.25, glow: 0.5 });
    aura(s, part, 1226, 296, 140, 460, gold, 0.5, 8);
    dust(s, part, 120, 390);
  },
};
