import { hex, letterize, ramp, SCENERY, Sheet, type Deed, type Draw, type Live, type RGB } from "../paint";
import { den } from "./rooms/plain";
import { room } from "./rooms/tools";
import { breathe, canopy, curve, disc, down, dust, hop, limb, oval, rock, skyLetters, strand, tremble, within, type G, type P, type Paint, type Scene } from "./tools";

/** A stroke that swells and thins along a curve: limbs, tails, locks of hair, stripes. */
const sweep = (g: G, fill: Paint, wide: (t: number) => number, ...p: P[]) => {
  const at = curve(...p);
  for (let i = 0; i <= 70; i++) oval(g, ...at(i / 70), wide(i / 70) / 2, wide(i / 70) / 2, fill);
};
const taper = (a: number, b: number) => (t: number) => a + (b - a) * t;
const blade = (w: number) => (t: number) => 0.6 + w * Math.sin(Math.PI * Math.pow(t, 0.7));
/** Rows of small strokes inside a shape, the way the Gond painters of these same hills fill their animals. */
const comb = (g: G, shape: Path2D, color: string, x0: number, y0: number, x1: number, y1: number, turn: (x: number, y: number) => number, gap = 13, long = 9, w = 2.6) => {
  g.save();
  g.clip(shape);
  for (let y = y0, r = 0; y < y1; y += gap * 0.8, r++)
    for (let x = x0 + (r % 2) * gap * 0.6; x < x1; x += gap * 1.2) {
      const a = turn(x, y);
      limb(g, [[x, y], [x + Math.cos(a) * long, y + Math.sin(a) * long]], w, color);
    }
  g.restore();
};

/** 284 x 210, facing left. A grey wolf on all fours. The first colour is the eye. */
export const WOLF: P = [284, 210];
export const wolf =
  (eye = "#ffcf5a", back = "#5d6b78", side = "#a9b4b8", pale = "#e6e4d6"): Draw =>
  (g) => {
    const far = "#3c4854";
    sweep(g, far, taper(24, 11), [124, 126], [128, 160], [122, 174], [126, 198]);
    sweep(g, far, taper(34, 11), [206, 108], [190, 150], [226, 160], [206, 198]);
    for (const [x, y] of [[121, 201], [201, 201]]) oval(g, x, y, 12, 6, far);
    sweep(g, down(g, 80, 180, back, side, "#46525e"), (t) => 13 + 17 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)), [236, 80], [262, 92], [264, 130], [250, 176]);
    const body = new Path2D("M12 88 C24 78 40 71 54 65 C60 56 66 50 71 47 L94 42 C112 40 126 48 142 53 C166 60 198 56 226 60 C244 66 252 80 250 98 C250 118 240 134 224 138 C206 132 188 134 168 146 C146 156 120 154 104 146 C92 138 86 126 78 114 C64 112 52 108 40 106 C28 106 16 102 13 96Z");
    g.fillStyle = down(g, 40, 156, back, side, pale);
    g.fill(body);
    g.save();
    g.clip(body);
    // A dark saddle, a pale muzzle and cheek
    g.fillStyle = "#3f4b58";
    g.fill(new Path2D("M84 38 C120 74 190 82 256 70 L256 40 L84 20Z"));
    g.fillStyle = pale;
    g.fill(new Path2D("M8 92 C30 88 52 88 66 80 C80 88 86 102 84 118 L10 110Z"));
    g.restore();
    comb(g, body, "#dfe3dc", 96, 60, 244, 140, (x) => 0.35 + Math.sin(x * 0.03) * 0.3, 14, 9, 2.4);
    // Near legs
    sweep(g, down(g, 100, 200, side, pale), taper(36, 13), [110, 118], [104, 160], [112, 176], [106, 198]);
    sweep(g, down(g, 90, 200, side, side, pale), (t) => 44 - 32 * Math.min(1, t * 1.25), [222, 100], [204, 150], [256, 160], [230, 198]);
    for (const [x, y] of [[100, 201], [224, 201]]) oval(g, x, y, 14, 7, pale);
    // Face
    g.fillStyle = back;
    g.fill(new Path2D("M50 62 L52 20 L74 48Z"));
    g.fill(new Path2D("M68 50 L76 2 L102 44Z"));
    g.fillStyle = "#c98f7c";
    g.fill(new Path2D("M76 44 L80 19 L92 42Z"));
    g.fillStyle = back;
    g.fill(new Path2D("M20 82 C34 74 48 70 56 64 C62 56 68 50 76 46 C84 56 82 68 72 74 C56 78 38 80 20 88Z"));
    oval(g, 14, 87, 7, 6, "#14161c");
    limb(g, [[18, 98], [36, 100], [56, 96]], 3.4, "#14161c");
    oval(g, 60, 73, 8, 5.4, "#14161c", -0.35);
    oval(g, 59, 73, 5.4, 4.2, eye, -0.35);
    oval(g, 57.6, 73, 1.9, 3.2, "#14161c");
  };

/** 216 x 250, facing left. A wolf that sits, and howls if there is a moon. */
const SITTER: P = [216, 250];
const sitter =
  (howls = true, back = "#53616f", side = "#a4b0b6", pale = "#ece8d8"): Draw =>
  (g) => {
    const dark = "#36414d";
    sweep(g, down(g, 190, 250, back, side), (t) => 14 + 14 * Math.sin(Math.PI * t), [160, 222], [196, 252], [206, 226], [190, 196]);
    sweep(g, dark, taper(26, 15), [92, 160], [90, 200], [88, 220], [86, 238]);
    oval(g, 80, 242, 14, 7, dark);
    const body = new Path2D(
      howls
        ? "M60 74 C48 100 46 132 54 160 C58 190 60 216 56 240 L150 246 C188 244 194 208 178 178 C164 146 150 122 128 88 C120 62 104 46 84 46Z"
        : "M52 96 C46 120 48 142 54 164 C58 190 60 216 56 240 L150 246 C188 244 194 208 178 178 C164 146 152 122 134 98 C122 78 100 70 76 78Z",
    );
    g.fillStyle = down(g, 60, 220, side, back);
    g.fill(body);
    g.save();
    g.clip(body);
    g.fillStyle = dark;
    g.fill(new Path2D("M104 48 C124 100 150 150 166 250 L210 250 L200 150 L130 50Z"));
    g.fillStyle = pale;
    g.fill(new Path2D("M40 70 C70 84 82 120 74 160 C72 180 74 210 72 250 L40 250Z"));
    g.restore();
    comb(g, body, side, 74, 84, 176, 200, (x) => 1.15 - x * 0.002, 14, 10, 3);
    oval(g, 138, 206, 40, 38, down(g, 168, 244, side, back));
    limb(g, [[104, 224], [98, 186], [134, 170]], 3.6, dark);
    sweep(g, down(g, 150, 245, pale, side), taper(30, 16), [70, 156], [64, 196], [68, 214], [62, 238]);
    oval(g, 55, 242, 15, 7.5, pale);
    oval(g, 112, 242, 24, 8, pale);
    if (howls) {
      // Ears laid back, the muzzle at the sky, the lips a small round O
      g.fillStyle = dark;
      g.fill(new Path2D("M100 48 L146 56 L112 78Z"));
      g.fillStyle = down(g, 6, 90, "#6c7986", side);
      g.fill(new Path2D("M44 6 C54 6 62 14 72 26 C92 28 114 40 118 62 C116 84 92 92 72 86 C60 80 52 66 46 50 C38 40 32 32 31 25 C34 22 38 24 41 28 L49 36 C48 26 42 18 40 11Z"));
      g.fillStyle = pale;
      g.fill(new Path2D("M31 25 C40 34 52 42 62 56 C70 68 76 78 86 88 C68 90 56 78 50 62 C44 48 32 36 31 25Z"));
      oval(g, 43, 9, 6.5, 5.5, "#14161c", 0.8);
      limb(g, [[72, 44], [80, 48], [90, 46]], 4, "#14161c");
    } else {
      g.fillStyle = dark;
      g.fill(new Path2D("M66 58 L70 22 L90 52Z"));
      g.fill(new Path2D("M92 56 L108 24 L114 64Z"));
      g.fillStyle = down(g, 46, 116, "#6c7986", side, pale);
      g.fill(new Path2D("M10 92 C22 82 38 78 50 72 C58 58 76 48 94 52 C116 58 122 80 114 100 C104 116 80 120 62 112 C44 108 22 112 14 106 C8 102 7 96 10 92Z"));
      oval(g, 13, 94, 7, 6, "#14161c");
      limb(g, [[18, 104], [34, 105], [52, 100]], 3.4, "#14161c");
      oval(g, 62, 78, 8, 6, "#14161c", -0.2);
      oval(g, 61, 78, 5.6, 4.6, "#ffcf5a", -0.2);
      oval(g, 60, 78, 2, 3.4, "#14161c");
    }
  };

/** 680 x 350, facing left. Shere Khan, low to the ground, with his ears laid back. */
export const TIGER: P = [680, 350];
export const tiger: Draw = (g) => {
  const [hot, mid, low] = ["#ffab3d", "#ee6f1c", "#a8380f"];
  const ink = "#1d090b";
  const cream = "#ffeccb";
  // Tail
  const tail: P[] = [[590, 170], [684, 180], [672, 40], [596, 6], [580, 74]];
  sweep(g, down(g, 40, 200, hot, mid), taper(30, 20), ...tail);
  for (let i = 1; i < 9; i++) oval(g, ...curve(...tail)(i / 9.4), 14, 5.5, ink, [1.3, 0.9, 0.4, 0, -0.4, -0.9, -1.4, -1.9][i - 1]);
  sweep(g, ink, taper(22, 12), curve(...tail)(0.93), curve(...tail)(1));
  // Far legs
  sweep(g, low, taper(60, 34), [292, 210], [250, 270], [250, 290], [214, 322]);
  oval(g, 204, 326, 32, 15, low);
  sweep(g, low, taper(60, 34), [470, 230], [430, 280], [450, 300], [410, 328]);
  oval(g, 398, 332, 30, 13, low);
  const body = new Path2D("M150 116 C190 66 250 52 306 78 C356 100 410 112 456 96 C512 74 574 92 602 146 C624 190 616 244 580 276 C530 300 470 268 420 266 C360 280 290 282 232 264 C176 250 140 190 150 116Z");
  g.fillStyle = down(g, 60, 290, hot, mid, low);
  g.fill(body);
  g.save();
  g.clip(body);
  oval(g, 360, 300, 200, 40, "#f2b878");
  oval(g, 176, 246, 60, 54, cream);
  // Stripes hang from the spine, in pairs, and thin out towards the belly
  for (const [x, y, dx, n, w] of [[232, 66, -30, 118, 17], [262, 62, -22, 150, 20], [298, 72, -14, 96, 15], [324, 84, -8, 160, 21], [360, 98, -4, 104, 15], [388, 104, 2, 146, 20], [424, 104, 8, 96, 15], [452, 96, 10, 150, 20], [492, 84, 20, 90, 15], [524, 84, 34, 136, 20], [560, 98, 40, 110, 17]]) {
    sweep(g, ink, blade(w), [x, y - 8], [x + dx * 0.2 + 12, y + n * 0.4], [x + dx, y + n]);
    if (n > 120) sweep(g, ink, blade(w * 0.6), [x + 15, y + 6], [x + dx * 0.2 + 32, y + n * 0.4], [x + dx + 6, y + n * 0.74]);
  }
  for (const [x, y] of [[330, 268], [392, 262], [448, 258]]) sweep(g, ink, blade(10), [x, y + 22], [x + 6, y], [x + 2, y - 26]);
  g.restore();
  // Haunch and near hind leg
  oval(g, 548, 218, 66, 72, down(g, 140, 290, hot, mid, low), 0.2);
  for (const [y, a] of [[166, 74], [192, 92], [220, 96], [248, 84]]) sweep(g, ink, blade(15), [600, y - 6], [560, y + 12], [600 - a, y - 8]);
  sweep(g, mid, taper(54, 40), [572, 266], [560, 300], [500, 322]);
  sweep(g, hot, taper(40, 38), [540, 326], [510, 328], [478, 328]);
  oval(g, 466, 328, 34, 17, cream);
  for (const x of [446, 460, 474]) limb(g, [[x, 330], [x - 3, 342]], 3.4, ink);
  // Near foreleg, braced
  sweep(g, down(g, 150, 330, hot, mid, mid), taper(94, 48), [236, 176], [226, 250], [180, 270], [128, 318]);
  for (const [x, y] of [[226, 214], [206, 246], [184, 272], [160, 292]]) sweep(g, ink, blade(12), [x + 40, y + 8], [x + 8, y + 12], [x - 24, y - 12]);
  oval(g, 104, 324, 44, 20, cream);
  for (const x of [76, 96, 118]) {
    limb(g, [[x, 326], [x - 6, 340]], 4, ink);
    g.fillStyle = "#fffbe8";
    g.fill(new Path2D(`M${x - 12} 332 L${x - 20} 346 L${x - 4} 338Z`));
  }
  // Head: ears flat, ruff wide
  for (const [x, y, a] of [[52, 84, -0.75], [194, 80, 0.75]]) {
    oval(g, x, y, 25, 15, ink, a);
    oval(g, x, y + 2, 14, 8, cream, a);
  }
  g.fillStyle = cream;
  g.fill(new Path2D("M34 126 C14 150 8 184 22 206 C24 226 48 240 66 238 C90 262 150 264 176 240 C200 240 220 222 224 202 C240 178 236 146 214 122Z"));
  for (const [x, y, u, v] of [[26, 150, 2, 162], [22, 178, -2, 196], [30, 204, 10, 226], [52, 226, 40, 250], [216, 150, 244, 160], [222, 178, 246, 194], [212, 206, 236, 228], [190, 228, 206, 250]]) sweep(g, cream, taper(30, 2), [x, y], [u, v]);
  oval(g, 122, 132, 88, 72, down(g, 62, 200, hot, mid));
  // Pale spectacles above the eyes, and the muzzle
  oval(g, 82, 116, 27, 17, cream, 0.35);
  oval(g, 160, 114, 27, 17, cream, -0.35);
  g.fillStyle = "#4a0a14";
  g.fill(new Path2D("M66 186 C80 240 98 250 116 250 C138 250 158 236 172 184 C140 170 96 170 66 186Z"));
  oval(g, 117, 232, 26, 13, "#a8344a");
  oval(g, 91, 172, 33, 23, cream, -0.12);
  oval(g, 145, 171, 33, 23, cream, 0.12);
  g.fillStyle = down(g, 100, 170, hot, "#ffc56a");
  g.fill(new Path2D("M98 100 C104 124 100 142 92 154 H144 C136 142 132 124 140 100Z"));
  g.fillStyle = "#a8444c";
  g.fill(new Path2D("M94 150 C108 144 128 144 142 150 C138 166 126 170 118 172 C110 170 98 166 94 150Z"));
  limb(g, [[118, 170], [118, 184]], 4, ink);
  g.fillStyle = "#fffbe8";
  for (const [x, y, d] of [[80, 188, 28], [156, 186, 28]]) g.fill(new Path2D(`M${x - 9} ${y} L${x} ${y + d} L${x + 9} ${y}Z`));
  for (const x of [96, 107, 118, 129, 140]) g.fill(new Path2D(`M${x - 5} 188 L${x} 198 L${x + 5} 188Z`));
  for (const [x, d] of [[94, 22], [140, 22]]) g.fill(new Path2D(`M${x - 7} 246 L${x} ${246 - d} L${x + 7} 246Z`));
  // Eyes that burn under a hard brow, and the folds of a snarl
  for (const [x, d] of [[82, 1], [158, -1]] as const) {
    oval(g, x, 131, 20, 13, ink, 0.36 * d);
    oval(g, x, 132, 14.5, 8.6, "#ffe44a", 0.36 * d);
    oval(g, x - 3, 132, 4.6, 6, ink);
    oval(g, x - 6, 129, 2.4, 2.4, "#ffffff");
    sweep(g, ink, blade(14), [x - 28 * d, 104], [x + 2 * d, 108], [x + 24 * d, 132]);
    for (const y of [142, 152]) sweep(g, "#c4600f", blade(5), [x + 12 * d, y], [x + 18 * d, y - 2], [x + 26 * d, y + 8]);
  }
  // The marks of his forehead and cheeks
  for (const [x, y, u, v, w] of [[120, 64, 120, 100, 12], [104, 68, 84, 92, 10], [136, 68, 156, 92, 10], [102, 84, 96, 104, 8], [138, 84, 146, 104, 8]]) sweep(g, ink, blade(w), [x, y], [(x + u) / 2, y + 16], [u, v]);
  for (const d of [-1, 1])
    for (const [a, b, c, e] of [[58, 138, 98, 128], [56, 160, 102, 162], [54, 184, 96, 198], [48, 208, 80, 226]]) sweep(g, ink, blade(12), [121 + d * a, b], [121 + d * (a + c) * 0.5, b + 8], [121 + d * c, e]);
  for (const d of [-1, 1]) for (const [y, v] of [[172, 158], [178, 176], [184, 194]]) limb(g, [[118 + d * 34, y], [118 + d * 74, y - 4], [118 + d * 112, v]], 2.2, "#fffbe8");
};

/** 430 x 290, facing left, for the branch he lies on at 160. Black all over, and marked like watered silk where the light falls. */
export const PANTHER: P = [430, 290];
export const panther: Draw = (g) => {
  const coat = down(g, 34, 150, "#2c3047", "#12131f", "#07070c");
  const silk = "#8b90b0";
  sweep(g, down(g, 100, 290, "#262a40", "#12141f"), taper(24, 15), [372, 120], [446, 150], [350, 210], [412, 276]);
  // Far paw, resting along the branch
  sweep(g, "#12141f", taper(34, 26), [150, 116], [120, 158], [60, 152]);
  oval(g, 50, 152, 20, 12, "#1d2238");
  oval(g, 112, 126, 50, 30, "#0a0a11");
  const body = new Path2D("M112 74 C140 44 192 36 232 54 C262 64 290 44 328 50 C370 58 394 90 388 126 C384 154 356 162 330 162 L140 162 C108 148 98 104 112 74Z");
  g.fillStyle = coat;
  g.fill(body);
  const haunch = new Path2D("M286 118 C290 78 330 66 358 84 C392 106 386 158 344 164 L296 164 C286 150 284 134 286 118Z");
  g.fillStyle = down(g, 66, 160, "#24283c", "#0a0a11");
  g.fill(haunch);
  g.save();
  g.clip(body);
  g.lineCap = "round";
  for (const [x, y, r] of [[158, 82, 15], [196, 70, 14], [178, 118, 13], [214, 104, 15], [236, 72, 12], [250, 112, 14], [272, 80, 14], [304, 72, 14], [312, 110, 15], [340, 80, 14], [350, 118, 15], [370, 94, 11], [214, 138, 10], [280, 140, 10]]) {
    g.strokeStyle = silk;
    g.globalAlpha = 1 - (y - 62) / 120;
    g.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(x, y, r * 1.1, r * 0.82, 0.3, i * 2.09 + 0.3, i * 2.09 + 1.75);
      g.stroke();
    }
  }
  g.restore();
  // Near paw hangs down, at rest
  sweep(g, down(g, 100, 236, "#171926", "#0f1019", "#262a40"), taper(42, 23), [172, 116], [186, 172], [166, 222]);
  oval(g, 163, 229, 17, 14, "#262a40");
  for (const x of [156, 165]) limb(g, [[x, 230], [x - 1, 239]], 2.6, "#090a10");
  sweep(g, "#1d2032", taper(28, 24), [330, 152], [290, 158], [254, 154]);
  oval(g, 246, 155, 18, 11, "#262a40");
  // Head
  for (const x of [44, 112]) {
    oval(g, x, 42, 15, 15, "#262a40");
    oval(g, x + 1, 45, 8, 9, "#6b5570");
  }
  oval(g, 78, 78, 46, 41, down(g, 38, 122, "#2c3047", "#12131f", "#0a0a11"));
  for (const [a, b, c, d] of [[78, 44, 78, 56], [66, 46, 62, 56], [90, 46, 94, 56], [40, 74, 46, 88], [116, 74, 110, 88]]) limb(g, [[a, b], [c, d]], 3.4, silk);
  oval(g, 74, 102, 25, 17, "#3a3f58");
  for (const [x, d] of [[56, 1], [98, -1]] as const) {
    oval(g, x, 78, 14, 9.6, "#07070c", 0.3 * d);
    oval(g, x, 78, 11.4, 7.6, "#ffc93c", 0.3 * d);
    oval(g, x, 77, 7, 4, "#fff0a0", 0.3 * d);
    oval(g, x - 1, 78, 2.8, 7, "#07070c");
  }
  g.fillStyle = "#07070c";
  g.fill(new Path2D("M64 92 H86 C84 101 78 104 75 105 C71 104 66 101 64 92Z"));
  limb(g, [[75, 104], [75, 110]], 3, "#07070c");
  limb(g, [[60, 110], [75, 118], [92, 109]], 3.4, "#07070c");
  for (const d of [-1, 1]) for (const y of [98, 104]) limb(g, [[75 + d * 20, y], [75 + d * 48, y - 6 + (y - 98) * 1.4]], 1.8, "#c4cae4");
};

/** 320 x 350, facing left. Baloo, half asleep, with one claw in the air for the Law. */
export const BEAR: P = [320, 350];
export const bear: Draw = (g) => {
  const [lit, coat, deep] = ["#b9723a", "#7d4524", "#43210f"];
  const pale = "#dba970";
  // Far arm on his knee
  sweep(g, deep, taper(66, 44), [236, 170], [312, 220], [258, 282]);
  const body = new Path2D("M112 124 C64 152 44 210 50 262 C56 322 112 344 176 342 C250 342 300 312 302 252 C304 190 270 134 214 116Z");
  g.fillStyle = down(g, 110, 344, coat, coat, deep);
  g.fill(body);
  comb(g, body, "#a05f31", 56, 140, 304, 340, (x, y) => 1.57 + (x - 176) * -0.006 + Math.sin(y * 0.05) * 0.2, 17, 11, 3.4);
  oval(g, 160, 256, 66, 66, "#9a5a30");
  comb(g, new Path2D("M160 190 A66 66 0 1 0 160.1 190Z"), "#c98850", 96, 196, 226, 322, (x) => 1.57 + (x - 160) * -0.008, 16, 9, 3);
  // The pale crescent that Indian bears wear
  g.strokeStyle = pale;
  g.lineCap = "round";
  g.lineWidth = 11;
  g.stroke(new Path2D("M112 158 C128 184 176 186 200 152"));
  // Feet, soles forward
  for (const [x, a] of [[92, -0.25], [226, 0.25]]) {
    oval(g, x, 312, 45, 33, coat, a);
    oval(g, x, 316, 24, 17, "#d39a68", a);
    for (let i = 0; i < 4; i++) {
      oval(g, x - 27 + i * 18, 294 - (i % 3 ? 4 : 0), 7, 6, "#d39a68");
      limb(g, [[x - 29 + i * 18, 284 - (i % 3 ? 4 : 0)], [x - 31 + i * 19, 276 - (i % 3 ? 4 : 0)]], 4.4, "#f3e6cc");
    }
  }
  // Head
  for (const [x, y] of [[78, 44], [196, 40]]) {
    oval(g, x, y, 25, 25, coat);
    oval(g, x, y + 3, 14, 14, "#c98850");
  }
  const head = new Path2D("M134 22 C82 22 58 58 62 100 C66 146 100 166 140 166 C186 166 216 140 214 94 C212 50 184 22 134 22Z");
  g.fillStyle = down(g, 20, 168, lit, coat, "#5d3019");
  g.fill(head);
  comb(g, head, "#c98850", 70, 30, 214, 84, (x) => 1.57 + (x - 134) * -0.012, 16, 9, 3);
  oval(g, 116, 122, 44, 33, pale);
  oval(g, 112, 116, 34, 20, "#ecc795");
  g.fillStyle = "#1c0f10";
  g.fill(new Path2D("M84 100 C94 92 118 92 128 100 C126 116 114 120 106 121 C98 120 86 114 84 100Z"));
  oval(g, 99, 100, 7, 3, "#7d6a70");
  limb(g, [[106, 120], [106, 130]], 4, "#1c0f10");
  limb(g, [[82, 134], [106, 146], [136, 132]], 4.6, "#1c0f10");
  // Sleepy eyes: heavy lids over a kind look
  for (const x of [88, 154]) {
    oval(g, x, 84, 14, 12, "#1c0f10");
    oval(g, x - 1, 88, 8.5, 7, "#a5622c");
    oval(g, x - 1, 88, 4.6, 5.4, "#1c0f10");
    g.fillStyle = "#96562d";
    g.fill(new Path2D(`M${x - 19} 86 C${x - 15} 62 ${x + 15} 62 ${x + 19} 86 C${x + 8} 81 ${x - 8} 81 ${x - 19} 86Z`));
    limb(g, [[x - 18, 86], [x, 79], [x + 18, 86]], 5, "#1c0f10");
    limb(g, [[x - 13, 58], [x, 51], [x + 13, 57]], 8, "#d89a58");
  }
  // The teaching paw
  sweep(g, down(g, 120, 260, lit, coat), taper(68, 46), [88, 184], [16, 268], [40, 160]);
  oval(g, 41, 138, 33, 31, lit);
  oval(g, 40, 148, 18, 14, "#e5b581");
  for (const [x, y, u, v] of [[18, 126, 8, 106], [33, 116, 29, 92], [50, 116, 53, 93], [64, 128, 74, 110]]) {
    oval(g, x, y, 8, 8, "#e5b581");
    sweep(g, "#f7ecd4", taper(8, 3), [x, y - 6], [u, v]);
  }
};

const SKIN = ["#d98f55", "#a9653a", "#743d22"] as const;
const HAIR = "#1a1117";
/** Mowgli's head, facing right around 0, 0: long dark hair and a bold look. */
const mowgli = (g: G, x: number, y: number, k: number, mood: "bold" | "glad" | "sad", turn = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k, k);
  // A tangle that has never been cut or combed
  for (const [a, b, c, d, e, f, w] of [[-20, -30, -60, -30, -66, 8, 26], [-26, -18, -58, 8, -76, 36, 24], [-24, -6, -48, 24, -62, 58, 24], [-18, 0, -36, 34, -40, 62, 22], [-10, 8, -20, 36, -22, 54, 18]]) sweep(g, HAIR, taper(w, 3), [a, b], [c, d], [e, f]);
  oval(g, -4, -10, 40, 37, HAIR);
  for (const [a, b, c, d] of [[-26, -34, -46, -46], [-2, -38, -14, -53], [-36, -20, -62, -24]]) sweep(g, HAIR, taper(17, 3), [a, b], [c, d]);
  g.fillStyle = down(g, -34, 38, SKIN[0], SKIN[1]);
  g.fill(new Path2D("M-22 -12 C-24 12 -14 32 8 38 C28 38 38 20 37 0 C37 -22 22 -34 6 -34 C-10 -34 -20 -26 -22 -12Z"));
  g.fillStyle = HAIR;
  g.fill(new Path2D("M-26 18 C-36 -18 -22 -48 8 -48 C32 -48 43 -28 39 -6 C35 -16 32 -20 27 -23 L22 -12 L14 -23 L6 -13 L-1 -24 L-9 -8 C-15 -2 -15 10 -18 24Z"));
  for (const [a, b, c, d, e, f] of [[-32, -26, -48, -4, -60, 20], [-20, -38, -34, -10, -46, 38], [-6, -44, -18, -36, -26, -22]]) sweep(g, "#51465f", blade(4.4), [a, b], [c, d], [e, f]);
  for (const [u, w] of [[1, 8], [24, 7]]) {
    if (mood === "sad") {
      limb(g, [[u - w, 2], [u, 9], [u + w, 2]], 5.4, HAIR);
      limb(g, [[u - w, -6], [u, -10], [u + w, u < 9 ? -11 : -6]], 3.4, HAIR);
      continue;
    }
    oval(g, u, 2, w, 7.8, "#fff6e6");
    oval(g, u + 1.6, 2.2, w * 0.76, 7.4, "#1a0d0c");
    oval(g, u + 3.6, -0.6, 2.6, 2.8, "#ffffff");
    limb(g, mood === "bold" ? (u < 9 ? [[u - 10, -13], [u, -12], [u + 9, -7]] : [[u - 7, -7], [u + 1, -12], [u + 9, -13]]) : [[u - 9, -9], [u, -15], [u + 8, -10]], 5, HAIR);
  }
  limb(g, [[15, 6], [20, 14], [14, 16]], 2.8, SKIN[2]);
  limb(g, mood === "sad" ? [[6, 27], [13, 23], [20, 27]] : mood === "glad" ? [[3, 21], [14, 32], [25, 20]] : [[5, 24], [15, 27], [25, 21]], 4, "#3a1013");
  if (mood === "sad") for (const [u, v] of [[27, 14], [29, 24]]) oval(g, u, v, 3.6, 5, "#dff6ff");
  g.restore();
};
/** The strip of spotted deerskin he wears. */
const hide = (g: G, d: string) => {
  const p = new Path2D(d);
  g.fillStyle = "#e3c48c";
  g.fill(p);
  comb(g, p, "#fff4d8", 0, 0, 260, 360, () => 0, 9, 1, 4);
};

/** 160 x 200. The Red Flower, on its own. It stands on 80, 200. */
const FLAME: P = [160, 200];
export const flame: Draw = (g) => {
  for (const [color, k] of [["#d8301a", 1], ["#ff7a1e", 0.78], ["#ffbe3a", 0.55], ["#fff3b8", 0.32]] as const) {
    g.save();
    g.translate(80, 200);
    g.scale(k, k);
    g.fillStyle = color;
    g.fill(new Path2D("M0 0 C-44 -6 -66 -44 -58 -84 C-54 -70 -44 -62 -36 -62 C-48 -100 -30 -140 4 -190 C0 -150 14 -134 28 -120 C32 -134 30 -146 26 -156 C56 -124 70 -84 56 -44 C46 -14 24 0 0 0Z"));
    g.restore();
  }
};

/** 350 x 510, facing right. Mowgli swings the Red Flower, on a branch that ends at 262, 190. */
const TORCH: P = [350, 510];
const torch =
  (burning = true): Draw =>
  (g) => {
    g.translate(182, 10);
    if (burning) flame(g);
    g.translate(-182, 140);
    const [lit, skin, deep] = SKIN;
    // The arm behind him, thrown back
    sweep(g, deep, taper(27, 17), [100, 148], [48, 160], [18, 206]);
    oval(g, 15, 212, 11, 12, deep);
    // Legs, wide apart
    sweep(g, down(g, 220, 350, deep, skin), taper(42, 19), [98, 226], [64, 262], [70, 292], [34, 342]);
    oval(g, 42, 348, 22, 9, skin);
    sweep(g, down(g, 220, 350, skin, lit), taper(44, 21), [128, 226], [188, 250], [166, 290], [170, 342]);
    oval(g, 182, 348, 23, 9, lit);
    // Body, lit from the fire
    const lean = g.createLinearGradient(78, 0, 162, 0);
    lean.addColorStop(0, deep);
    lean.addColorStop(0.5, skin);
    lean.addColorStop(1, "#ffb469");
    g.fillStyle = lean;
    g.fill(new Path2D("M86 142 C96 128 140 122 156 134 C164 162 154 196 154 234 L82 234 C84 200 74 166 86 142Z"));
    limb(g, [[122, 150], [120, 180], [122, 214]], 3, deep);
    hide(g, "M78 216 C104 226 134 226 156 216 C162 236 166 254 170 268 L142 260 L128 278 L112 260 L84 272 C78 252 76 234 78 216Z");
    sweep(g, skin, taper(26, 24), [120, 142], [124, 118]);
    mowgli(g, 124, 78, 1.18, "bold", -0.08);
    // The burning branch, and the arm that holds it out
    sweep(g, "#5a3420", taper(13, 10), [186, 128], [226, 88], [262, 44]);
    sweep(g, down(g, 90, 160, "#ffc27a", lit), taper(29, 20), [146, 148], [190, 156], [212, 104]);
    oval(g, 214, 100, 14, 13, "#ffc27a");
    for (const i of [0, 1, 2]) limb(g, [[206 + i * 7, 92 + i * 5], [215 + i * 7, 100 + i * 5]], 4, skin);
  };

/** 90 x 80. A clay pot of red coals. */
const POT: P = [90, 80];
export const pot: Draw = (g) => {
  g.fillStyle = down(g, 20, 80, "#c4663a", "#8a3d24", "#4a1f18");
  g.fill(new Path2D("M20 24 C-4 40 6 78 45 78 C84 78 94 40 70 24Z"));
  oval(g, 45, 22, 32, 11, "#5a2418");
  oval(g, 45, 21, 25, 7.5, "#ff5a1e");
  for (const [x, y, r] of [[32, 18, 8], [47, 15, 9], [60, 19, 7]]) oval(g, x, y, r, r * 0.75, x === 47 ? "#ffd25a" : "#ff8a2a");
};

/** 170 x 190, facing right. The boy sits, and listens with his whole face. */
const PUPIL: P = [170, 190];
export const pupil: Draw = (g) => {
  const [lit, skin, deep] = SKIN;
  g.fillStyle = down(g, 90, 176, skin, deep);
  g.fill(new Path2D("M52 100 C64 90 96 90 106 102 C112 126 110 146 112 170 L48 170 C52 146 44 124 52 100Z"));
  sweep(g, skin, taper(20, 20), [80, 104], [84, 84]);
  hide(g, "M44 150 C66 158 94 158 114 150 L124 178 L36 178Z");
  sweep(g, deep, taper(30, 18), [98, 166], [168, 146], [120, 180], [84, 180]);
  sweep(g, down(g, 146, 184, lit, skin), taper(30, 18), [62, 166], [4, 148], [48, 182], [92, 180]);
  sweep(g, skin, taper(19, 14), [56, 110], [22, 134], [44, 156]);
  sweep(g, lit, taper(20, 14), [104, 112], [134, 134], [124, 158]);
  mowgli(g, 84, 56, 1, "glad", -0.2);
};

/** 170 x 250, facing right. The boy hangs by both his wrists. */
const CAUGHT: P = [170, 250];
export const caught: Draw = (g) => {
  const [lit, skin, deep] = SKIN;
  sweep(g, deep, taper(21, 14), [66, 118], [16, 92], [16, 16]);
  sweep(g, deep, taper(30, 15), [88, 178], [76, 220], [28, 206], [12, 226]);
  sweep(g, skin, taper(30, 16), [96, 178], [142, 196], [104, 222], [128, 240]);
  g.fillStyle = down(g, 104, 190, skin, deep);
  g.fill(new Path2D("M60 118 C74 106 104 106 116 116 C120 140 112 160 114 184 L70 186 C70 160 58 140 60 118Z"));
  hide(g, "M66 170 C82 178 100 178 116 168 L124 200 L104 194 L90 206 L62 198Z");
  sweep(g, lit, taper(21, 14), [112, 118], [158, 92], [152, 16]);
  mowgli(g, 88, 76, 0.94, "bold", 0.12);
};

/** 150 x 240, facing right. The boy walks away, and does not know what is wet on his face. */
const LEAVING: P = [150, 240];
export const leaving: Draw = (g) => {
  const [lit, skin, deep] = SKIN;
  sweep(g, deep, taper(18, 12), [88, 104], [108, 134], [106, 166]);
  sweep(g, deep, taper(29, 15), [66, 160], [60, 196], [26, 226]);
  oval(g, 30, 232, 14, 6, deep);
  sweep(g, skin, taper(30, 15), [78, 160], [102, 194], [98, 226]);
  oval(g, 105, 232, 15, 6, skin);
  g.fillStyle = down(g, 90, 170, skin, deep);
  g.fill(new Path2D("M50 104 C60 94 88 92 98 102 C102 124 96 144 96 166 L50 168 C52 146 44 124 50 104Z"));
  hide(g, "M46 150 C62 158 82 158 98 150 L106 184 L88 178 L74 190 L44 182Z");
  sweep(g, lit, taper(19, 13), [60, 108], [44, 140], [58, 172]);
  sweep(g, skin, taper(18, 18), [74, 102], [78, 84]);
  mowgli(g, 76, 56, 0.92, "sad", 0.2);
};

/** 100 x 130, facing right. A very small child, who is not afraid. */
const TODDLER: P = [100, 130];
const toddler: Draw = (g) => {
  const [lit, skin, deep] = SKIN;
  sweep(g, deep, taper(16, 12), [54, 76], [80, 76], [86, 58]);
  sweep(g, deep, taper(23, 14), [40, 98], [30, 112], [30, 121]);
  sweep(g, skin, taper(23, 14), [58, 98], [66, 110], [64, 121]);
  for (const [x, c] of [[34, deep], [69, skin]] as const) oval(g, x, 124, 10, 5, c);
  oval(g, 49, 88, 23, 26, down(g, 62, 114, lit, skin));
  sweep(g, lit, taper(16, 12), [32, 78], [12, 86], [12, 62]);
  for (const [a, b, c, d] of [[30, 20, 8, 12], [24, 32, 2, 34], [26, 44, 10, 56], [40, 14, 28, 2]]) sweep(g, HAIR, taper(18, 3), [a, b], [c, d]);
  oval(g, 46, 32, 29, 28, HAIR);
  oval(g, 54, 39, 25, 23, down(g, 14, 62, lit, skin));
  g.fillStyle = HAIR;
  g.fill(new Path2D("M26 44 C22 12 44 6 56 10 C72 12 82 24 79 38 L70 22 L62 30 L54 21 L44 32 L38 28 C34 32 32 38 30 48Z"));
  for (const x of [48, 67]) {
    oval(g, x, 40, 5.4, 6.2, "#1a0d0c");
    oval(g, x + 1.8, 37.6, 2.1, 2.1, "#ffffff");
  }
  g.fillStyle = "#4a1518";
  g.fill(new Path2D("M48 49 C54 52 62 52 68 49 C66 58 51 58 48 49Z"));
};

/** 210 x 290, facing right. A grey langur that swings by one hand. */
const LANGUR: P = [210, 290];
const langur: Draw = (g) => {
  const [fur, dim] = ["#c6cac0", "#7d8a8c"];
  const black = "#1b1b24";
  sweep(g, dim, taper(14, 8), [84, 190], [18, 200], [-10, 290], [60, 276]);
  sweep(g, dim, taper(30, 15), [98, 186], [150, 180], [134, 232], [118, 254]);
  oval(g, 116, 260, 10, 14, black, 0.4);
  sweep(g, fur, taper(30, 15), [92, 190], [56, 208], [82, 236], [76, 262]);
  oval(g, 76, 268, 10, 14, black);
  sweep(g, down(g, 100, 210, fur, dim), (t) => 44 + 14 * Math.sin(Math.PI * t), [92, 112], [82, 150], [96, 184]);
  comb(g, new Path2D("M64 100 H122 V206 H64Z"), "#eef0e4", 70, 112, 116, 204, () => 1.4, 12, 8, 2.6);
  // The arm that holds the vine, and the arm that holds on to something
  sweep(g, fur, taper(26, 16), [82, 112], [36, 74], [62, 18]);
  oval(g, 63, 13, 11, 13, black);
  sweep(g, fur, taper(25, 15), [106, 116], [150, 150], [186, 128]);
  oval(g, 194, 124, 14, 11, black, -0.4);
  // Head: a black face in a white ruff
  oval(g, 118, 78, 38, 37, "#eceade");
  for (let a = 0; a < 6.3; a += 0.21) sweep(g, "#eceade", taper(9, 2), [118 + Math.cos(a) * 32, 78 + Math.sin(a) * 31], [118 + Math.cos(a + 0.1) * 45, 78 + Math.sin(a + 0.1) * 44]);
  for (const x of [80, 154]) oval(g, x, 80, 9, 11, black);
  g.fillStyle = black;
  g.fill(new Path2D("M122 100 C104 112 92 96 93 78 C92 58 112 54 122 64 C132 54 152 58 150 78 C151 98 138 112 122 100Z"));
  oval(g, 123, 94, 17, 13, "#3a3743");
  for (const x of [109, 136]) {
    oval(g, x, 76, 8, 8, "#ffc93c");
    oval(g, x + 2, 76, 4, 5, black);
    oval(g, x + 3.6, 73.6, 1.8, 1.8, "#ffffff");
  }
  g.fillStyle = "#e8e2d2";
  g.fill(new Path2D("M112 96 C119 94 128 94 135 96 C132 106 115 106 112 96Z"));
};

/** 230 x 150, facing right. The boy goes on all fours, as his brothers do. */
const CREEPING: P = [230, 150];
const creeping: Draw = (g) => {
  const [lit, skin, deep] = SKIN;
  sweep(g, deep, taper(19, 12), [150, 82], [184, 104], [180, 140]);
  sweep(g, deep, taper(30, 14), [66, 88], [104, 126], [62, 142], [30, 134]);
  g.fillStyle = down(g, 56, 116, skin, deep);
  g.fill(new Path2D("M42 76 C64 54 120 66 156 60 C172 68 172 92 156 100 C124 108 92 104 66 114 C46 112 36 94 42 76Z"));
  hide(g, "M38 72 C52 60 74 62 86 66 L82 110 L58 118 L38 104Z");
  sweep(g, skin, taper(33, 15), [58, 90], [86, 142], [40, 150], [10, 140]);
  sweep(g, lit, taper(21, 13), [148, 80], [128, 112], [152, 142]);
  mowgli(g, 178, 54, 0.9, "bold", 0.08);
};

/** 220 x 165, facing left. A white bull with a hump, and very fat. */
const BULL: P = [220, 165];
const bull: Draw = (g) => {
  const [coat, dim] = ["#e6dac4", "#97897c"];
  for (const x of [92, 176]) limb(g, [[x, 112], [x + 4, 154]], 15, dim);
  sweep(g, dim, taper(8, 4), [200, 62], [224, 92], [210, 128]);
  oval(g, 209, 134, 6, 11, "#3a2c2c");
  const body = new Path2D("M48 62 C56 44 70 46 82 36 C90 14 112 14 120 42 C146 38 178 40 200 56 C216 76 214 106 198 122 C164 140 112 138 84 126 C60 116 48 90 48 62Z");
  g.fillStyle = down(g, 20, 136, "#fff8e8", coat, dim);
  g.fill(body);
  comb(g, body, "#fff8e8", 96, 60, 204, 104, () => 0.3, 15, 9, 2.6);
  for (const x of [74, 194]) {
    limb(g, [[x, 112], [x - 3, 152]], 17, coat);
    oval(g, x - 4, 158, 11, 5, "#3a2c2c");
  }
  // A long face, a soft ear, and horns like a new moon
  sweep(g, "#5b4640", taper(10, 3), [32, 50], [8, 34], [20, 8]);
  sweep(g, "#5b4640", taper(10, 3), [52, 46], [68, 28], [54, 6]);
  oval(g, 66, 62, 15, 7, dim, 0.4);
  sweep(g, down(g, 40, 110, coat, coat, dim), taper(42, 25), [46, 60], [32, 76], [20, 98]);
  oval(g, 17, 101, 13, 10, "#b08d84");
  oval(g, 11, 100, 2.6, 3, "#2c1a1a");
  oval(g, 34, 68, 6, 6.4, "#1a0d0c");
  oval(g, 32, 66, 2, 2, "#ffffff");
};

/** 332 x 292. A cave among broken rocks, lit from its right. */
const CAVE: P = [332, 292];
export const cave: Draw = (g) => {
  g.scale(0.86, 0.93);
  const rock = g.createLinearGradient(40, 40, 340, 0);
  rock.addColorStop(0, "#1b2a2d");
  rock.addColorStop(1, "#4a5c5a");
  g.fillStyle = rock;
  g.fill(new Path2D("M0 312 V118 L26 84 L70 70 L92 30 L148 6 L214 16 L250 8 L292 44 L304 88 L346 112 L356 168 L380 206 L384 312Z"));
  g.fillStyle = "#566a64";
  for (const p of ["M92 30 L148 6 L214 16 L196 44 L120 52Z", "M250 8 L292 44 L304 88 L262 70 L232 40Z", "M304 88 L346 112 L356 168 L330 150Z", "M0 118 L26 84 L70 70 L56 104 L20 140Z"]) g.fill(new Path2D(p));
  g.fillStyle = "#dba552";
  for (const p of ["M148 6 L214 16 L250 8 L292 44 L304 88 L286 52 L248 20 L212 28Z", "M304 88 L346 112 L356 168 L380 206 L384 312 L370 214 L346 176 L336 122Z"]) g.fill(new Path2D(p));
  for (const p of ["M92 30 L104 58 L76 92", "M214 16 L226 48 L252 74", "M304 88 L300 118", "M356 168 L342 186"]) {
    g.strokeStyle = "#0c1719";
    g.lineWidth = 7;
    g.stroke(new Path2D(p));
  }
  g.fillStyle = down(g, 90, 312, "#0c080c", "#34181a", "#7a4026");
  g.fill(new Path2D("M20 312 L18 220 L44 150 L96 104 L160 88 L226 92 L282 124 L318 186 L336 312Z"));
};

/** 590 x 330. The Council Rock, with moonlight on its shoulders. */
const CRAG: P = [590, 330];
export const crag: Draw = (g) => {
  g.fillStyle = down(g, 0, 330, "#2f3d3b", "#182626", "#0c1617");
  g.fill(new Path2D("M0 330 C6 280 30 246 60 232 C54 186 78 156 116 146 C108 100 122 44 152 22 C196 0 306 0 336 20 C362 46 366 92 362 132 C414 130 456 156 462 202 C520 208 566 256 590 330Z"));
  g.fillStyle = "#e0a552";
  for (const p of ["M152 22 C196 0 306 0 336 20 C290 14 200 16 146 32Z", "M336 20 C362 46 366 92 362 132 C356 100 350 60 326 26Z", "M362 132 C414 130 456 156 462 202 C444 168 408 146 360 144Z", "M462 202 C520 208 566 256 590 330 C558 264 516 224 462 214Z", "M60 232 C54 186 78 156 116 146 C92 162 74 192 72 230Z", "M116 146 C108 100 122 44 152 22 C130 60 124 104 126 146Z"]) g.fill(new Path2D(p));
  for (const p of ["M206 30 C190 84 210 134 186 196 C180 246 196 290 186 330", "M360 146 C336 196 348 240 330 330", "M126 146 C156 156 176 154 194 148", "M72 230 C96 246 140 242 184 230", "M462 214 C432 244 438 290 424 330", "M270 90 C290 130 280 180 300 220"]) {
    g.strokeStyle = "#060c0d";
    g.lineWidth = 7;
    g.stroke(new Path2D(p));
  }
};

/** 380 x 240. A dead city of domes, with trees in its halls. */
const RUINS: P = [380, 240];
const ruins =
  (lit = "#d8b878", wall = "#6f8a72", deep = "#2c4a46"): Draw =>
  (g) => {
    const stone = down(g, 20, 240, lit, wall, deep);
    const dome = (x: number, y: number, r: number) => {
      g.fillStyle = stone;
      g.fill(new Path2D(`M${x - r} ${y} C${x - r * 1.35} ${y - r * 0.9} ${x - r * 0.4} ${y - r * 1.2} ${x} ${y - r * 1.7} C${x + r * 0.4} ${y - r * 1.2} ${x + r * 1.35} ${y - r * 0.9} ${x + r} ${y}Z`));
      g.fillRect(x - r * 1.25, y, r * 2.5, r * 0.22);
      for (const d of [-1, -0.36, 0.36, 1]) g.fillRect(x + d * r * 0.86 - r * 0.09, y, r * 0.18, r * 1.2);
      g.fillRect(x - r * 1.2, y + r * 1.1, r * 2.4, r * 0.3);
    };
    dome(190, 84, 46);
    dome(78, 126, 26);
    dome(302, 118, 28);
    g.fillStyle = stone;
    g.fill(new Path2D("M8 240 V176 L22 168 L36 178 L44 162 H112 V146 H262 V158 H336 L342 176 L356 170 L374 204 V240Z"));
    g.fillStyle = deep;
    for (const [x, y, r] of [[70, 200, 12], [128, 192, 14], [164, 192, 14], [200, 192, 14], [236, 192, 14], [292, 198, 13], [330, 206, 11]]) g.fill(new Path2D(`M${x - r} 240 V${y} C${x - r} ${y - r} ${x} ${y - r} ${x} ${y - r * 1.5} C${x} ${y - r} ${x + r} ${y - r} ${x + r} ${y} V240Z`));
    // A fig tree has taken the last tower
    limb(g, [[352, 176], [350, 140], [360, 116]], 7, deep);
    for (const [x, y, r] of [[346, 104, 20], [366, 96, 18], [356, 82, 18], [22, 156, 15], [10, 166, 12]]) oval(g, x, y, r, r * 0.8, deep);
  };

/** 220 x 170. A village at night: thatched roofs, and a lamp in every door. */
export const VILLAGE: P = [220, 170];
export const village: Draw = (g) => {
  for (const [x, y, k] of [[150, 14, 0.62], [22, 26, 0.7], [98, 66, 0.94]]) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.fillStyle = down(g, 44, 108, "#8a5a3c", "#5a3528");
    g.fillRect(12, 46, 88, 60);
    g.fillStyle = "#ffe08a";
    g.fill(new Path2D("M46 106 V72 C46 62 68 62 68 72 V106Z"));
    g.fillStyle = "#ffb84a";
    g.fillRect(22, 66, 12, 13);
    g.fillRect(80, 66, 12, 13);
    g.fillStyle = down(g, 0, 58, "#d2ab66", "#7a5630");
    g.fill(new Path2D("M56 0 C36 14 14 36 -4 56 C36 62 76 62 116 56 C98 36 76 14 56 0Z"));
    for (let i = -4; i < 5; i++) limb(g, [[56 + i * 2, 6], [56 + i * 12.4, 55]], 2.4, "#5f4228");
    g.restore();
  }
};

/** Moonlight along the edges of a figure that face it: `dx` and `dy` point away from the moon. */
const rim =
  (draw: Draw, [w, h]: P, k: number, color: string, dx: number, dy: number): Draw =>
  (g) => {
    const [body, edge] = [0, 1].map(() => {
      const c = document.createElement("canvas");
      c.width = w * k;
      c.height = h * k;
      return c.getContext("2d")!;
    });
    body.scale(k, k);
    draw(body);
    edge.drawImage(body.canvas, 0, 0);
    edge.globalCompositeOperation = "destination-out";
    edge.drawImage(body.canvas, dx, dy);
    edge.globalCompositeOperation = "source-in";
    edge.fillStyle = color;
    edge.fillRect(0, 0, w * k, h * k);
    g.drawImage(body.canvas, 0, 0);
    g.globalAlpha = 0.72;
    g.drawImage(edge.canvas, 0, 0);
    g.globalAlpha = 1;
  };

/** The moon, and the fire in the boy's hand. All the light in the picture comes from these two. */
const MOON = [1296, 196, 334] as const;
const FIRE = [1252, 636] as const;
const lamplight = (c: RGB, x: number, y: number, dark: number): RGB => {
  const moon = Math.max(0, 1 - Math.hypot(x - MOON[0], y - MOON[1]) / 950);
  const fire = Math.exp(-(Math.hypot(x - FIRE[0], y - FIRE[1]) ** 2) / 9e4);
  return [c[0] * (dark + moon * 0.34 + fire * 0.5), c[1] * (dark * 1.08 + moon * 0.3 + fire * 0.18), c[2] * (dark * 1.2 + moon * 0.18)].map((k) => Math.min(1, k)) as RGB;
};

/** Bagheera low on the ground, without the paw and the tail that hang down from his branch. */
const crouched: Draw = (g) => within(g, "M0 0 H430 V172 H0Z", () => panther(g));
const CROUCHED: P = [430, 172];

/** Where somebody comes in, if that is not their place in the finished picture. */
const enters = (cue: string, x: number, y: number, size = 1): Deed => ({ cue, over: 0.01, to: [x, y], size });
const still: Live = () => [0, 0];
/** Things run 1.7 seconds apart. What swings together takes that long, or half of it, so that it stays together. */
const [SWING, SWAY] = [0.85, 1.7];

/** The hills of Seeonee, one night and many years. */
export const jungleScene: Scene = {
  paint() {
    const s = new Sheet(41);
    const night = "#070f12";
    /** Paints a figure loosely, and its face with small letters. */
    const place = (draw: Draw, size: P, k: number, x: number, y: number, part: number, z: number, o: { face?: [number, number, number, number]; flip?: boolean; dark?: number; step?: number; small?: number; edge?: string; away?: P } = {}) => {
      const [w, h] = [size[0] * k, size[1] * k];
      const [dx, dy] = o.away ?? [x + w / 2 < MOON[0] ? -4 : 4, 5];
      const lit = rim(draw, size, k, o.edge ?? "#ffd592", o.flip ? -dx : dx, dy);
      const step = o.step ?? 4.7;
      const color = (c: RGB, u: number, v: number) => lamplight(c, x + u * w, y + v * h, o.dark ?? 0.46);
      const [a, b, c, d] = (o.face ?? [0, 0, 0, 0]).map((n) => n * k);
      const rest: Draw = (g) => (lit(g), g.clearRect(a + 9, b + 9, c - 18, d - 18));
      letterize(s, o.face ? rest : lit, { x, y, w, h, part, z, step, size: step * 2.2, sway: 0.1, outline: night, flip: o.flip, color });
      if (!o.face) return;
      const left = o.flip ? w - a - c : a;
      letterize(s, (g) => (g.translate(-a, -b), lit(g)), { x: x + left, y: y + b, w: c, h: d, part, z: z + 0.04, step: o.small ?? 4, size: (o.small ?? 4) * 2.2, sway: 0.1, fine: true, flip: o.flip, outline: night, color: (q, u, v) => color(q, (left + u * c) / w, (b + v * d) / h) });
    };
    /** Eyes that shine in the dark, and dim now and then. */
    const eyes = (x: number, y: number, part: number, z: number, color: string, size = 9) => {
      for (let i = 0; i < 6; i++) s.add({ x: x + s.soft() * 5, y: y + s.soft() * 3, z: z - 0.01, size: size * 1.5, rot: s.r() * 6, color: hex("#0a0c10"), part, sway: 0 });
      for (let i = 0; i < 5; i++) s.add({ x: x + s.soft() * 1.5, y: y + s.soft(), z, size, rot: s.r() * 6, color: hex(color), alpha: i > 2 ? 0.55 : 1, part, glow: 0.2, flow: [0.1, 0], speed: i > 2 ? 0 : 0.16, sway: 0 });
    };
    /** Light that spills into the air around a flame. */
    const halo = (x: number, y: number, r: number, n: number, part: number, z: number) => {
      for (let i = 0; i < n; i++) {
        const [a, d] = [s.r() * 7, s.r() ** 0.8];
        s.add({ x: x + Math.cos(a) * d * r, y: y + Math.sin(a) * d * r, z, size: s.range(16, 26), rot: s.r() * 6, color: ramp("#ffd070", "#f08a30", "#8a3420")(d), alpha: 0.3 * (1.05 - d), part, glow: 0.8, sway: 0.6 });
      }
    };
    /** Grass at the feet of things, so that they stand in it. */
    const tuft = (part: number, x0: number, x1: number, y: number, n: number, z: number, tall = 34) => {
      for (let i = 0; i < n; i++) {
        const [x, h, d] = [s.range(x0, x1), s.range(0.4, 1) * tall, s.soft() * 9];
        const foot = y + Math.sin(x * 0.03) * 5 + s.r() * 12;
        for (let j = 0; j < 3; j++) s.add({ x: x + d * j * j * 0.4, y: foot - (j * h) / 3, z, size: 17 - j * 3, rot: Math.PI / 2 + d * 0.05 * j, color: lamplight(ramp("#1c3a22", "#5c8038", "#a8b04c")(j / 2.6 + s.soft() * 0.2), x, y, 0.42), part, sway: 0.2 + j * 0.3 });
      }
    };
    skyLetters(s, "jungle", -150, 700, 34);

    // The moon, amber through the haze
    const [mx, my, mr] = MOON;
    const amber = ramp("#ffe9a8", "#ffd070", "#fbae45", "#ee8a30", "#cf6424");
    const sea = (u: number, v: number) => Math.max(0, Math.sin(u * 0.019 + 1.3) * Math.cos(v * 0.024 - 0.6) + Math.sin(u * 0.011 - v * 0.017) * 0.7 - 0.3) * 0.36;
    for (const [gap, size, z] of [[22, 40, -5.5], [11.4, 18.5, -5.4]])
      for (let q = mr; q > 0; q -= gap)
        for (let a = 0; a < 6.28; a += (size * 0.74) / q) {
          const [u, v] = [Math.cos(a) * q, Math.sin(a) * q];
          s.add({ x: mx + u, y: my + v, z, size, rot: a + Math.PI / 2, color: amber((q / mr) ** 2 * 0.5 + 0.12 + v / 1300 + sea(u, v) + s.soft() * 0.08), part: SCENERY, sway: 0.04 });
        }
    for (let q = mr + 18; q < mr + 270; q += 28)
      for (let a = 0; a < 6.28; a += 25 / q) s.add({ x: mx + Math.cos(a) * q, y: my + Math.sin(a) * q, z: -5.6, size: 23, rot: a + Math.PI / 2, color: ramp("#f0a040", "#8f9a50", "#2f6a50")((q - mr) / 270), alpha: 0.42 * (1 - (q - mr) / 285), part: SCENERY, glow: 0.5 });

    // Hill behind hill, with mist lying between them
    for (let l = 0; l < 3; l++)
      for (let x = 620; x < 1980; x += 14) {
        const near = Math.exp(-(((x - mx) / 420) ** 2));
        const h = 470 + l * 92 - Math.sin(x * 0.0042 + l * 2.1) * 34 - Math.sin(x * 0.013 + l) * 12 - Math.abs(Math.sin(x * 0.045 + l * 1.7)) * 16;
        for (let y = h; y < h + 125; y += 17) s.add({ x: x + s.soft() * 5, y: y + s.soft() * 4, z: -4.8 + l * 0.35, size: 21, rot: s.soft() * 0.6, color: ramp(["#47735a", "#275648", "#143a36"][l], ["#e0a552", "#8f8a4a", "#3d6a48"][l])(near * 0.8 * (1 - (y - h) / 220) + s.soft() * 0.1), alpha: Math.max(0.05, 0.9 - (y - h) / 145), part: SCENERY, sway: 0.12 });
      }
    letterize(s, (g) => (g.scale(0.8, 0.8), ruins()(g)), { x: 724, y: 322, w: RUINS[0] * 0.8, h: RUINS[1] * 0.8, part: SCENERY, z: -3.7, step: 5, size: 10.5, sway: 0.03, alpha: 0.8 });
    for (let i = 0; i < 210; i++) s.add({ x: s.range(640, 1980), y: 520 + s.soft() * 66, z: -3.3, size: s.range(20, 36), color: ramp("#d0a860", "#7fa67c")(s.r()), alpha: 0.2, part: SCENERY, flow: [150, 0], speed: 0.03, sway: 0.4 });
    for (const [y, x0, x1] of [[352, 900, 1420], [402, 1120, 1720], [446, 960, 1660]]) strand(s, curve([x0, y + 14], [(x0 + x1) / 2 - 90, y - 16], [(x0 + x1) / 2 + 90, y + 22], [x1, y - 6]), { part: SCENERY, c: ramp("#ffe2a0", "#fff6d8"), n: 44, size: [26, 40], z: -3.2, width: (t) => 24 * Math.sin(Math.PI * t), flow: 150, speed: 0.04, alpha: 0.26 });

    // The forest floor, with a pool of moonlight in the ring of the pack
    const floor = ramp("#8a9a50", "#557038", "#2f4c2e", "#16281f");
    for (let r = 0; r < 20; r++) {
      const t = r / 19;
      for (let x = 600; x < 2000; x += 14 + t * 12) {
        const y = 720 + t * 380 + s.soft() * 16 - Math.sin(x * 0.006) * 14 * (1 - t);
        s.add({ x: x + s.soft() * 8, y, z: -2.6 + t * 2.8, size: 19 + t * 14, rot: -1.5 + s.soft() * 0.7, color: lamplight(floor(0.08 + t * 0.95 + Math.abs(x - mx) / 1200 + s.soft() * 0.2), x, y, 0.5), alpha: 0.4, part: SCENERY, sway: 0.25 });
      }
    }

    // The banyan: a trunk made of many roots, one long branch, and ropes that hang from it
    const wood = ramp("#0b1413", "#28332b", "#6a553a", "#d39a50");
    for (let k = 0; k < 14; k++) {
      const x = 1722 + k * 16;
      const [a, b, c] = [s.range(-34, 26), s.range(-34, 26), s.range(-20, 20)];
      const root = curve([x + 60, -160], [x - 20 + a * 2, 180], [x + a, 420], [x + b * 2, 620], [x - 76 + k * 5 + c, 880]);
      strand(s, root, { part: SCENERY, c: () => wood(0.1 + s.soft() * 0.1), n: 38, size: [36, 50], alpha: 0.7, z: -1.82, width: () => 8 });
      const light = Math.max(0.2, 0.8 - k * 0.05);
      strand(s, (t) => [root(t)[0] - 5, root(t)[1]], { part: SCENERY, c: (t) => wood(light * 0.76 + t * 0.2), n: 70, size: [15, 23], z: -1.75, width: () => 5 });
    }
    for (let k = 0; k < 9; k++) strand(s, curve([1860, 212 + k * 5], [1660, 158 + k * 5], [1510, 206 + k * 3], [1384, 120 + k * 1.2]), { part: SCENERY, c: (t) => wood(t * 0.24 + (k < 3 ? 0.68 - k * 0.14 : 0.1)), n: 80, size: [13, 20], z: -1.5, width: () => 3 });
    for (let k = 0; k < 18; k++) {
      const x = 1420 + k * 26 + s.soft() * 12;
      const long = s.range(60, 210) + (k > 11 && k % 2 ? 330 : 0);
      strand(s, (t) => [x + Math.sin(t * 4 + k) * 6, 178 + t * long], { part: SCENERY, c: (t) => wood(0.08 + t * 0.4), n: Math.round(long / 6.5), size: [9, 14], z: -2.7, width: () => 1.6 });
    }
    const tips = Array.from({ length: 144 }, (_, i) => {
      if (i < 34) return { x: s.range(640, 930), y: -140 + s.r() * s.r() * 120 };
      if (i < 42) return { x: s.range(1372, 1440), y: s.range(92, 136) };
      const x = s.range(1090, 1990);
      return { x, y: -160 + s.r() * (50 + Math.max(0, x - 1150) * 0.24) };
    });
    canopy(s, tips, ramp("#050d0c", "#0b1f1a", "#17382a", "#3c5c34", "#c99a48"), 11, 58, [18, 31], SCENERY, -1.3);

    // 0: the cave of the wolves, a mother, her cubs, and a stranger
    room(s, 0, 0, { color: "#1c2826", bare: true }, den);
    s.name(0, "Wolf", {
      from: [-30, 90],
      live: breathe,
      then: [
        { cue: "looked", over: 0.9, turn: -0.08 },
        { cue: "afraid", over: 1.2, turn: 0 },
        { cue: "roar", over: 0.6, turn: -0.06 },
        { cue: "stood up", over: 1.1, to: [70, -14], turn: -0.05, size: 1.1 },
        { cue: "hunt you", over: 0.6, to: [128, -22], turn: 0.05 },
        { cue: "named", over: 1.6, to: [0, 0], turn: 0, size: 1 },
      ],
    });
    place(wolf("#7dff9a"), WOLF, 0.9, 720, 596, 0, -0.5, { flip: true, dark: 0.56, face: [0, 0, 106, 118] });
    eyes(922, 662, 0, -0.4, "#1fd948", 10);
    s.name(0, "child", {
      from: [170, 0],
      live: hop(9, 0.32),
      after: breathe,
      then: [
        enters("child", 200, 10),
        { cue: "walked", over: 1.9, to: [0, 0] },
        { cue: "not afraid", live: breathe },
        { cue: "pushed", over: 1.5, to: [-146, 12], live: hop(8, 0.3) },
        { cue: "laughed", live: hop(18, 0.26, 0.1) },
        { cue: "roar", live: breathe },
        { cue: "named", over: 1.6, to: [0, 0], live: hop(8, 0.32) },
        { cue: "Mowgli", live: hop(12, 0.5) },
      ],
    });
    place(toddler, TODDLER, 0.84, 940, 682, 0, -0.3, { step: 4.6, dark: 0.8, face: [10, 0, 80, 66] });
    s.name(0, "cave", { outside: true, then: [{ cue: "shook", live: tremble(5) }, { cue: "Shere", live: still }] });
    letterize(s, cave, { x: 712, y: 498, w: CAVE[0], h: CAVE[1], part: 0, z: -1.2, step: 6.6, size: 15, sway: 0.04, outline: night });
    s.name(0, "cubs", { from: [70, -30], live: rock(2.4, 3, 2, 0.05), then: [{ cue: "laughed", live: hop(10, 0.3, 0.08) }, { cue: "roar", live: tremble(1.6) }, { cue: "ours", live: breathe }] });
    place(sitter(false, "#7a6a5c", "#b8a68c", "#efe2c4"), SITTER, 0.42, 730, 688, 0, -0.4, { step: 4.4, small: 3.5, flip: true, dark: 0.6, face: [0, 16, 124, 104] });
    // Shere Khan comes to the mouth of the cave, and has to go away again.
    s.name(0, "Shere", {
      passing: true,
      from: [440, 0],
      live: rock(2.6, 7, 3, 0.014),
      then: [
        { cue: "lame", over: 0.5, to: [-10, -20], turn: 0.05, size: 1.2 },
        { cue: "hunted", over: 1.4, to: [-56, 0], turn: 0, size: 1 },
        { cue: "mine", over: 0.5, to: [-116, -40], turn: 0.08, size: 1.1 },
        { cue: "stood up", over: 1.4, to: [-10, 0], turn: 0, size: 1 },
        { cue: "ours", over: 1.6, to: [60, 0] },
        { cue: "One day", over: 2.6, to: [560, 0], live: hop(12, 0.3, 0.03) },
        { cue: "hunt you", over: 1.6, gone: 1 },
      ],
    });
    place(tiger, TIGER, 0.72, 1100, 552, 0, -0.2, { face: [0, 50, 250, 216], away: [4, 5], dark: 0.7, step: 5.2, small: 4.4 });
    s.name(0, "burned", { passing: true, live: rock(0.7, 1, 1, 0.2, 0.2), then: [{ cue: "One day", over: 1, gone: 1 }] });
    for (let i = 0; i < 46; i++) s.add({ x: 996 + s.soft() * 22, y: 641 + s.soft() * 17, z: -0.1, size: s.range(9, 17), rot: s.r() * 6, color: ramp("#e6ffd0", "#3cff62", "#0f9a3a")(s.r()), alpha: 0.8, part: 0, glow: 0.7 });
    s.rest(0);
    tuft(0, 706, 1060, 794, 60, -0.2);

    // 1: the Council Rock, Akela, and the pack below him
    s.name(1, "Akela", { from: [-300, 250], live: breathe, then: [{ cue: "full moon", over: 1, turn: -0.08, size: 1.08 }, { cue: "Below", over: 1.2, turn: 0, size: 1 }, { cue: "Who", over: 0.8, turn: 0.1 }, { cue: "stay", over: 1.2, turn: -0.06, size: 1.06 }] });
    place(sitter(true, "#2f3b49", "#74838f", "#e8d9b4"), SITTER, 0.92, 1190, 188, 1, -2.2, { face: [20, 0, 130, 100], away: [5, 4], edge: "#ffe6ae", step: 4.6 });
    s.name(1, "great", { from: [0, 160] });
    letterize(s, crag, { x: 1030, y: 404, w: CRAG[0], h: CRAG[1], part: 1, z: -2.5, step: 7.4, size: 17, sway: 0.03, outline: night });
    const pack: [number, number, number, boolean, string][] = [[1056, 442, 0.52, true, "the pack"], [1412, 412, 0.54, false, "wolves"], [1508, 488, 0.5, false, "wolves"], [1376, 578, 0.42, false, "wolves"]];
    const angry = (x: number) => [{ cue: "growled", over: 0.6, to: [x, 12] as P, live: tremble(2.4) }, { cue: "Then", over: 1.4, to: [0, 0] as P, live: breathe }];
    s.name(1, "the pack", { from: [-220, 160], live: breathe, then: angry(26) });
    s.name(1, "wolves", { from: [300, 90], live: breathe, then: angry(-30) });
    for (const [x, y, k, flip, cue] of pack) {
      s.name(1, cue);
      place(sitter(false, "#1d2832", "#33424c", "#6f7a74"), SITTER, k, x, y, 1, -2, { step: 3.8, flip, dark: 0.34 });
      eyes(x + (flip ? SITTER[0] - 61 : 61) * k, y + 78 * k, 1, -1.9, "#ffd24a", 11);
    }
    // Those who step into the ring that night, and are gone in the morning
    s.name(1, "new cub", { passing: true, from: [-200, 0], live: hop(8, 0.34), then: [{ cue: "seen", live: hop(16, 0.3, 0.09) }, { cue: "When", over: 1.8, to: [-260, 0], gone: 1 }] });
    place(sitter(false, "#7a6a5c", "#b8a68c", "#efe2c4"), SITTER, 0.36, 1216, 712, 1, -1.6, { step: 4, flip: true, dark: 0.7 });
    s.name(1, "Mowgli", { passing: true, from: [-260, 0], live: hop(8, 0.34), then: [{ cue: "pushed", over: 0.8, to: [54, 4] }, { cue: "growled", live: breathe }, { cue: "Mowgli could", live: hop(24, 0.32, 0.1) }, { cue: "stay", over: 5, gone: 1 }] });
    place(toddler, TODDLER, 0.96, 1212, 682, 1, -1.5, { step: 4.4, dark: 0.86, face: [10, 0, 80, 66] });
    s.name(1, "old Baloo", { passing: true, from: [320, 0], live: rock(3, 3, 2, 0.05), then: [{ cue: "Bagheera", over: 1.6, to: [70, 0] }, { cue: "stay", over: 5, gone: 1 }] });
    place(bear, BEAR, 0.64, 1440, 584, 1, -1.7, { face: [0, 14, 224, 174], step: 4.8, small: 4 });
    s.name(1, "Bagheera", { passing: true, from: [440, -520], live: rock(3.4, 3, 1, 0.012, 0.008), then: [{ cue: "offered", over: 0.9, to: [26, 0], turn: 0.05 }, { cue: "stay", over: 5, gone: 1 }] });
    place(crouched, CROUCHED, 0.66, 936, 696, 1, -1.4, { face: [24, 24, 110, 106], flip: true, dark: 0.8, step: 4.6, small: 3.6 });
    s.name(1, "fat bull", { passing: true, from: [360, 20], live: rock(2, 3, 2, 0.02), then: [{ cue: "stay", over: 5, gone: 1 }] });
    place(bull, BULL, 0.92, 1368, 676, 1, -1.45, { dark: 0.62, face: [0, 0, 84, 116] });
    s.rest(1);
    tuft(1, 1040, 1640, 736, 90, -1.8, 46);

    // 2: Bagheera on the branch, Baloo at the root, and the boy between them
    s.name(2, "branch", {
      from: [260, -20],
      live: rock(6, 0, 1.5, 0.008, 0.008),
      then: [
        enters("branch", 190, -16),
        { cue: "lay", over: 1.4, to: [0, 0] },
        { cue: "marks", over: 1.4, size: 1.07 },
        { cue: "taught", over: 1.4, size: 1, turn: 0.03 },
        // He goes down to hunt, and comes back to his branch.
        { cue: "hunt", over: 1.1, to: [-420, 600], turn: 0 },
        { cue: "Below", over: 1.6, to: [0, 0] },
        { cue: "one blood", over: 1, turn: 0.04 },
      ],
    });
    place(panther, PANTHER, 1, 1440, 22, 2, -0.9, { face: [24, 24, 110, 106], away: [5, 4], dark: 0.74, step: 4.8 });
    for (const x of [1496, 1538]) eyes(x, 100, 2, -0.8, "#ffd040", 9);
    s.name(2, "marks", { passing: true, from: [-160, 0], live: rock(3, 24, 0, 0), then: [{ cue: "taught", over: 1.6, gone: 1 }] });
    for (let i = 0; i < 130; i++) s.add({ x: s.range(1580, 1830), y: 104 + s.soft() * 48, z: -0.7, size: s.range(8, 14), rot: 0.3 + s.soft() * 0.6, color: ramp("#8b90b0", "#dfe6ff", "#ffffff")(s.r()), alpha: 0.8, part: 2, flow: [90, 8], speed: 0.5, glow: 0.5 });
    s.name(2, "boy", {
      passing: true,
      from: [-160, 60],
      live: rock(1.7, 7, 4, 0.08),
      then: [enters("boy", 0, 190), { cue: "climb", over: 1.4, to: [0, -60] }, { cue: "to swim", over: 0.9, to: [-150, 330], turn: 1.3 }, { cue: "swim", over: 0.7, gone: 1 }],
    });
    place(caught, CAUGHT, 0.82, 1462, 330, 2, -0.6, { face: [40, 20, 96, 100], dark: 0.7 });
    s.name(2, "swim", {
      passing: true,
      from: [120, -40],
      live: rock(1.7, 4, 6, 0.05),
      then: [{ cue: "and to hunt", over: 1.2, to: [-110, 0] }, { cue: "without", over: 1.6, to: [-60, -10], live: hop(5, 0.42, 0.03) }, { cue: "Below", over: 1.4, to: [40, -10], gone: 1 }],
    });
    place(creeping, CREEPING, 0.92, 1300, 694, 2, -0.2, { face: [130, 0, 96, 100], dark: 0.72 });
    s.name(2, "to swim", { passing: true, live: rock(3.4, 6, 1.5), then: [{ cue: "hunt", over: 1.2, gone: 1 }] });
    for (let r = 0; r < 9; r++)
      for (let x = -1; x < 1; x += 0.055) {
        const [t, half] = [r / 8, Math.sqrt(1 - ((r - 4) / 4.6) ** 2) * 230];
        const crest = Math.sin(x * 9 + r * 1.9) > 0.7;
        s.add({ x: 1390 + x * half + s.soft() * 8, y: 778 + r * 11 + Math.sin(x * 8 + r) * 3, z: 0.1 + t * 0.1, size: 18 + t * 5, rot: s.soft() * 0.16, color: crest ? hex("#d6f6ff") : ramp("#6fc3d8", "#2f7fa8", "#174a72")(t + s.soft() * 0.12), alpha: 0.92, part: 2, flow: [36, 0], speed: 0.2, sway: 0.4 });
      }
    s.name(2, "sat Baloo", { from: [320, 0], live: rock(6, 1, 4, 0.03, 0.012), then: [{ cue: "taught the Law", live: rock(2, 2, 2, 0.05) }, { cue: "one blood", live: hop(12, 0.5, 0.03) }], after: rock(6, 1, 3, 0.014, 0.008) });
    place(bear, BEAR, 0.92, 1592, 446, 2, -0.5, { face: [0, 14, 224, 174], away: [5, 4], step: 5.4, small: 4.6 });
    s.name(2, "taught the Law", { from: [-240, 0], live: breathe, then: [{ cue: "Learn", live: rock(1.7, 2, 3, 0.07) }, { cue: "one blood", live: hop(16, 0.4, 0.06) }], after: breathe });
    place(pupil, PUPIL, 0.92, 1474, 606, 2, -0.3, { face: [30, 4, 100, 96], away: [4, 4], dark: 0.56 });
    s.name(2, "every creature", { passing: true, from: [-280, 0], live: hop(9, 0.36), then: [{ cue: "meet", live: breathe }, { cue: "one blood", live: hop(12, 0.4, 0.04) }, { cue: "and I", over: 5, gone: 1 }] });
    place(wolf("#ffcf5a", "#5d6b78", "#a9b4b8", "#e6e4d6"), WOLF, 0.68, 1236, 646, 2, -0.4, { flip: true, dark: 0.6, small: 3.6, face: [0, 0, 106, 118] });
    s.name(2, "one blood", { passing: true, then: [{ cue: "and I", over: 5, gone: 1 }] });
    strand(s, curve([1330, 700], [1430, 860], [1760, 780], [1880, 380], [1700, 180], [1540, 110]), { part: 2, c: ramp("#c81f2c", "#ff5a3c", "#ffc86a"), n: 230, size: [11, 18], z: 0.3, width: () => 9, flow: 80, speed: 0.6, glow: 0.4 });
    s.rest(2);
    tuft(2, 1470, 1900, 776, 70, -0.2, 40);

    // 3: the grey people of the treetops. They come down for the boy, and carry him off between them.
    const swings = rock(SWAY, 9, 4, 0.06);
    const gang: Deed[] = [
      { cue: "caught", over: 1.1, to: [640, 470] },
      { cue: "swung", over: 1.3, to: [470, 130] },
      { cue: "away", over: 1.6, to: [250, -40] },
      { cue: "took", over: 1.8, to: [150, -20] },
    ];
    s.name(3, "treetops");
    strand(s, curve([690, -70], [800, 10], [960, -10], [1100, -120]), { part: 3, c: ramp("#2a3a22", "#a08a4a"), n: 110, size: [12, 18], z: 0, width: () => 5 });
    s.name(3, "monkeys", {
      from: [480, -200],
      live: rock(SWAY, 26, 14, 0.24),
      then: [
        enters("monkeys", 230, 10),
        { cue: "leaping", over: 1.6, to: [360, 20] },
        { ...gang[0], live: swings },
        ...gang.slice(1),
        { cue: "king", over: 0.9, to: [150, 70] },
        { cue: "no Law", over: 0.9, to: [156, 110], live: hop(46, 0.44, 0.24) },
        { cue: "forgot", over: 1.4, to: [320, -50], live: rock(SWAY, 26, 14, 0.24) },
        { cue: "they fought", over: 1.3, to: [330, -70], turn: 6.28, size: 0.66 },
      ],
      after: still,
    });
    place(langur, LANGUR, 0.8, 736, -28, 3, 0.4, { face: [74, 36, 90, 86], dark: 0.54, small: 4.3 });
    s.name(3, "Mowgli", {
      from: [0, 60],
      live: swings,
      then: [
        enters("Mowgli", 640, 470),
        ...gang.slice(1),
        { cue: "no Law", over: 1, to: [150, 20], live: breathe },
        { cue: "brought him", over: 1.7, to: [240, 500], live: hop(10, 0.4) },
        { cue: "home", over: 6, gone: 1, live: hop(18, 0.36, 0.07) },
      ],
      after: still,
    });
    place(caught, CAUGHT, 0.92, 852, 58, 3, 0.5, { face: [40, 20, 96, 100], dark: 0.62 });
    s.name(3, "leaping", {
      from: [360, -200],
      live: rock(SWAY, 26, 14, 0.24),
      then: [
        enters("leaping", 250, 10),
        { cue: "treetops", over: 1.4, to: [470, 40] },
        { ...gang[0], live: swings },
        ...gang.slice(1),
        { cue: "king", over: 0.9, to: [220, 10] },
        { cue: "no Law", over: 0.9, to: [260, -30], live: hop(38, 0.36, 0.24) },
        { cue: "forgot", over: 1.4, to: [440, 20], live: rock(SWAY, 26, 14, 0.24) },
        { cue: "they fought", over: 1.3, to: [430, -30], turn: -6.28, size: 0.66 },
      ],
      after: still,
    });
    place(langur, LANGUR, 0.8, 948, -36, 3, 0.4, { flip: true, face: [74, 36, 90, 86], dark: 0.62 });
    s.name(3, "Baloo", { passing: true, live: rock(4, 5, 6, 0.05, 0.1), then: [{ cue: "caught", over: 1.6, gone: 1 }] });
    strand(s, curve([1690, 566], [1650, 520], [1690, 470], [1640, 420], [1660, 370]), { part: 3, c: ramp("#b9c6c0", "#f4efe0"), n: 60, size: [12, 26], z: 0.2, width: (t) => 5 + t * 24, flow: 60, speed: 0.35, alpha: 0.7 });
    s.name(3, "dead city", { passing: true, from: [0, 160], then: [{ cue: "home", over: 6, gone: 1 }] });
    place(ruins("#f0d08a", "#8fa886", "#2c4a46"), RUINS, 1.16, 860, 240, 3, -2.6, { step: 5.4, dark: 0.66 });
    s.name(3, "friends", {
      passing: true,
      from: [360, 60],
      live: rock(0.9, 6, 12, 0.07),
      then: [enters("friends", 270, 500), { cue: "ran", over: 1.5, to: [90, 210] }, { cue: "they fought", over: 0.7, to: [0, -40], turn: 0.16 }, { cue: "brought him", over: 1.6, to: [70, 510], turn: 0 }, { cue: "home", over: 6, gone: 1 }],
    });
    place(panther, PANTHER, 0.62, 1200, 120, 3, 0.8, { face: [24, 24, 110, 106], dark: 0.84, step: 4.6, small: 3.6 });
    s.name(3, "not forgotten", {
      passing: true,
      from: [360, 60],
      live: hop(20, 0.4, 0.09),
      then: [enters("not forgotten", 260, 400), { cue: "all night", over: 1.2, to: [110, 240] }, { cue: "they fought", over: 0.8, to: [70, 20], turn: -0.12 }, { cue: "brought him", over: 1.6, to: [130, 330], turn: 0 }, { cue: "home", over: 6, gone: 1 }],
    });
    place(bear, BEAR, 0.6, 1340, 230, 3, 0.7, { face: [0, 14, 224, 174], dark: 0.6, step: 4.8, small: 4 });

    // 4: the Red Flower, and the tiger that fears it
    const [fx, fy] = FIRE;
    const fire = ramp("#fff3b8", "#ffc23c", "#ff7a1e", "#d8301a");
    s.name(4, "beast", { passing: true, live: rock(3, 5, 2), then: [{ cue: "fears", live: tremble(3) }, { cue: "Red", over: 1.4, gone: 1 }] });
    for (const [x, y] of [[1090, 830], [1210, 770], [1420, 800], [1530, 880], [1660, 810], [1780, 890]]) for (const d of [-13, 13]) eyes(x + d, y, 4, 0.6, x % 40 ? "#ffd24a" : "#b8f060", 17);
    // It opens like a flower, before there is anyone who dares to pick it.
    s.name(4, "fire", { passing: true, live: rock(SWING, 3, 2, 0.03, 0.05), then: [{ cue: "Red", over: 1.5, size: 1.5 }, { cue: "Akela", over: 1.4, size: 0.3, gone: 1 }] });
    letterize(s, flame, { x: 1290, y: 700, w: FLAME[0], h: FLAME[1], part: 4, z: 0.9, step: 5, size: 12, sway: 0.7, glow: 0.12 });
    for (let i = 0; i < 90; i++) s.add({ x: 1370 + s.soft() * 70, y: 880 - s.r() * 230, z: 1, size: s.range(8, 17), rot: s.r() * 6, color: fire(s.r()), part: 4, flow: [s.soft() * 30, -110], speed: 0.6, glow: 0.3, sway: 0.6 });
    halo(1370, 800, 200, 110, 4, 0.5);
    s.name(4, "Akela", { passing: true, from: [-220, 0], live: rock(5, 1, 1, 0.02), then: [{ cue: "old", over: 1.4, to: [0, 12], turn: 0.1, size: 0.92 }, { cue: "claim", live: tremble(1.4) }, { cue: "But", over: 1.8, to: [-220, 10], gone: 1 }] });
    place(sitter(false, "#8d979b", "#c6cbc8", "#f2ecdc"), SITTER, 0.66, 1050, 760, 4, 0.7, { flip: true, face: [0, 16, 124, 104], dark: 0.66, small: 3.8 });
    s.name(4, "Shere", {
      from: [760, 0],
      live: rock(3, 7, 3, 0.012, 0.004),
      then: [
        { cue: "claim", over: 0.9, to: [-70, -6], size: 1.03 },
        { cue: "lit", over: 0.6, to: [16, 0], size: 1 },
        { cue: "sparks", over: 0.5, to: [70, 0], live: tremble(3) },
        { cue: "laid", over: 1.5, to: [120, 0], gone: 1 },
      ],
      after: rock(5, 3, 1.5, 0.004, 0.004),
    });
    place(tiger, TIGER, 1.06, 1236, 700, 4, 0.8, { face: [0, 50, 250, 216], away: [4, 5], edge: "#ffe08a", dark: 0.68, step: 6.4, small: 5.4 });
    s.name(4, "many wolves", { passing: true, from: [420, 0], live: rock(2.4, 4, 3, 0.02), then: [{ cue: "lit", over: 0.8, to: [40, 0] }, { cue: "flew", over: 1.6, to: [460, -10], live: hop(14, 0.3) }, { cue: "ears", over: 1, gone: 1 }] });
    for (const [x, y] of [[1440, 610], [1600, 640], [1740, 612]]) {
      place(wolf("#ffd24a", "#2b3742", "#4d5c66", "#8d968f"), WOLF, 0.72, x, y, 4, 0.6, { dark: 0.6, small: 3.8, face: [0, 0, 106, 118] });
      eyes(x + 43, y + 53, 4, 0.7, "#ffd24a", 9);
    }
    s.name(4, "Mowgli", {
      from: [40, -60],
      live: hop(12, 0.24, 0.08),
      then: [
        enters("Mowgli", -150, 130, 0.62),
        { cue: "run", over: 1.6, to: [-250, 230], size: 0.44 },
        { cue: "stolen", over: 1.9, to: [0, 0], size: 1, live: hop(18, 0.3, 0.05) },
        { cue: "He", live: breathe },
        { cue: "swung", live: rock(SWAY, 9, 3, 0.07) },
        { cue: "stick", live: breathe },
      ],
      after: breathe,
    });
    place(torch(false), TORCH, 0.9, FIRE[0] - 236, FIRE[1] - 171, 4, 1, { face: [70, 164, 110, 116], away: [-5, 4], edge: "#ffb050", dark: 0.5 });
    s.name(4, "village", { passing: true, then: [{ cue: "lit", over: 2, gone: 1 }] });
    place(village, VILLAGE, 0.94, 716, 872, 4, 0.4, { step: 5.4, small: 4.4, dark: 0.86, away: [-3, 4], face: [0, 0, 220, 170] });
    s.name(4, "pot", { from: [-190, 20], live: rock(SWING, 0, 1, 0.02) });
    place(pot, POT, 0.72, 1094, 876, 4, 0.95, { step: 3.6, dark: 0.5, edge: "#ffb050" });
    // The flame leans the other way, so that its foot stays on the branch.
    const burns = rock(SWING, 2, 1, 0.02, 0.04);
    s.name(4, "lit", { from: [-120, 280], live: burns, then: [{ cue: "swung", live: rock(SWAY, 44, 8, 0.34, 0.06) }, { cue: "stick", live: burns }] });
    letterize(s, flame, { x: fx - 80, y: fy - 180, w: FLAME[0], h: FLAME[1], part: 4, z: 1.15, step: 5, size: 12, sway: 0.7, glow: 0.12 });
    for (let i = 0; i < 150; i++) {
      const up = s.r();
      s.add({ x: fx + s.soft() * 46 * (1 - up * 0.6), y: fy - 10 - up * 170, z: 1.2, size: s.range(11, 21) * (1.1 - up * 0.4), rot: s.soft() * 0.5, color: fire(up * 0.8 + s.soft() * 0.2), part: 4, flow: [s.soft() * 16, -60], speed: 0.8, glow: 0.25, sway: 0.4 });
    }
    halo(fx, fy - 60, 250, 190, 4, -1);
    s.name(4, "sparks", { from: [0, 120], then: [{ cue: "flew", over: 1.6, to: [120, 60], size: 1.6 }, { cue: "burning", over: 2, to: [0, 0], size: 1 }] });
    for (let i = 0; i < 100; i++) s.add({ x: fx + s.soft() * 150, y: fy - (i % 2 ? s.range(90, 220) : s.range(200, 480)), z: i % 2 ? 1.4 : -2.3, size: s.range(5, 10), rot: s.r() * 6, color: fire(i % 2 ? s.range(0.3, 0.7) : s.range(0.6, 1)), part: 4, flow: [s.range(-60, 40), -190], speed: 0.2, glow: 0.3, sway: 1 });
    // The same tiger, turned round
    s.name(4, "laid", { passing: true, live: tremble(2), then: [{ cue: "ran", over: 2.4, to: [820, -40], live: hop(38, 0.4, 0.07) }, { cue: "burning", over: 1.6, gone: 1 }] });
    place(tiger, TIGER, 0.86, 1330, 756, 4, 0.8, { flip: true, face: [0, 50, 250, 216], away: [4, 5], edge: "#ffe08a", dark: 0.68, step: 6, small: 5 });
    s.rest(4);
    tuft(4, 1010, 1270, 924, 34, 1.08, 22);

    // 5: the lamps of the village, the boy, and a grey brother behind him
    s.rest(5);
    strand(s, curve([800, 1046], [930, 1064], [1040, 1040], [1180, 1080]), { part: 5, c: ramp("#6a5c3a", "#c8ac6c"), n: 130, size: [13, 20], z: 0.3, width: () => 12 });
    s.name(5, "lamps", {});
    place(village, VILLAGE, 0.94, 716, 872, 5, 0.4, { step: 5.4, small: 4.4, dark: 0.86, away: [-3, 4], face: [0, 0, 220, 170] });
    for (const [x, y, r] of [[846, 1022, 84], [766, 966, 60], [884, 944, 56]]) halo(x, y, r, 44, 5, 0.3);
    s.name(5, "Mowgli", {
      from: [200, -60],
      live: hop(6, 0.42, 0.04),
      then: [
        enters("Mowgli", 420, -120, 0.86),
        { cue: "down", over: 2.2, to: [210, -30], size: 1 },
        { cue: "alone", live: breathe },
        { cue: "cast", over: 2.4, to: [0, 0], live: hop(6, 0.42, 0.04) },
        { cue: "wet", live: breathe },
        { cue: "frightened", live: tremble(2.2) },
        { cue: "crying", live: hop(6, 0.5, 0.05) },
        { cue: "heard", live: breathe },
        { cue: "Brother", live: hop(9, 0.42, 0.04) },
      ],
      after: breathe,
    });
    place(leaving, LEAVING, 0.92, 896, 822, 5, 0.9, { flip: true, face: [30, 6, 90, 88], dark: 0.62, small: 3.7 });
    s.name(5, "the pack", { passing: true, from: [300, -20], live: rock(3, 3, 2, 0.03), then: [{ cue: "cast", over: 0.7, to: [-60, 0], live: tremble(2) }, { cue: "Something", over: 2.4, to: [260, -20], gone: 1 }] });
    for (const [x, y] of [[1400, 742], [1540, 700], [1680, 750]]) {
      place(sitter(false, "#2b3742", "#4d5c66", "#8d968f"), SITTER, 0.72, x, y, 5, 0.7, { dark: 0.62, small: 3.8, face: [0, 16, 124, 104] });
      eyes(x + 44, y + 56, 5, 0.8, "#ffd24a", 11);
    }
    s.name(5, "wet", { passing: true, from: [0, -30], then: [{ cue: "crying", over: 1.4, to: [0, 16], size: 1.3 }, { cue: "Then", over: 2, gone: 1 }] });
    for (let i = 0; i < 22; i++) s.add({ x: 944 + (i % 2 ? 13 : -11) + s.soft() * 7, y: s.range(894, 960), z: 1.3, size: s.range(9, 15), rot: Math.PI / 2 + s.soft() * 0.3, color: ramp("#5ec4f0", "#c8f0ff", "#ffffff")(s.r()), part: 5, flow: [0, 90], speed: 0.6, glow: 0.3 });
    s.name(5, "soft feet", { from: [200, 0], live: hop(5, 0.4, 0.02), then: [enters("soft feet", 330, -8), { cue: "behind", over: 2.2, to: [120, 0] }, { cue: "Grey", over: 1.3, to: [0, 0] }, { cue: "cub", live: breathe }], after: breathe });
    place(wolf("#ffcf5a", "#66747f", "#97a2a8", "#bfc3bc"), WOLF, 0.62, 1012, 904, 5, 1.12, { small: 3.6, dark: 0.54, face: [0, 0, 106, 118] });
    s.name(5, "The jungle", { passing: true, from: [320, -20], live: rock(3.4, 2, 1, 0.012, 0.008), then: [{ cue: "own", over: 6, gone: 1 }] });
    place(crouched, CROUCHED, 0.76, 1210, 860, 5, 0.9, { face: [24, 24, 110, 106], dark: 1.2, step: 4.6, small: 3.8 });
    s.rest(5);
    tuft(5, 700, 1180, 1040, 70, 1.16, 20);
    strand(s, curve([766, 888], [752, 868], [778, 846], [760, 822]), { part: 5, c: ramp("#8fa09a", "#d8d2b4"), n: 26, size: [11, 18], z: 0.2, width: (t) => 3 + t * 12, flow: 30, speed: 0.1, alpha: 0.35 });

    // Tall grass close to us, falling leaves, and fireflies
    for (let i = 0; i < 320; i++) {
      const x = s.range(620, 1980);
      const h = s.range(24, 84);
      const warm = Math.exp(-(((x - fx) / 300) ** 2));
      for (let j = 0; j < 4; j++) s.add({ x: x + j * j * (i % 2 ? 1.8 : -1.8), y: 1104 - (j * h) / 3, z: 2.4, size: 25 - j * 4, rot: Math.PI / 2 + (i % 2 ? 0.2 : -0.2) * j, color: ramp("#050c0b", "#12291b", "#36512a", "#c98a3c")((j / 3) * (0.5 + warm * 0.5) + s.soft() * 0.12), part: SCENERY, sway: 0.2 + j * 0.3 });
    }
    for (let i = 0; i < 60; i++) s.add({ x: s.range(720, 1940), y: s.range(520, 1060), z: -1.9, size: s.range(8, 13), rot: s.r() * 6, color: hex("#c4dc5a"), part: SCENERY, flow: [s.range(-40, 40), s.range(-40, 20)], speed: s.range(0.08, 0.2), glow: 0.4, sway: 2 });
    for (let i = 0; i < 46; i++) s.add({ x: s.range(740, 1900), y: s.range(60, 760), z: -1.25, size: s.range(10, 17), rot: s.r() * 6, color: ramp("#3c5c34", "#c99a48")(s.r()), part: SCENERY, flow: [s.range(-110, -40), 210], speed: s.range(0.03, 0.06), sway: 2.4 });
    return s;
  },
  /** The monkeys swing, and the boy between them. */
  drift: (part, t) => (part === 3 ? [Math.sin(t * 0.85) * 13, Math.cos(t * 1.7) * 4] : [0, 0]),
  emblem(s, part) {
    disc(s, 960, 440, 268, ramp("#fffaf0", "#fbf1da", "#e6cf9a", "#c9a24c"), part, -1.1, { size: 34, gap: 22 });
    disc(s, 960, 440, 268, ramp("#fffaf0", "#fbf1da", "#efe0b8", "#d9b25c"), part, -1, { size: 18, gap: 11 });
    const dark = "#131c4a";
    letterize(s, (g) => (g.scale(1.42, 1.42), sitter()(g)), { x: 884, y: 226, w: SITTER[0] * 1.42, h: SITTER[1] * 1.42, part, z: -0.4, step: 4.8, size: 11.5, sway: 0.08, color: () => hex(dark) });
    // The boy, his arms around his knees, looks up at the wolf
    letterize(s, (g) => {
      for (const [a, b, c, d, e, f] of [[50, 40, 20, 44, 10, 74], [54, 54, 30, 74, 26, 104], [56, 28, 34, 14, 16, 26], [70, 20, 60, 2, 46, -2]]) sweep(g, dark, taper(26, 3), [a, b], [c, d], [e, f]);
      oval(g, 80, 52, 37, 38, dark);
      g.fillStyle = dark;
      g.fill(new Path2D("M112 34 L128 52 L116 58 L114 74 L92 90 L70 70Z"));
      sweep(g, dark, taper(26, 34), [78, 80], [70, 100], [66, 122]);
      sweep(g, dark, (t) => 40 + 30 * t, [70, 122], [40, 150], [56, 196]);
      sweep(g, dark, taper(34, 26), [70, 204], [120, 190], [150, 138]);
      sweep(g, dark, taper(26, 20), [150, 138], [150, 180], [158, 218]);
      sweep(g, dark, taper(18, 14), [80, 112], [112, 142], [156, 152]);
      oval(g, 172, 222, 24, 9, dark);
    }, { x: 716, y: 372, w: 200, h: 232, part, z: -0.4, step: 4.8, size: 11.5, sway: 0.08 });
    letterize(s, (g) => {
      g.arc(960 - 610, 470 - 570, 356, 0, 7);
      g.clip();
      g.fillStyle = dark;
      g.fill(new Path2D("M20 290 C50 190 90 140 96 84 C100 44 150 28 220 24 C320 14 470 10 520 24 C580 40 574 100 610 130 C640 170 660 220 680 290Z"));
      g.strokeStyle = "#e0b04a";
      g.lineWidth = 10;
      g.stroke(new Path2D("M20 290 C50 190 90 140 100 86 C104 50 154 34 220 29 C320 19 466 16 516 29 C572 44 568 102 606 134 C636 172 656 222 676 290"));
    }, { x: 610, y: 570, w: 700, h: 260, part, z: -0.5, step: 6.2, size: 15, sway: 0.08 });
    dust(s, part, 200, 390);
  },
};
