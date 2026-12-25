import { hex, letterize, ramp, SCENERY, Sheet, type Draw, type Live, type RGB } from "../paint";
import { asleep, farm, scullery, throne } from "./rooms/oz";
import { room } from "./rooms/tools";
import { across, breathe, curve, disc, down, dust, fill, gold, hop, limb, oval, put, rock, shade, strand, through, trace, tremble, within, type Bend, type G, type P, type Scene } from "./tools";

const round = (g: G, x: number, y: number, r0: number, r1: number, ...c: string[]) => {
  const q = g.createRadialGradient(x, y, r0, x, y, r1);
  c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
  return q;
};
/** An open eye: the white, a coloured ring, the pupil, and the light in it. `dx`, `dy` is where it looks. */
const eye = (g: G, x: number, y: number, r: number, ring: string, dx = 0, dy = 0) => {
  oval(g, x, y, r, r * 1.12, "#fffaf0");
  oval(g, x + dx, y + dy, r * 0.72, r * 0.84, ring);
  oval(g, x + dx, y + dy, r * 0.42, r * 0.52, "#150c10");
  oval(g, x + dx - r * 0.28, y + dy - r * 0.36, r * 0.26, r * 0.28, "#ffffff");
};
const SILVER = ["#ffffff", "#f1f6fc", "#a9bbd4", "#6f83a6"];

/** A silver shoe with a pointed toe, its heel at 0, 0, pointing right. */
const shoe = (g: G, x: number, y: number, a = 0, k = 1) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  oval(g, 11, -22, 15, 6, "#33425f", 0.05);
  fill(g, down(g, -26, 6, ...SILVER), "M-5 -25 C-9 -10 -7 -2 -7 6 H5 L9 -1 C20 5 40 7 58 3 C67 0 66 -8 57 -10 C45 -11 34 -16 27 -26 C20 -14 4 -15 -5 -25Z");
  trace(g, "#ffffff", 3.4, "M2 -11 C14 -5 32 -5 50 -5");
  oval(g, 28, -17, 5.5, 5.5, "#ffffff");
  g.restore();
};

/** Blue and white checks, falling in folds from the waist at `x`, `y`. */
const gingham = (g: G, x: number, y: number, h: number, spread: number) => {
  g.globalAlpha = 0.72;
  for (let i = -6; i <= 6; i++) {
    g.fillStyle = "#2a68c0";
    g.beginPath();
    g.moveTo(x + i * 11 - 3, y - 60);
    g.lineTo(x + i * 11 + 3, y - 60);
    g.lineTo(x + i * 11 + 3, y);
    g.lineTo(x + i * (11 + spread) + 5, y + h);
    g.lineTo(x + i * (11 + spread) - 5, y + h);
    g.lineTo(x + i * 11 - 3, y);
    g.fill();
  }
  for (let v = -54; v < h + 20; v += 17) trace(g, "#2a68c0", 7.5, `M${x - 140} ${y + v - 14} Q${x} ${y + v + 14} ${x + 140} ${y + v - 14}`);
  g.globalAlpha = 1;
};

/** 240 x 364, facing right. A girl from Kansas in checked gingham and a pink sunbonnet, with the silver shoes on her feet. */
const DOROTHY: P = [240, 364];
/** 340 x 264, facing left. The same girl on the wind, with her dog in her arms. */
const FLYING: P = [340, 264];
export const dorothy =
  (pose: "walk" | "fly"): Draw =>
  (g) => {
    const fly = pose === "fly";
    if (fly) {
      g.translate(340, 0);
      g.scale(-1, 1);
      g.translate(180, 132);
      g.scale(0.87, 0.87);
      g.rotate(1.02);
      g.translate(-120, -198);
    }
    const skin = "#f0bd92";
    // Hair down her back
    fill(g, across(g, 48, 116, "#4a2414", "#8a4a22"), fly ? "M86 84 C52 104 44 140 54 178 C72 172 100 166 112 136Z" : "M88 88 C56 112 44 160 52 200 C66 196 72 204 82 196 C100 184 112 164 116 134Z");
    trace(g, "#c07a3c", 4, fly ? "M84 112 C68 132 64 150 66 168" : "M82 116 C68 138 64 164 68 188");
    // Stockings and shoes
    if (fly) {
      limb(g, [[106, 270], [88, 300], [70, 326]], 17, "#dcd6cc");
      limb(g, [[138, 272], [138, 306], [128, 338]], 18, "#f6f0e4");
      shoe(g, 62, 330, 0.95, 1.05);
      shoe(g, 120, 344, 0.8, 1.1);
    } else {
      limb(g, [[104, 280], [96, 312], [86, 338]], 18, "#d5cfc6");
      limb(g, [[144, 280], [150, 312], [152, 342]], 19, "#f6f0e4");
      shoe(g, 72, 352, 0.06, 0.94);
      shoe(g, 146, 356, 0, 1);
    }
    // Skirt and bodice, blown back a little
    const skirt = fly ? "M100 190 C84 216 58 246 34 272 C56 292 84 284 106 296 C130 304 152 290 182 286 C172 252 162 222 150 190Z" : "M100 190 C86 218 62 250 40 280 C62 296 88 288 110 298 C136 306 164 292 196 284 C180 252 164 222 150 190Z";
    const paintCloth = () => {
      gingham(g, 126, 192, 104, 7);
      g.globalAlpha = 0.34;
      fill(g, "#10204a", "M96 186 C78 222 56 250 34 284 L76 300 C84 262 98 226 112 190Z");
      fill(g, "#10204a", "M124 194 C120 232 114 268 112 304 L130 304 C132 262 132 230 132 194Z");
      g.globalAlpha = 1;
    };
    fill(g, "#f3f7fd", skirt);
    within(g, skirt, paintCloth);
    fill(g, "#f3f7fd", "M96 146 C90 166 94 182 98 194 H150 C156 178 156 162 150 146 C134 138 112 138 96 146Z");
    within(g, "M96 146 C90 166 94 182 98 194 H150 C156 178 156 162 150 146 C134 138 112 138 96 146Z", paintCloth);
    limb(g, [[98, 193], [124, 199], [151, 193]], 7, "#24509a");
    if (!fly) {
      // Her basket, on the arm away from us
      trace(g, "#5a3214", 5, "M34 232 C34 194 84 194 84 232");
      fill(g, down(g, 226, 268, "#d99a4a", "#8a5222"), "M28 228 H92 L84 264 C70 270 50 270 36 264Z");
      for (const y of [238, 250]) trace(g, "#5a3214", 3, `M31 ${y} C50 ${y + 6} 70 ${y + 6} 89 ${y}`);
      fill(g, "#fbf6ea", "M30 230 C40 214 78 212 92 230 C76 238 46 238 30 230Z");
      limb(g, [[102, 164], [70, 178], [60, 212]], 14, skin);
      oval(g, 60, 214, 9, 9, skin);
    }
    oval(g, 102, 158, 19, 17, "#e8f0fb", -0.3);
    for (const d of [-8, 3]) trace(g, "#4a80cc", 4.5, `M${98 + d} 144 C${92 + d} 154 ${92 + d} 164 ${98 + d} 173`);
    // Her head, under the bonnet. On the wind she lifts it, to see where she is going.
    g.save();
    if (fly) {
      g.translate(126, 148);
      g.rotate(-0.72);
      g.translate(-126, -148);
    }
    oval(g, 94, 78, 42, 46, round(g, 104, 60, 6, 56, "#ffc4d2", "#ee86a4", "#b24a70"), -0.2);
    oval(g, 124, 88, 55, 57, round(g, 136, 62, 10, 74, "#ffd6de", "#f49ab2", "#c25a7e"), -0.08);
    for (let i = 0; i < 15; i++) {
      const a = -2.75 + i * 0.32;
      oval(g, 125 + Math.cos(a) * 53, 88 + Math.sin(a) * 55, 8, 8, i % 2 ? "#ffdbe2" : "#f7a9bd");
    }
    oval(g, 131, 94, 41, 44, "#8c3458");
    oval(g, 133, 96, 37, 41, "#5a2c18");
    oval(g, 135, 101, 33.5, 36, across(g, 100, 168, "#dc9a70", "#f3c49a", "#ffd9b4"));
    fill(g, "#7a4020", "M99 100 C98 66 118 54 136 56 C156 54 170 68 169 98 C162 82 152 76 142 74 C130 84 110 84 99 100Z");
    trace(g, "#b06e36", 4, "M108 82 C116 70 128 66 138 66");
    for (const [x, y] of [[113, 117], [158, 116]]) oval(g, x, y, 7.5, 5.5, "#f0896e");
    eye(g, 123, 100, 9, "#3f6a8c", 1.8, -0.6);
    eye(g, 150, 99, 8, "#3f6a8c", 1.8, -0.6);
    for (const [x, w] of [[123, 10], [150, 9]]) {
      limb(g, [[x - w, 97], [x, 85], [x + w, 96]], 3.2, "#2a1410");
      limb(g, [[x - w + 2, 82], [x, 75], [x + w - 2, 82]], 3, "#6a381c");
    }
    trace(g, "#b86a4a", 2.8, "M139 104 C144 109 143 113 138 113");
    fill(g, "#8e2430", "M124 120 C132 126 144 126 151 119 C149 134 129 135 124 120Z");
    fill(g, "#fff6ea", "M126 121 C133 126 143 126 149 120 C147 126 129 127 126 121Z");
    // A bow under her chin
    fill(g, "#f7a3b8", "M130 142 L108 134 L112 156Z");
    fill(g, "#ffc2d0", "M130 142 L152 134 L150 156Z");
    oval(g, 130, 144, 6, 6, "#d86a8c");
    g.restore();
    if (fly) {
      // Toto, held tight
      g.save();
      g.translate(120, 146);
      g.scale(0.66, 0.66);
      toto(g);
      g.restore();
      limb(g, [[104, 170], [122, 206], [164, 200]], 14, skin);
      oval(g, 168, 198, 9, 8, skin);
    } else {
      oval(g, 153, 160, 18, 16, "#f3f7fd", 0.3);
      for (const d of [-5, 6]) trace(g, "#4a80cc", 4.5, `M${153 + d} 146 C${159 + d} 156 ${159 + d} 166 ${153 + d} 175`);
      limb(g, [[164, 164], [190, 160], [214, 140]], 13, skin);
      oval(g, 219, 136, 9.5, 8.5, skin, -0.5);
      limb(g, [[222, 134], [234, 126]], 5.5, skin);
    }
  };

/** 134 x 112, facing right. A little black dog with long silky hair. */
export const TOTO: P = [134, 112];
export const toto: Draw = (g) => {
  limb(g, [[26, 58], [2, 40], [18, 12]], 14, "#1d1f2b");
  for (const [x, y] of [[6, 12], [14, 5], [24, 9]]) limb(g, [[12, 30], [x, y]], 6, "#4a5170");
  for (const [x, u] of [[34, 28], [50, 54], [78, 74], [92, 100]]) limb(g, [[x, 74], [u, 103]], 12, "#1d1f2b");
  oval(g, 60, 62, 40, 24, "#262938");
  // The coat falls from his back in long silky locks
  for (let i = 0; i < 13; i++) {
    const x = 24 + i * 5.6;
    const y = 46 + ((i * 7) % 5) * 3;
    limb(g, [[x, y], [x + 3, y + 18], [x - 6 + (i % 3) * 3, y + 34 + ((i * 5) % 4) * 4]], 7, ["#1d1f2b", "#30354a", "#14151f", "#252838", "#3b4159"][(i * 3) % 5]);
  }
  limb(g, [[30, 47], [56, 38], [80, 46]], 6, "#565f82");
  // Ears and head
  fill(g, "#4a5170", "M78 26 C70 10 74 1 80 0 C92 6 98 14 98 24Z");
  fill(g, "#262938", "M104 20 C110 6 116 1 121 2 C126 12 122 22 116 32Z");
  oval(g, 98, 40, 27, 25, "#1d1f2b");
  for (const [x, u, c] of [[80, 72, "#4a5170"], [88, 80, "#14151f"], [94, 104, "#6a7396"], [104, 116, "#4a5170"]] as const) limb(g, [[x, 20], [u, 26], [u - 2, 34]], 6, c);
  oval(g, 114, 52, 17, 12, "#4a5170");
  eye(g, 96, 36, 8.6, "#a8703a", 1.6, 0);
  eye(g, 115, 35, 7.4, "#a8703a", 1.6, 0);
  oval(g, 126, 45, 7.5, 6.5, "#050507");
  oval(g, 124, 43, 2.4, 2, "#ffffff");
  limb(g, [[106, 57], [116, 63], [125, 56]], 3, "#050507");
  oval(g, 116, 65, 5.4, 7, "#f58494");
};

/** A tuft of straw, from `x`, `y` in the direction `a`. */
const straw = (g: G, x: number, y: number, a: number, n: number, len: number) => {
  for (let i = 0; i < n; i++) {
    const b = a + (i / (n - 1) - 0.5) * 1.5;
    const l = len * (0.72 + ((i * 37) % 10) / 24);
    limb(g, [[x, y], [x + Math.cos(b) * l, y + Math.sin(b) * l]], 3.8, ["#f6d873", "#c9932e", "#ffeeb0"][i % 3]);
  }
};

/** 250 x 440, facing right. A sack of straw in an old blue suit, scratching the place where his brains should be. */
const SCARECROW: P = [250, 440];
const scarecrow: Draw = (g) => {
  const cloth = across(g, 60, 190, "#28507c", "#4f86b8", "#8fbcd8");
  // Trousers, patched, and boots with blue tops
  straw(g, 98, 384, 1.9, 6, 22);
  straw(g, 152, 388, 1.3, 6, 22);
  limb(g, [[104, 296], [92, 340], [96, 388]], 36, "#2c4a72");
  limb(g, [[142, 296], [156, 340], [152, 390]], 36, "#3f6a98");
  fill(g, "#c9785a", "M138 330 L166 326 L170 354 L142 358Z");
  trace(g, "#f3dfb0", 2.6, "M138 330 L166 326 L170 354 L142 358Z");
  for (const [x, c] of [[72, "#5a3420"], [132, "#7a4a2a"]] as const) {
    fill(g, c, `M${x + 6} 396 C${x + 4} 416 ${x} 430 ${x + 4} 436 H${x + 66} C${x + 70} 424 ${x + 56} 416 ${x + 42} 412 L${x + 40} 396Z`);
    fill(g, "#3f78b0", `M${x + 3} 388 H${x + 43} L${x + 41} 404 H${x + 5}Z`);
  }
  // The arm that hangs, all straw at the cuff
  straw(g, 222, 268, 1.1, 8, 30);
  limb(g, [[162, 194], [204, 214], [218, 262]], 31, "#5f97c4");
  limb(g, [[172, 190], [208, 208], [226, 250]], 7, "#a4cde4");
  // Coat, with a rope for a belt
  straw(g, 92, 310, 1.8, 9, 26);
  straw(g, 146, 312, 1.4, 9, 26);
  fill(g, cloth, "M84 180 C70 220 66 270 60 312 C86 326 112 314 124 322 C142 326 166 322 186 308 C180 266 176 220 164 180 C140 168 108 168 84 180Z");
  within(g, "M84 180 C70 220 66 270 60 312 C86 326 112 314 124 322 C142 326 166 322 186 308 C180 266 176 220 164 180 C140 168 108 168 84 180Z", () => {
    for (const [a, b, c] of [[90, 80, 76], [112, 106, 104], [158, 166, 168]]) limb(g, [[a, 200], [b, 260], [c, 330]], 4.4, "#234468");
    limb(g, [[126, 176], [126, 330]], 4, "#1c3858");
    fill(g, "#d9a24a", "M78 268 L102 272 L98 298 L74 294Z");
    trace(g, "#fbe9bc", 2.6, "M78 268 L102 272 L98 298 L74 294Z");
  });
  limb(g, [[72, 252], [124, 262], [178, 250]], 8, "#e0b862");
  limb(g, [[132, 260], [138, 286]], 6, "#c9932e");
  // Straw at the neck, under the sack that is his head
  straw(g, 104, 176, 2.5, 7, 24);
  straw(g, 146, 176, 0.6, 7, 24);
  fill(g, across(g, 82, 170, "#c49a5c", "#ecd2a0", "#fff0cc"), "M84 116 C78 82 96 66 126 66 C158 66 172 86 168 118 C166 142 154 158 142 166 H108 C94 156 86 140 84 116Z");
  within(g, "M84 116 C78 82 96 66 126 66 C158 66 172 86 168 118 C166 142 154 158 142 166 H108 C94 156 86 140 84 116Z", () => {
    g.globalAlpha = 0.28;
    for (let i = 0; i < 12; i++) {
      limb(g, [[80, 74 + i * 9], [172, 70 + i * 9]], 1.8, "#8a6030");
      limb(g, [[82 + i * 8, 64], [82 + i * 8, 170]], 1.8, "#8a6030");
    }
    g.globalAlpha = 1;
  });
  // A painted face, one eye bigger than the other
  eye(g, 112, 112, 13, "#3f78b0", 2.4, -3);
  eye(g, 147, 111, 9.5, "#3f78b0", 2, -2.4);
  limb(g, [[98, 92], [112, 84], [125, 93]], 4.6, "#6d421f");
  limb(g, [[138, 95], [148, 90], [158, 97]], 4.6, "#6d421f");
  fill(g, "#c2543a", "M131 116 L124 131 L139 130Z");
  trace(g, "#7a2a22", 4.6, "M104 138 C116 152 142 153 156 136");
  for (const [x, y] of [[112, 144], [124, 149], [137, 149], [149, 142]]) limb(g, [[x, y - 5], [x, y + 5]], 2.6, "#7a2a22");
  limb(g, [[104, 166], [126, 172], [146, 166]], 8, "#e0b862");
  // The pointed hat, with little bells round its brim
  fill(g, across(g, 60, 164, "#1f4470", "#3f78b0", "#7fb4d8"), "M82 78 C84 50 84 30 58 4 C100 6 140 34 162 70Z");
  limb(g, [[88, 48], [106, 50], [128, 40]], 4, "#1c3858");
  oval(g, 124, 76, 62, 13, "#2f6296", -0.09);
  trace(g, "#8fc0de", 4.4, "M64 80 C90 94 160 90 184 70");
  for (const [x, y] of [[62, 88], [80, 96], [172, 88], [187, 78]]) oval(g, x, y, 5, 5.4, "#ffd873");
  // The arm that thinks for him
  limb(g, [[90, 192], [34, 186], [56, 134]], 30, "#3a6a9c");
  limb(g, [[82, 186], [44, 178], [54, 140]], 7, "#7fb4d8");
  straw(g, 58, 126, -2.2, 6, 24);
  oval(g, 70, 116, 14, 12, "#e8d2a4", -0.6);
  limb(g, [[74, 112], [88, 102]], 8, "#e8d2a4");
};

/** 260 x 440, facing right. All of tin, with his axe on his shoulder and a hand on his empty breast. */
export const WOODMAN: P = [260, 440];
export const woodman: Draw = (g) => {
  const tin = (x0: number, x1: number) => across(g, x0, x1, "#33505f", "#7f9dac", "#f4fbfd", "#a9c0cc", "#5f7c8a", "#d8d39a");
  const joint = (x: number, y: number, r: number) => {
    oval(g, x, y, r, r, "#2c4654");
    oval(g, x + 1, y - 1, r * 0.62, r * 0.62, "#dcebf0");
  };
  // The axe lies back over his shoulder
  limb(g, [[92, 256], [36, 112]], 9, "#8a5426");
  limb(g, [[88, 242], [38, 114]], 3, "#d99a56");
  fill(g, across(g, 2, 60, "#ffffff", "#c3d6df", "#5f7c8a"), "M52 92 C38 78 16 78 2 92 C8 112 14 128 24 142 C36 134 50 126 60 122Z");
  trace(g, "#ffffff", 4, "M4 94 C9 112 15 128 24 140");
  // Legs, jointed at the hip and the knee
  for (const [x, u, q] of [[106, 98, 0], [154, 162, 1]]) {
    fill(g, tin(x - 18, x + 18), `M${x - 17} 292 H${x + 17} L${u + 14} 346 H${u - 14}Z`);
    fill(g, tin(u - 18, u + 18), `M${u - 14} 356 H${u + 14} L${u + 18} 410 H${u - 18}Z`);
    joint(u, 351, 12);
    fill(g, down(g, 406, 436, q ? "#eef8fb" : "#c3d6df", "#4a6675"), `M${u - 20} 436 C${u - 22} 412 ${u - 8} 406 ${u + 6} 408 C${u + 26} 412 ${u + 42} 422 ${u + 42} 436Z`);
  }
  // A barrel of a body, with its seams and rivets
  fill(g, "#4a6675", "M92 280 H168 L176 300 H84Z");
  fill(g, tin(72, 190), "M80 172 C70 206 74 252 86 286 H172 C186 252 190 206 180 172 C152 158 108 158 80 172Z");
  for (const y of [182, 272]) {
    trace(g, "#3a5665", 3.4, `M${y > 200 ? 84 : 78} ${y} C110 ${y + 10} 150 ${y + 10} ${y > 200 ? 176 : 182} ${y}`);
    for (let i = 0; i < 7; i++) oval(g, 90 + i * 13.4, y + 12 + Math.sin((i / 6) * Math.PI) * 6, 2.8, 2.8, "#2c4654");
  }
  // The arm that holds the axe
  limb(g, [[82, 184], [60, 222], [84, 252]], 22, "#7f9dac");
  limb(g, [[78, 186], [56, 222], [76, 246]], 6, "#e4f1f5");
  joint(80, 184, 14);
  joint(62, 222, 11);
  oval(g, 90, 254, 13, 12, "#c3d6df");
  // Neck and head
  fill(g, "#5f7c8a", "M116 142 H146 V166 H116Z");
  fill(g, tin(88, 174), "M92 84 H170 C174 106 172 130 164 146 C146 156 116 156 98 146 C90 130 88 106 92 84Z");
  trace(g, "#3a5665", 3, "M97 130 C118 139 146 139 166 130");
  joint(93, 122, 7);
  eye(g, 120, 104, 11, "#6fa8a0", 2.4, 1.4);
  eye(g, 152, 103, 9.6, "#6fa8a0", 2.4, 1.4);
  limb(g, [[106, 87], [118, 84], [131, 91]], 4.4, "#2c4654");
  limb(g, [[143, 91], [154, 84], [164, 87]], 4.4, "#2c4654");
  fill(g, "#eef8fb", "M136 104 L133 124 L152 122Z");
  trace(g, "#3a5665", 3, "M133 124 L152 122");
  trace(g, "#2c4654", 4, "M118 144 C130 140 146 140 156 143");
  // His cap, a funnel turned over
  fill(g, tin(82, 180), "M80 86 C94 66 116 52 122 36 H142 C146 52 168 66 182 84 C152 94 108 95 80 86Z");
  fill(g, tin(121, 142), "M123 8 H140 L142 38 H121Z");
  trace(g, "#eef8fb", 4, "M80 86 C108 96 152 95 182 84");
  // The hand on the place where a heart should be
  limb(g, [[178, 186], [222, 226], [166, 232]], 22, "#9fb6c2");
  limb(g, [[184, 184], [218, 220], [180, 224]], 6, "#f4fbfd");
  joint(180, 186, 14);
  joint(210, 224, 11);
  oval(g, 154, 228, 16, 12, "#dcebf0", -0.1);
  for (const y of [220, 227, 234]) limb(g, [[142, y], [156, y - 1]], 3, "#5f7c8a");
};

/** 380 x 380, facing right. Very big and very much afraid. He dries his eyes with the tip of his tail. */
export const LION: P = [380, 380];
export const lion: Draw = (g) => {
  const hide = "#d08a3c";
  const tail = () => {
    limb(g, [[70, 350], [-40, 230], [40, 120], [142, 152]], 15, "#7a4220");
    limb(g, [[70, 350], [-34, 230], [42, 126], [140, 150]], 8, hide);
  };
  tail();
  // Haunch and back
  fill(g, down(g, 200, 372, "#d9964a", "#b06a2c", "#6d3a1c"), "M60 372 C20 350 14 280 48 238 C80 200 150 190 208 214 L252 372Z");
  fill(g, down(g, 270, 372, "#eab062", "#b06a2c"), "M66 372 C34 338 46 284 88 272 C134 264 158 306 146 372Z");
  // Forelegs, side by side, and four big paws
  limb(g, [[196, 250], [186, 312], [184, 352]], 46, "#a8622a");
  trace(g, down(g, 240, 360, "#eab062", "#c47c36"), 50, "M256 250 Q262 312 258 352");
  for (const [x, w, c] of [[104, 46, "#c98a44"], [186, 34, "#c98a44"], [264, 38, "#f0bf78"]] as const) {
    oval(g, x, 362, w, 16, c);
    for (const d of [-0.4, 0.1, 0.6]) limb(g, [[x + w * d, 354], [x + w * d + 2, 370]], 3.4, "#6d3a1c");
  }
  // The mane: dark locks behind, bright ones in front
  oval(g, 222, 152, 124, 136, "#5a2814");
  for (let ring = 0; ring < 3; ring++)
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + ring * 0.09;
      const r = [128, 108, 88][ring] + ((i * 29) % 11);
      const [c, q] = [Math.cos(a), Math.sin(a)];
      const lit = Math.max(0, Math.min(2.99, 1.4 + c * 1.1 - q * 0.6));
      limb(g, [[222 + c * 58, 150 + q * 62], [222 + c * r * 0.8 - q * 9, 150 + q * r * 0.84 + c * 9], [222 + c * r, 152 + q * r * 1.05]], 12 - ring * 1.6, [["#6d3018", "#8a4420", "#a85a28"], ["#8a4420", "#b4652a", "#d08438"], ["#a85a28", "#d08438", "#f0b050"]][ring][Math.floor(lit)]);
    }
  // Ears laid back
  for (const [x, a] of [[150, -0.6], [290, 0.6]]) {
    oval(g, x, 76, 22, 17, "#b4652a", a);
    oval(g, x, 80, 12, 9, "#e8a88c", a);
  }
  // Face
  fill(g, across(g, 156, 290, "#c47c36", hide, "#f3c070"), "M158 128 C158 84 190 70 224 70 C258 70 288 86 286 128 C286 158 280 190 264 208 C246 226 200 226 182 208 C164 190 158 158 158 128Z");
  fill(g, "#f3c581", "M206 84 C206 120 202 150 196 170 H254 C246 150 244 120 242 84Z");
  oval(g, 206, 190, 30, 24, "#fbe6bd");
  oval(g, 246, 190, 30, 24, "#fff1d2");
  oval(g, 226, 214, 22, 15, "#f3d9a4");
  fill(g, "#8a3a3a", "M202 158 C214 152 240 152 252 158 C248 174 236 180 227 181 C218 180 206 174 202 158Z");
  oval(g, 219, 161, 7, 3.6, "#d98a80");
  limb(g, [[227, 180], [227, 194]], 4, "#5a2420");
  trace(g, "#5a2420", 5, "M196 208 C206 194 220 192 227 195 C234 192 248 194 260 208");
  for (const [x, y] of [[192, 188], [186, 196], [260, 188], [266, 196]]) oval(g, x, y, 2.6, 2.6, "#7a4a30");
  eye(g, 190, 132, 16, "#7a5a1c", 3, 2);
  eye(g, 258, 131, 15, "#7a5a1c", 3, 2);
  // Brows that rise in the middle: he is no hero, he thinks
  limb(g, [[166, 120], [180, 106], [206, 100]], 8, "#5a2814");
  limb(g, [[282, 118], [270, 106], [242, 100]], 8, "#5a2814");
  for (const [x, y] of [[264, 156], [268, 174]]) {
    oval(g, x, y, 6, 8.5, "#9fdcf2");
    oval(g, x - 1.5, y - 3, 2.2, 3, "#ffffff");
  }
  // The tail comes round to wipe the other eye
  g.save();
  g.beginPath();
  g.rect(0, 0, 380, 190);
  g.clip();
  tail();
  g.restore();
  for (let i = 0; i < 9; i++) limb(g, [[138, 152], [158, 138 + i * 4], [180 + (i % 3) * 5, 132 + i * 5.4]], 7, ["#8a4420", "#d08438", "#5a2814"][i % 3]);
};

/** 340 x 460, facing left. One eye, pigtails on end with fright, and nothing left below the waist but syrup. */
const WITCH: P = [340, 460];
export const witch: Draw = (g) => {
  const skin = across(g, 110, 214, "#efe0a0", "#cdb56c", "#8a7440");
  // Her umbrella flies up behind her
  limb(g, [[270, 214], [312, 66]], 7, "#d9b45a");
  fill(g, across(g, 288, 332, "#e0b43c", "#a8641c", "#5a2a14"), "M290 176 C286 132 300 70 322 30 C334 78 330 140 306 182Z");
  for (const q of ["M298 176 C298 130 308 80 322 34", "M302 180 C314 140 322 90 322 34"]) trace(g, "#5a2a14", 3, q);
  // Pigtails, on end with fright
  for (const [a, b, c, x, y] of [[[124, 122], [92, 116], [70, 70], 88, 104], [[206, 122], [240, 122], [258, 84], 240, 114]] as [P, P, P, number, number][]) {
    limb(g, [a, b, c], 12, "#3a2a22");
    limb(g, [a, b, c], 4, "#8a6a4a");
    fill(g, "#e8b83a", `M${x} ${y} l-13 -9 l2 18Z M${x} ${y} l13 -9 l-2 18Z`);
  }
  // The gown runs down into a pool
  const gown = "M130 212 C114 250 104 300 90 344 C78 380 44 396 8 424 C50 462 292 462 332 424 C300 398 264 382 252 344 C240 300 228 250 212 212Z";
  fill(g, down(g, 212, 452, "#8a4f9c", "#5a2f70", "#4a2a44", "#7a4a26", "#a9713a"), gown);
  within(g, gown, () => {
    for (const [x, u, v] of [[140, 116, 70], [158, 148, 130], [178, 184, 200], [200, 222, 268]]) limb(g, [[x, 220], [u, 320], [v, 410]], 5, "#2f1838");
    for (const [x, u, v] of [[148, 130, 100], [168, 166, 168], [190, 204, 236]]) limb(g, [[x, 224], [u, 320], [v, 400]], 4, "#b98ac4");
    for (const [y, r] of [[404, 92], [420, 128], [438, 150]]) trace(g, "#e0a860", 5, `M${170 - r} ${y} C${170 - r / 2} ${y + 16} ${170 + r / 2} ${y - 12} ${170 + r} ${y + 4}`);
    for (const [x, y, r] of [[60, 424, 9], [206, 428, 12], [282, 420, 8], [128, 440, 8]]) {
      oval(g, x, y, r, r * 0.7, "#d99a56");
      oval(g, x - 2, y - 2, r * 0.4, r * 0.3, "#fff0cc");
    }
  });
  // Arms thrown up, in wide sleeves
  fill(g, across(g, 30, 140, "#a868b8", "#5a2f70"), "M136 218 C108 232 74 220 56 176 L30 190 C44 252 96 272 134 262Z");
  fill(g, "#4a2560", "M206 218 C234 232 256 224 268 190 L292 204 C282 258 240 274 208 262Z");
  limb(g, [[44, 184], [36, 156]], 13, "#d9c47e");
  for (const [x, y] of [[10, 140], [18, 122], [34, 112], [52, 126]]) limb(g, [[36, 156], [(36 + x) / 2 - 2, (156 + y) / 2 - 6], [x, y]], 6, "#e6d48e");
  limb(g, [[280, 198], [284, 180]], 13, "#a8904e");
  oval(g, 285, 176, 12, 11, "#b89f58");
  // A ruff, and her one-eyed face
  for (let i = 0; i < 9; i++) oval(g, 122 + i * 12, 212 + Math.sin((i / 8) * Math.PI) * 9, 9, 12, i % 2 ? "#f6ead0" : "#c9b78a");
  fill(g, skin, "M118 124 C116 96 214 96 216 126 C218 158 204 184 186 200 C172 214 154 214 144 202 C128 184 118 158 118 124Z");
  limb(g, [[196, 176], [184, 166], [176, 172]], 3, "#7a6434");
  oval(g, 156, 184, 14, 17, "#4a1420");
  oval(g, 156, 194, 8, 6, "#b8485a");
  fill(g, "#fff6e0", "M150 168 H158 L155 178Z");
  eye(g, 144, 136, 19, "#e0a81c", -4, -1);
  limb(g, [[122, 122], [138, 104], [162, 116]], 6, "#3a2a22");
  fill(g, down(g, 130, 176, "#f3e6ac", "#b89f58"), "M160 130 C150 146 126 152 104 172 C130 178 156 172 170 160Z");
  oval(g, 126, 166, 3.6, 3.2, "#7a5a2c");
  limb(g, [[164, 112], [216, 152]], 5, "#1b1424");
  fill(g, "#1b1424", "M176 124 L208 130 C210 150 198 160 186 158 C176 152 172 138 176 124Z");
  // The tall hat, crooked at the tip
  fill(g, across(g, 112, 246, "#6a4f94", "#33244e", "#171024"), "M112 98 C130 66 142 34 184 10 C208 -2 236 6 250 24 C226 20 212 30 212 48 C214 66 220 82 224 98Z");
  fill(g, "#e8b83a", "M112 98 L122 78 C152 90 188 90 218 78 L224 98 C188 110 146 110 112 98Z");
  oval(g, 168, 102, 88, 13, "#2a1d40", 0.03);
  trace(g, "#8a6cb4", 4, "M82 102 C112 118 220 120 254 106");
};

/** 190 x 290, facing left. A little old man with a bald head, as surprised as you are. */
const WIZARD: P = [190, 290];
const wizard: Draw = (g) => {
  const coat = across(g, 40, 150, "#4fc08a", "#1f8a5e", "#0f4f3c");
  // Coat tails, striped trousers, shoes
  fill(g, "#0f4f3c", "M122 176 C140 206 150 232 146 256 L118 240 L96 190Z");
  for (const [x, u] of [[84, 76], [112, 118]]) {
    limb(g, [[x, 206], [u, 268]], 25, "#d8cfae");
    for (const d of [-6, 5]) limb(g, [[x + d, 206], [u + d, 268]], 3.6, "#5a6a5c");
    fill(g, "#2a1a20", `M${u + 14} 268 H${u - 12} C${u - 30} 272 ${u - 34} 280 ${u - 30} 286 H${u + 14}Z`);
  }
  // Waistcoat, round as an egg, and the coat open over it
  oval(g, 94, 170, 40, 46, across(g, 54, 134, "#ffe08a", "#e0a83a", "#9a6420"));
  for (const y of [152, 170, 188]) oval(g, 84, y, 4, 4, "#8a4a1c");
  fill(g, coat, "M104 126 C142 128 150 176 136 216 C126 214 116 208 110 200 C122 172 118 148 104 126Z");
  fill(g, coat, "M74 128 C52 134 46 168 56 204 C62 204 68 200 72 194 C62 168 66 146 74 128Z");
  // Both hands up, with the threads in them
  limb(g, [[66, 142], [30, 148], [26, 108]], 22, "#4fc08a");
  limb(g, [[126, 144], [164, 146], [162, 104]], 22, "#1a7552");
  for (const [x, y] of [[26, 92], [162, 88]]) {
    limb(g, [[x, y + 14], [x, y + 8]], 17, "#fbf6ea");
    oval(g, x, y, 11, 11, "#f0c090");
    limb(g, [[x + 5, y - 4], [x + 3, y - 14]], 5, "#f0c090");
    limb(g, [[x - 4, y - 4], [x - 6, y - 14]], 5, "#f0c090");
  }
  // A great bald head, with a white tuft on each side
  for (const [x, y] of [[132, 66], [138, 76], [132, 86], [52, 72], [48, 82], [54, 90]]) oval(g, x, y, 13, 11, "#f4f1e6");
  oval(g, 92, 66, 43, 47, round(g, 76, 40, 6, 74, "#ffe6c4", "#eeb98a", "#b87a4e"));
  oval(g, 74, 32, 11, 6, "#fff8ea", -0.4);
  for (const y of [40, 48]) limb(g, [[70, y + 2], [88, y - 3], [108, y + 2]], 2.6, "#b87a4e");
  limb(g, [[60, 56], [70, 47], [82, 54]], 5, "#f4f1e6");
  limb(g, [[94, 54], [106, 47], [118, 56]], 5, "#f4f1e6");
  // Green spectacles, like everyone in his city
  for (const [x, r] of [[71, 12], [103, 13]]) {
    oval(g, x, 70, r + 3, r + 3, "#8a6a1c");
    oval(g, x, 70, r, r, "#8ff0b0");
    oval(g, x - 2, 68, 5, 6.4, "#12201a");
    oval(g, x - 4, 65, 2.2, 2.4, "#ffffff");
  }
  limb(g, [[84, 70], [89, 70]], 4, "#8a6a1c");
  oval(g, 83, 83, 10, 8, "#e88f6c");
  oval(g, 80, 80, 3.4, 2.6, "#ffd9c0");
  oval(g, 86, 102, 8, 7, "#6d1a22");
  // Bow tie
  fill(g, "#e0503a", "M88 124 L66 114 V136Z M88 124 L110 114 V136Z");
  oval(g, 88, 124, 6, 6, "#a82a24");
};

/** 210 x 200. One room, four walls and a roof, grey as the prairie. `home` puts a lamp in its window. */
const FARMHOUSE: P = [210, 200];
const farmhouse =
  (home: boolean): Draw =>
  (g) => {
    fill(g, "#3c3a48", "M150 20 H166 V66 H150Z");
    fill(g, across(g, 112, 190, "#6d6a7a", "#4c4a5a"), "M112 86 L190 74 V178 L112 192Z");
    fill(g, across(g, 20, 112, "#d9d4cc", "#a5a0a4"), "M20 88 L66 38 L112 86 V192 L20 180Z");
    for (let i = 0; i < 7; i++) {
      limb(g, [[22, 96 + i * 13], [110, 98 + i * 14]], 2.4, "#7d7884");
      limb(g, [[114, 98 + i * 14], [188, 88 + i * 13]], 2.4, "#35333f");
    }
    fill(g, across(g, 60, 200, "#8d8798", "#575263"), "M66 32 L148 18 L206 76 L118 92Z");
    for (const k of [0.3, 0.6]) limb(g, [[66 + 52 * k, 32 + 60 * k], [148 + 58 * k, 18 + 58 * k]], 3, "#3c3a48");
    trace(g, "#4c4858", 9, "M10 98 L66 32 L118 92");
    // The door, and what is behind it
    fill(g, home ? "#ffd873" : "#241c2c", "M46 116 H88 V188 L46 184Z");
    fill(g, "#e8e2d4", "M134 108 L166 103 V136 L134 141Z");
    fill(g, home ? "#ffe9a6" : "#241c2c", "M138 112 L162 108 V132 L138 136Z");
    if (home) {
      // Aunt Em, with her arms open
      fill(g, "#3a4a72", "M56 188 C56 160 60 146 67 146 C74 146 80 160 80 188Z");
      fill(g, "#fbf6ea", "M62 188 V158 H73 V188Z");
      trace(g, "#3a4a72", 5, "M66 156 L50 142 M68 156 L84 142");
      oval(g, 67, 136, 8, 9, "#eeb98a");
      oval(g, 67, 130, 9, 6, "#8d8798");
      return;
    }
  };
/** Dorothy in its door, with Toto in her arms. */
const doorway: Draw = (g) => {
  oval(g, 66, 140, 17, 18, "#f49ab2");
  oval(g, 67, 143, 11, 12, "#f3c49a");
  for (const x of [63, 72]) oval(g, x, 142, 2.6, 3.4, "#1a0d0c");
  fill(g, "#7fa8dc", "M52 186 C52 164 58 158 67 158 C76 158 82 164 82 187Z");
  oval(g, 78, 170, 10, 9, "#17171f");
  oval(g, 80, 168, 2, 2, "#ffffff");
};

/** 124 x 220. One of the small people of that country, in a pointed hat with bells. In the city they wear green spectacles. */
const FOLK: P = [124, 220];
const folk =
  (cloth: string, dark: string, glasses = false): Draw =>
  (g) => {
    for (const [x, u] of [[50, 44], [74, 80]]) {
      limb(g, [[x, 168], [u, 202]], 15, dark);
      oval(g, u + 4, 208, 16, 9, "#4a2c1c");
    }
    // Arms in the air
    limb(g, [[42, 118], [14, 116], [12, 82]], 14, dark);
    limb(g, [[82, 118], [110, 116], [112, 82]], 14, cloth);
    for (const x of [12, 112]) oval(g, x, 74, 8, 9, "#f0bd92");
    fill(g, across(g, 24, 100, dark, cloth, cloth), "M46 102 C30 128 26 156 20 182 C46 194 78 194 104 182 C98 156 94 128 78 102Z");
    trace(g, "#ffe08a", 5, "M24 176 C48 186 76 186 100 176");
    limb(g, [[46, 104], [62, 110], [78, 104]], 9, "#fff6e2");
    oval(g, 62, 78, 25, 26, "#f3c49a");
    for (const x of [46, 78]) oval(g, x, 86, 6, 4.5, "#f0896e");
    for (const x of [53, 72]) {
      if (glasses) oval(g, x, 76, 11, 11, "#1f8a5e");
      eye(g, x, 76, glasses ? 8 : 6.5, glasses ? "#8ff0b0" : "#3f6a8c");
    }
    trace(g, "#8e2430", 4, "M54 91 Q62 98 71 91");
    fill(g, across(g, 34, 92, dark, cloth, cloth), "M34 62 C48 46 54 24 62 2 C70 24 76 46 90 62Z");
    oval(g, 62, 62, 40, 8, cloth);
    for (const x of [24, 43, 62, 81, 100]) oval(g, x, 69 - Math.abs(x - 62) * 0.08, 4, 4.4, "#ffd873");
  };

/** 90 x 70. */
const brain: Draw = (g) => {
  for (const [x, y, r] of [[24, 36, 20], [40, 24, 20], [62, 26, 21], [70, 44, 17], [44, 46, 24]]) oval(g, x, y, r, r, "#f7a9b8");
  trace(g, "#c25a7e", 4.5, "M45 6 C38 22 52 34 44 66", "M14 36 C22 28 30 40 24 50", "M30 18 C34 28 26 32 32 40", "M60 14 C56 26 70 28 64 40", "M58 50 C64 44 74 52 78 42");
};
const heart: Draw = (g) => fill(g, "#f0382c", "M20 37 C6 27 1 18 3 10 C5 2 16 1 20 10 C24 1 35 2 37 10 C39 18 34 27 20 37Z");

/** 400 x 500. An enormous head with no hair and no body, lit from below by the city. Its eyes are empty and its lips are shut. */
const HEAD: P = [400, 500];
const greatHead: Draw = (g) => {
  const [deep, dark, mid, pale, light] = ["#0d2730", "#28575a", "#74a183", "#d6dba6", "#fffad8"];
  const skull = "M200 8 C300 8 364 84 364 188 C364 240 358 288 340 336 C322 408 266 484 200 484 C134 484 78 408 60 336 C42 288 36 240 36 188 C36 84 100 8 200 8Z";
  for (const d of [-1, 1]) {
    const x = 200 + d * 170;
    oval(g, x, 262, 24, 56, down(g, 206, 318, dark, mid, pale), d * -0.1);
    oval(g, x - d * 3, 258, 11, 32, deep, d * -0.1);
    oval(g, x - d * 2, 304, 13, 14, pale);
  }
  fill(g, down(g, 8, 484, "#143c46", "#28605f", "#5c9079", "#b4c594", "#f4edbd", "#fffad8"), skull);
  within(g, skull, () => {
    fill(g, across(g, 30, 370, "#0d2730d0", "#0d273000", "#0d273000", "#0d273000", "#0d2730b0"), "M0 0 H400 V500 H0Z");
    oval(g, 200, 96, 130, 62, round(g, 200, 90, 8, 130, "#5c907990", "#5c907900"));
    for (const d of [-1, 1]) oval(g, 200 + d * 92, 330, 56, 46, round(g, 200 + d * 92, 336, 4, 56, "#f4edbdb0", "#f4edbd00"));
  });
  for (const [y, w] of [[112, 70], [136, 86], [160, 74]]) trace(g, dark, 5, `M${200 - w} ${y + 9} C${200 - w / 2} ${y - 7} ${200 + w / 2} ${y - 7} ${200 + w} ${y + 9}`);
  for (const d of [-1, 1]) {
    const at = (x: number) => 200 + d * x;
    // The pit of the eye, the brow bright on its underside, the heavy lid
    oval(g, at(76), 240, 62, 40, deep);
    fill(g, pale, `M${at(10)} 222 C${at(34)} 184 ${at(106)} 172 ${at(152)} 218 C${at(112)} 200 ${at(58)} 204 ${at(26)} 234Z`);
    trace(g, light, 7, `M${at(22)} 214 C${at(50)} 188 ${at(104)} 184 ${at(144)} 210`);
    oval(g, at(76), 246, 49, 27, "#fffdec");
    fill(g, mid, `M${at(22)} 246 C${at(42)} 206 ${at(112)} 204 ${at(130)} 248 C${at(106)} 230 ${at(48)} 230 ${at(22)} 246Z`);
    trace(g, deep, 4, `M${at(24)} 247 C${at(48)} 229 ${at(106)} 229 ${at(129)} 248`);
    trace(g, "#5c9079", 4.5, `M${at(36)} 286 C${at(62)} 300 ${at(96)} 298 ${at(116)} 282`);
    // From the nose to the corner of the mouth, and the hollow beside the nose
    trace(g, "#5c9079", 6, `M${at(48)} 330 C${at(80)} 348 ${at(92)} 370 ${at(92)} 392`);
    fill(g, "#5c9079", `M${at(6)} 226 C${at(10)} 270 ${at(18)} 300 ${at(42)} 322 L${at(22)} 326 C${at(4)} 300 ${at(2)} 262 ${at(6)} 226Z`);
  }
  // The nose, bright underneath
  fill(g, down(g, 224, 360, mid, "#b4c594", pale, light), "M186 224 C190 282 180 306 158 328 C154 352 184 350 200 360 C216 350 246 352 242 328 C220 306 210 282 214 224Z");
  for (const x of [178, 222]) oval(g, x, 343, 10, 5.5, deep);
  fill(g, down(g, 380, 446, "#6f9a7e", "#8fae88", "#fffad8"), "M122 402 C152 380 184 378 200 386 C216 378 248 380 278 402 C252 440 226 446 200 446 C174 446 148 440 122 402Z");
  trace(g, "#8fae88", 5, "M150 440 C182 456 218 456 250 440");
  trace(g, light, 4, "M126 400 C154 380 184 380 200 387 C216 380 246 380 274 400");
  oval(g, 200, 470, 34, 9, "#ffffff80");
};
/** Its eyes, under their lids. */
const gaze: Draw = (g) => {
  for (const x of [118, 270])
    within(g, `M${x - 48} 247 C${x - 22} 229 ${x + 34} 229 ${x + 60} 247 C${x + 40} 282 ${x - 28} 282 ${x - 48} 247Z`, () => {
      oval(g, x, 248, 25, 25, "#0b6e4c");
      oval(g, x, 248, 19, 19, "#2fcf8c");
      oval(g, x, 249, 10, 13, "#07161a");
      oval(g, x - 8, 239, 6.5, 6.5, "#ffffff");
    });
};
/** Its mouth, which opens and shuts by itself. */
const speech: Draw = (g) => fill(g, "#0d2730", "M134 403 C166 394 184 398 200 401 C216 398 234 394 266 403 C240 424 224 428 200 428 C176 428 160 424 134 403Z");

/** Where the city stands, and all the light comes from. */
const [CX, CY] = [1440, 606];
const road = through([[1440, 600, 9], [1450, 628, 13], [1400, 664, 18], [1348, 708, 26], [1374, 766, 38], [1452, 828, 54], [1486, 902, 80], [1390, 996, 150], [1090, 1130, 310]]);
const WAY = Array.from({ length: 120 }, (_, i) => road(i / 119));

/** Lays bricks along a road that lies on the ground, so its far end is narrow and its bends are flat. `from` is where they are large enough to be seen one by one. */
const bricks = (g: G, way: (t: number) => Bend, tone: (t: number, edge: number) => RGB, mortar: string, from: number, abreast: number) => {
  const edge = (t: number, u: number): P => {
    const [x, y, w] = way(t);
    const [p, q] = [way(Math.min(1, t + 0.01)), way(Math.max(0, t - 0.01))];
    const [dx, dy] = [p[0] - q[0], (p[1] - q[1]) / 0.42];
    const n = Math.hypot(dx, dy);
    return [x + (dy / n) * w * u, y - (dx / n) * w * u * 0.42];
  };
  for (let t = 0, row = 0; t < 1; row++) {
    const next = Math.min(1, t + 0.009 + t * t * 0.022);
    for (let k = 0; k <= abreast; k++) {
      const at = (j: number) => Math.max(-1, Math.min(1, ((j - (row % 2) / 2) / abreast) * 2 - 1));
      if (at(k) === at(k + 1)) continue;
      g.fillStyle = g.strokeStyle = `rgb(${tone(t, Math.abs(at(k + 0.5))).map((v) => v * 255).join()})`;
      g.beginPath();
      for (const p of [edge(t, at(k)), edge(t, at(k + 1)), edge(next, at(k + 1)), edge(next, at(k))]) g.lineTo(...p);
      g.closePath();
      g.fill();
      g.lineWidth = Math.max(1, (t - from) * 7);
      if (t > from) g.strokeStyle = mortar;
      g.stroke();
    }
    t = next;
  }
};

type Tower = [x: number, w: number, top: number, roof: "spire" | "dome"];
const tower = (g: G, [x, w, top, roof]: Tower, foot: number, wall: string[], cap: string[], trim: string) => {
  const [l, r] = [x - w / 2, x + w / 2];
  g.fillStyle = across(g, l, r, ...wall);
  g.fillRect(l, top, w, foot - top);
  const shape = roof === "spire" ? `M${l - 3} ${top} L${x} ${top - w * 2.4} L${r + 3} ${top}Z` : `M${l} ${top} C${x - w * 0.85} ${top - w * 0.6} ${x - w * 0.16} ${top - w * 0.8} ${x} ${top - w * 1.5} C${x + w * 0.16} ${top - w * 0.8} ${x + w * 0.85} ${top - w * 0.6} ${r} ${top}Z`;
  fill(g, across(g, l, r, ...cap), shape);
  g.fillStyle = trim;
  g.fillRect(l - 3, top - 2, w + 6, 6);
};
const TOWERS: Tower[] = [[236, 58, 146, "dome"], [178, 34, 184, "spire"], [294, 34, 176, "spire"], [132, 40, 236, "dome"], [342, 42, 226, "dome"], [92, 30, 270, "spire"], [384, 30, 262, "spire"], [52, 34, 304, "dome"], [424, 32, 300, "dome"]];
const HAZY: Tower[] = [[44, 18, 268, "spire"], [78, 20, 214, "spire"], [112, 22, 168, "spire"], [152, 20, 128, "spire"], [196, 22, 150, "spire"], [284, 22, 134, "spire"], [324, 20, 162, "spire"], [360, 24, 190, "spire"], [398, 20, 232, "spire"], [430, 18, 276, "spire"]];

/** 470 x 380. The city of green marble, dark against its own light. */
export const CITY: P = [470, 380];
export const city: Draw = (g) => {
  const [mist, jade] = [["#6db488", "#d8f0b0", "#8fcc96"], ["#073c32", "#148a62", "#7ff0b4", "#0f6a50"]];
  for (const q of HAZY) tower(g, q, 380, mist, mist, "#f4ffd8");
  for (const q of TOWERS) tower(g, q, 380, jade, q[3] === "spire" ? jade : ["#a8701c", "#ffd45a", "#fff8d0", "#e0a83a"], "#f4ffd8");
  // The wall, and the gate where the road ends
  g.fillStyle = down(g, 322, 380, "#4fd89c", "#0f6a50");
  g.fillRect(10, 330, 450, 50);
  g.fillStyle = "#f4ffd8";
  for (let x = 10; x < 458; x += 18) g.fillRect(x, 322, 10, 12);
  for (const x of [34, 72, 110, 148, 186, 284, 322, 360, 398, 436]) fill(g, "#fff3a8", `M${x - 8} 372 V352 C${x - 8} 338 ${x + 8} 338 ${x + 8} 352 V372Z`);
  fill(g, "#08392f", "M204 380 V340 C204 306 268 306 268 340 V380Z");
  fill(g, "#fffbd0", "M212 380 V342 C212 316 260 316 260 342 V380Z");
};

/** 700 x 720, for the sky: the same city and its road, in a few large shapes. */
const sign: Draw = (g) => {
  const wall = ["#6b7abb", "#d9d4cc", "#fff6e0", "#7f8dc8"];
  const cap = ["#7f8dc8", "#fff6e0", "#8f9ccf"];
  for (const q of [[170, 58, 262, "spire"], [530, 58, 262, "spire"], [256, 74, 214, "spire"], [444, 74, 214, "spire"]] as Tower[]) tower(g, q, 424, wall, cap, "#5b6db1");
  tower(g, [350, 108, 178, "dome"], 424, wall, ["#0f6a50", "#2fc088", "#c9ffd8", "#1a8a62"], "#ffe9a6");
  for (const [x, y] of [[350, 230], [350, 290], [256, 262], [444, 262], [256, 322], [444, 322], [170, 316], [530, 316]]) fill(g, "#1c2a62", `M${x - 10} ${y + 32} V${y + 8} C${x - 10} ${y - 6} ${x + 10} ${y - 6} ${x + 10} ${y + 8} V${y + 32}Z`);
  g.fillStyle = down(g, 380, 436, "#efe6cf", "#6b7abb");
  g.fillRect(112, 384, 476, 52);
  for (let x = 112; x < 580; x += 34) g.fillRect(x, 368, 20, 20);
  fill(g, "#1c2a62", "M318 436 V400 C318 362 382 362 382 400 V436Z");
  bricks(g, through([[350, 432, 26], [364, 452, 34], [432, 488, 48], [424, 538, 62], [306, 586, 82], [262, 640, 104], [350, 716, 140]]), (t, u) => gold(0.98 - u * 0.3 - (Math.floor(t * 400) % 3) * 0.12), "#6d4a16", 0.35, 4);
};

// ---- how they move ----

/** Someone on their way: a step, and another. */
const walk = hop(9, 0.42, 0.03);
/** Keeps a piece in step with the thing named `n` before it, whose middle is `u`, `v` away. The stage starts everything it names 1.7 seconds apart. */
const along =
  (live: Live, n: number, [u, v]: P = [0, 0]): Live =>
  (t) => {
    const [x, y, turn = 0, ...more] = live(t - n * 1.7);
    return [x + turn * v, y - turn * u, turn, ...more];
  };
/** The house rides round the top of the storm, and is lost in it on the far side. */
const ride: Live = (t) => {
  const [c, q] = [Math.cos(t * 1.3), Math.sin(t * 1.3)];
  return [c * 150 - 60, q * 48, c * 0.16, 0.9 + q * 0.14, Math.max(0, -q * 3 - 2)];
};
const drowse = rock(11, 12, 8, 0.05);
/** The great head hangs in the air. */
const hang = rock(9, 7, 6);
/** The Witch goes on melting for as long as anyone looks. */
const melting: Live = (t) => {
  const k = Math.min(1, Math.max(0, (Math.sin(t * 0.3 - 1.4) - 0.3) * 2.2));
  return [Math.sin(t * 2) * 3, k * 280, Math.sin(t * 1.4) * 0.02, 1, k];
};

export const ozScene: Scene = {
  paint() {
    const s = new Sheet(1900);
    const dark = "#0a1a1e";
    // Evening light in rings round a city that is still below the hills
    const air = ramp("#fff0a8", "#c9cf80", "#4fa07c", "#236a64", "#143f4a", "#0c2632");
    for (let r = 40; r < 1700; r += 17 + r * 0.007)
      for (let a = -0.06; a < Math.PI + 0.06; a += (21 + r * 0.011) / r) {
        const [x, y] = [CX - Math.cos(a) * r, CY + 24 - Math.sin(a) * r];
        if (y < -165 || x < -60 || x > 1980 || (x < 600 && s.r() < 0.5)) continue;
        const ray = 0.5 + 0.5 * Math.sin(a * 23) * Math.sin(a * 9 + 1);
        s.add({ x: x + s.soft() * 5, y: y + s.soft() * 5, z: -6 - s.r(), size: s.range(17, 27), rot: a - Math.PI / 2 + s.soft() * 0.15, color: air(r / 1000 + s.soft() * 0.06), alpha: s.range(0.18, 0.5) + ray * 0.2 + Math.max(0, 0.4 - r / 700), part: SCENERY, sway: 0.25, glow: r < 240 ? 0.3 : 0 });
      }
    // Hills behind hills. The left ones are still grey: that is Kansas.
    const hills: [(x: number) => number, number, number, number, string[]][] = [
      [(x) => 640 - 34 * Math.exp(-(((x - CX) / 290) ** 2)) - Math.sin(x * 0.0068) * 13, 96, 13, -4.4, ["#e6dc84", "#86b468", "#3c7f62"]],
      [(x) => 694 - 30 * Math.sin((x - 1180) * 0.0058) - 14 * Math.sin(x * 0.013), 168, 16, -3.2, ["#b4c45a", "#4f8a4a", "#1c5644"]],
      [(x) => 806 + 34 * Math.sin((x - 1240) * 0.0062), 176, 19, -2.2, ["#86a044", "#2c6a40", "#143f34"]],
      [(x) => 958 - 26 * Math.sin((x - 900) * 0.005), 180, 23, -1.4, ["#5f7f38", "#1b4a33", "#0a2624"]],
    ];
    hills.forEach(([top, depth, size, z, c], i) => {
      for (let x = -60; x < 1980; x += size * (x < 640 ? 1.25 : 0.76))
        for (let v = 0; v < depth; v += size * 0.76) {
          const y = top(x) + v;
          if (hills[i + 1] && y > hills[i + 1][0](x) + 12) break;
          // Light falls from the city, and lies along the road
          const [rx, , w] = WAY.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a));
          const lit = Math.min(1, Math.hypot((x - CX) / 640, (y - CY) / 470)) - 0.34 * Math.exp(-Math.max(0, Math.abs(x - rx) - w) / 70);
          const kansas = Math.max(0, Math.min(1, (1080 - x) / 260)) * (i < 2 ? 0.85 : 0.25);
          const green = ramp(...c)((v / depth) * 0.6 + lit * 0.55 + s.soft() * 0.12);
          const grey = ramp("#8f8c88", "#5b5a62", "#34353f")((v / depth) * 0.7 + 0.2 + s.soft() * 0.12);
          s.add({ x: x + s.soft() * 6, y: y + s.soft() * 4, z, size: size * s.range(0.95, 1.35), rot: v ? s.soft() * 0.3 : -1.2 + s.soft() * 0.6, color: green.map((k, j) => k + (grey[j] - k) * kansas) as RGB, alpha: 0.92 - i * 0.13, part: SCENERY, sway: v ? 0.1 : 0.5 });
        }
    });
    // Poppies: red dust in the distance, and whole flowers at our feet
    for (const [x, y, wide, n] of [[1200, 752, 80, 60], [1640, 712, 110, 60], [1600, 800, 60, 40], [1250, 850, 50, 30]])
      for (let i = 0; i < n; i++) s.add({ x: x + s.soft() * wide, y: y + s.soft() * wide * 0.24, z: -1.2, size: s.range(8, 14), rot: s.r() * 6, color: ramp("#8a1420", "#d8302c", "#ff7a4a")(s.r()), part: SCENERY, sway: 0.4 });
    letterize(s, (g) => {
      for (const [x, y, k] of [[38, 74, 1], [104, 92, 0.8], [812, 78, 0.9], [868, 52, 0.7], [922, 88, 1.1], [1108, 84, 0.9], [1164, 58, 0.75], [596, 96, 0.7]]) {
        limb(g, [[x, y], [x - 4, 120]], 5, "#2f6a34");
        for (let i = 0; i < 5; i++) oval(g, x + Math.cos(i * 1.257 - 0.3) * 13 * k, y + Math.sin(i * 1.257 - 0.3) * 9 * k, 13 * k, 10 * k, ["#f0503a", "#d8302c", "#b01e28", "#c82a2c", "#ff7a52"][i]);
        oval(g, x, y, 7 * k, 5 * k, "#1a0c12");
      }
    }, { x: 720, y: 980, w: 1200, h: 118, part: SCENERY, z: 1.4, step: 5, size: 11, sway: 0.5 });

    /** A figure with its feet at `foot`. Its face, a window of the drawing, is painted again in finer strokes. */
    const stand = (draw: Draw, size: P, k: number, x: number, foot: number, part: number, z: number, face?: [number, number, number, number], step = 4.7) => {
      const y = foot - size[1] * k;
      letterize(s, (g) => (g.scale(k, k), draw(g)), { x, y, w: size[0] * k, h: size[1] * k, part, z, step, size: step * 2.2, sway: 0.08, outline: dark, fine: !face });
      if (!face) return;
      const [u, v, w, h] = face;
      letterize(s, (g) => (g.scale(k, k), g.translate(-u, -v), draw(g)), { x: x + u * k, y: y + v * k, w: w * k, h: h * k, part, z: z + 0.03, step: 3.6, size: 7.6, sway: 0.08, outline: dark, fine: true });
    };

    // 0: the cyclone, turning, with a small house high on its shoulder
    // At last the two of them are seen where they are, in the one room of the house
    room(s, 0, "Dorothy held", { color: "#2c2a34", bare: true, live: rock(6, 26, 18, 0.05) }, farm);
    s.name(0, "Dorothy held", { passing: true, live: rock(3, 4, 3, 0.04), then: [{ cue: "asleep", over: 1, gone: 1 }] });
    stand(dorothy("walk"), DOROTHY, 1.1, 1180, 960, 0, 1.2, [52, 32, 136, 116], 4.2);
    stand(toto, TOTO, 0.95, 1322, 842, 0, 1.3, undefined, 4);
    s.name(0, "asleep", { passing: true, live: rock(4, 0, 2, 0.01, 0.02) });
    stand(asleep, [430, 200], 1, 1430, 836, 0, 1.2, undefined, 4.6);
    s.name(0, "The cyclone", {
      outside: true,
      live: rock(20, 12, 3, 0.02),
      then: [
        { cue: "The cyclone", over: 0, to: [560, 215], size: 0.5 },
        { cue: "came", over: 4.5, to: [0, 0], size: 1 },
        { cue: "wind", over: 1.8, to: [560, 70], size: 1.12 },
        { cue: "carried", over: 2.2, to: [0, 0], size: 1 },
      ],
    });
    const storm = ramp("#0b1722", "#1d2f40", "#3f5768", "#7f959c", "#c9ccb6", "#f3ecc8");
    const trunk = (t: number) => ({ x: 872 + 118 * Math.sin(Math.PI * t ** 0.9) + 24 * t, y: -175 + 826 * t, r: 17 + 318 * (1 - t) ** 1.75 });
    for (let i = 0; i < 92; i++) {
      const t = i / 91;
      const { x, y, r } = trunk(t);
      const size = 11 + (1 - t) * 11;
      // The far side of each turn shows less, and needs fewer letters
      for (let a = 0; a < Math.PI * 2; a += (size * (1.04 - t * 0.34) * (a > Math.PI ? 1.7 : 1)) / (r + 8)) {
        const wide = r * (1 + s.soft() * 0.1);
        const [c, q] = [Math.cos(a), Math.sin(a)];
        const band = Math.sin(t * 52 + a) * 0.17 + Math.sin(t * 23 - a * 2) * 0.05;
        const v = [-q * wide, c * wide * 0.2 - q * wide * 0.1];
        const k = 74 / Math.hypot(v[0], v[1], 40);
        s.add({
          x: x + c * wide,
          y: y + q * (wide * 0.2 + 3) + c * wide * 0.1 + s.soft() * 3,
          z: q > 0 ? 0.2 : -0.6,
          size: size * s.range(0.8, 1.3),
          rot: Math.atan2(v[1], v[0]),
          color: storm(q > 0 ? 0.4 + c * 0.3 + band + s.soft() * 0.08 : 0.16 + c * 0.12 + s.soft() * 0.08),
          alpha: Math.min(1, 0.35 + t * 5),
          part: 0,
          flow: [v[0] * k, v[1] * k],
          // A few letters keep their place, so that its shape can still be seen when the colour has gone
          speed: s.r() < 0.26 ? 0 : 0.42,
          sway: 0.2,
        });
      }
    }
    s.name(0, "Kansas", {
      outside: true,
      then: [
        { cue: "Kansas", over: 0, to: [520, 704], turn: 0.26 - Math.PI * 4 },
        { cue: "wind", live: tremble(5) },
        { cue: "spun", over: 1.7, to: [400, 330], turn: 0.26 - Math.PI * 2 },
        { cue: "carried", over: 2.2, to: [0, 0], turn: 0, live: ride },
        { cue: "feather", live: rock(6, 30, 24, 0.12) },
        { cue: "asleep", live: drowse },
      ],
    });
    const tilted = (draw: Draw) => letterize(s, (g) => (g.translate(118, 112), g.rotate(-0.26), g.scale(0.86, 0.86), g.translate(-110, -105), draw(g)), { x: 966, y: -26, w: 236, h: 224, part: 0, z: 0.6, step: 4.2, size: 9.2, sway: 0.3, outline: "#0b1722", fine: true });
    tilted(farmhouse(false));
    s.name(0, "held", { outside: true, live: along(rock(6, 30, 24, 0.12), 1, [-24, 58]), then: [{ cue: "asleep", live: along(drowse, 1, [-24, 58]) }] });
    tilted(doorway);
    // Dust, where its foot walks
    s.rest(0);
    for (let i = 0; i < 260; i++) {
      const u = s.soft();
      s.add({ x: 896 + u * 150, y: 652 + s.soft() * 26 * (1.2 - Math.abs(u)), z: 0.3, size: s.range(12, 24), rot: s.soft(), color: ramp("#5b5a62", "#a59f92", "#d9d0b0")(s.r()), alpha: s.range(0.3, 0.8), part: 0, flow: [90 * (s.r() < 0.5 ? 1 : -1), -14], speed: 0.3, sway: 0.6 });
    }

    // Down on the prairie the dog runs off, the girl runs after him, and then both run for the house
    s.name(0, "Dorothy", {
      passing: true,
      from: [-330, 0],
      live: hop(16, 0.34, 0.06),
      then: [
        { cue: "stopped", live: breathe },
        { cue: "catch", over: 1.4, to: [90, 0], live: hop(16, 0.34, 0.06) },
        { cue: "late", over: 1.5, to: [414, -60], size: 0.3 },
        { cue: "cellar", over: 0.8, gone: 1 },
      ],
    });
    stand(dorothy("walk"), DOROTHY, 0.66, 1070, 1010, 0, 1, [52, 32, 136, 116], 4.2);
    s.name(0, "dog", { passing: true, from: [-420, 0], live: hop(30, 0.26, 0.12), then: [{ cue: "late", over: 1.3, to: [225, -130], size: 0.34 }, { cue: "cellar", over: 0.8, gone: 1 }] });
    stand(toto, TOTO, 0.8, 1290, 1020, 0, 1.05, undefined, 4);

    // 1: the road of yellow brick, and Dorothy in the silver shoes
    s.name(1, "road");
    letterize(s, (g) => {
      g.translate(-690, -590);
      bricks(g, road, (t, u) => ramp("#fff6b8", "#ffd84e", "#e0a028", "#8a5a1c")(t * 0.44 + u * 0.14 + s.soft() * 0.18), "#7a5018", 0.46, 5);
    }, { x: 690, y: 590, w: 960, h: 510, part: 1, z: -0.9, step: 5.4, size: 11.5, sway: 0.04 });
    s.rest(1);
    shade(s, 1, 1330, 1056, 104, 10, 0.7, "#3a2410");
    // The storm lets go of the house, and she comes out of its door
    s.name(1, "Dorothy", { passing: true, from: [170, -640], then: [{ cue: "landed", live: hop(10, 0.3, 0.02) }, { cue: "East", live: rock(9) }, { cue: "Follow", over: 2.4, gone: 1 }] });
    stand(farmhouse(false), FARMHOUSE, 1.3, 790, 980, 1, 0.5);
    s.name(1, "out", {
      guest: [3, 4, 5],
      live: walk,
      after: breathe,
      then: [
        { cue: "out", over: 0, to: [-430, 20], size: 0.45 },
        { cue: "bright", over: 2, to: [-100, 0], size: 1 },
        { cue: "house", live: breathe },
        { cue: "shoes", live: hop(22, 0.4, 0.05) },
        { cue: "Only", live: breathe },
        { cue: "tied", live: hop(8, 0.5, 0.03) },
        { cue: "set out", over: 2.2, to: [0, 0], live: walk },
      ],
    });
    stand(dorothy("walk"), DOROTHY, 0.9, 1205, 1058, 1, 0.9, [52, 32, 136, 116], 4.2);
    s.name(1, "Toto", {
      guest: [3, 4, 5],
      live: hop(12, 0.3, 0.08),
      after: rock(2.4, 1, 2, 0.02),
      then: [
        { cue: "Toto", over: 0, to: [-545, -60], size: 0.6 },
        { cue: "heels", over: 1.6, to: [-385, 0], size: 1 },
        { cue: "danced", live: hop(34, 0.3, 0.14) },
        { cue: "kind", live: hop(6, 0.4, 0.04) },
        { cue: "set out", over: 1.8, to: [0, 0], live: hop(14, 0.3, 0.08) },
      ],
    });
    stand(toto, TOTO, 0.9, 1380, 1078, 1, 1.05, undefined, 4);
    // All that can be seen of the Witch of the East. Her stockings crumble, and the shoes fly to Dorothy.
    s.name(1, "Wicked", { passing: true, from: [-60, 0], fades: [-1, 0], then: [{ cue: "silver", over: 1.3, to: [150, 84], live: rock(1.2, 0, 3, 0.04) }, { cue: "Only", over: 1.4, gone: 1 }] });
    letterize(s, (g) => {
      for (const y of [22, 46]) {
        limb(g, [[4, y + 4], [78, y]], 15, "#f6f0e4");
        for (let x = 14; x < 74; x += 15) limb(g, [[x, y - 3], [x + 1, y + 10]], 6, "#8a2a4a");
        shoe(g, 84, y + 6, -0.5, 0.9);
      }
    }, { x: 1030, y: 906, w: 150, h: 72, part: 1, z: 0.95, step: 3.4, size: 7.6, sway: 0.1, outline: dark, fine: true });
    const dance = [{ cue: "danced", live: hop(40, 0.36, 0.2) }, { cue: "kind", live: hop(12, 0.5, 0.06) }, { cue: "brick", over: 2, gone: 1 as const }];
    s.name(1, "people", { passing: true, from: [260, 40], live: hop(16, 0.4, 0.08), then: dance });
    stand(folk("#4f8fd8", "#24509a"), FOLK, 0.95, 1486, 1000, 1, 0.6, [20, 0, 84, 108], 4.2);
    s.name(1, "people there", { passing: true, from: [240, 60], live: hop(16, 0.4, 0.08), then: dance });
    stand(folk("#3f78c0", "#1c3f80"), FOLK, 1, 1716, 1030, 1, 0.65, [20, 0, 84, 108], 4.2);
    s.name(1, "there", { passing: true, from: [280, -40], live: hop(16, 0.4, 0.08), then: dance });
    stand(folk("#6fb0e0", "#2f62a8"), FOLK, 0.86, 1606, 930, 1, 0.55, [20, 0, 84, 108], 4.2);
    // The good witch turns on her heel three times, and is gone
    s.name(1, "kind", { passing: true, from: [220, -30], live: breathe, then: [{ cue: "gave", over: 1, to: [-10, 0] }, { cue: "Wizard", live: hop(14, 0.45, 0.06) }, { cue: "brick", over: 1.8, turn: Math.PI * 6, gone: 1 }] });
    stand(folk("#fffaf0", "#cbbfe0"), FOLK, 1.12, 1345, 1056, 1, 0.85, [20, 0, 84, 108], 4.2);

    // 2: three friends who each want one thing
    for (const [x, y, w] of [[868, 1052, 130], [1050, 1006, 74], [1170, 1008, 74]]) shade(s, 2, x, y, w, 9, 0.3, "#3a2410");
    s.name(2, "Woodman", { guest: [3, 5], from: [-220, 0], live: hop(8, 0.55, 0.035), after: breathe, then: [{ cue: "joined", live: breathe }, { cue: "hollow", live: rock(0.6, 0, 1, 0.02) }, { cue: "Lion was", live: breathe }, { cue: "come", live: hop(8, 0.5, 0.035) }] });
    stand(woodman, WOODMAN, 0.82, 924, 1004, 2, 0.4, [76, 74, 108, 90]);
    s.name(2, "Scarecrow", {
      guest: [3, 5],
      from: [-120, -430],
      live: rock(2.2, 9, 4, 0.08),
      after: rock(4, 5, 2, 0.03),
      then: [
        { cue: "stuffed", over: 0.9, to: [-40, 124], turn: -1.36, live: rock(3, 2, 1, 0.02) },
        { cue: "wished", over: 1.2, to: [0, 0], turn: 0, live: rock(2.2, 9, 4, 0.08) },
        { cue: "come", live: hop(16, 0.44, 0.1) },
      ],
    });
    stand(scarecrow, SCARECROW, 0.82, 1062, 1006, 2, 0.55, [76, 60, 100, 110]);
    // What they are made of, and what they wish for
    s.name(2, "straw", { passing: true, live: rock(3, 6, 4, 0.05), then: [{ cue: "hollow", over: 1.6, gone: 1 }] });
    for (let i = 0; i < 90; i++) s.add({ x: 1130 + s.soft() * 210, y: 930 + s.soft() * 90, z: 0.6, size: s.range(13, 22), rot: s.r() * 3, color: ramp("#c9932e", "#f6d873", "#ffeeb0")(s.r()), part: 2, flow: [s.soft() * 90, -70], speed: 0.4, sway: 0.6 });
    s.name(2, "brains", { passing: true, from: [0, 110], live: rock(2, 3, 5, 0.06, 0.05), then: [{ cue: "heart", over: 1.6, to: [0, -60], gone: 1 }] });
    letterize(s, (g) => put(g, 6, 6, 1.24, 0, brain), { x: 1080, y: 540, w: 124, h: 100, part: 2, z: 0.8, step: 3.8, size: 8.6, sway: 0.2, outline: "#fff0c0", fine: true });
    s.name(2, "hollow", { passing: true, live: rock(1.2, 0, 0, 0, 0.22), then: [{ cue: "heart", over: 0.8, gone: 1 }] });
    for (const k of [1, 2, 3]) strand(s, (u) => [1052 + Math.cos(u * 6.283) * k * 30, 830 + Math.sin(u * 6.283) * k * 30], { part: 2, c: ramp("#9fb6d8", "#ffffff"), n: 22 * k, size: [11, 16], z: 0.7, glow: 0.3 });
    s.name(2, "heart", { passing: true, live: rock(1.7, 0, 0, 0, 0.13), then: [{ cue: "biggest", over: 2.4, to: [0, -120], gone: 1 }] });
    letterize(s, (g) => put(g, 6, 6, 2.5, 0, heart), { x: 996, y: 770, w: 112, h: 108, part: 2, z: 0.72, step: 4, size: 9, sway: 0.1, outline: "#fff0c0", glow: 0.2 });
    s.name(2, "tears", { passing: true, then: [{ cue: "courage", over: 0.8, gone: 1 }] });
    for (const x of [868, 948]) strand(s, (t) => [x + Math.sin(t * 5) * 6, 900 + t * 150], { part: 2, c: ramp("#5fbfe2", "#9fdcf2", "#dff6ff"), n: 26, size: [15, 24], z: 0.95, width: () => 7, flow: 70, speed: 0.7 });
    s.name(2, "Lion", {
      guest: [3, 5],
      from: [150, -380],
      live: rock(3.4, 2, 3, 0.012, 0.014),
      after: rock(3.4, 2, 3, 0.012, 0.014),
      then: [
        { cue: "biggest", over: 0.9, to: [6, -24], size: 1.12 },
        { cue: "afraid", over: 0.7, to: [-6, 34], size: 0.82, live: tremble(6) },
        { cue: "tears", live: rock(1.6, 3, 3, 0.05) },
        { cue: "courage", over: 1, to: [6, -24], size: 1.12, live: hop(14, 0.5, 0.03) },
        { cue: "come", over: 1.2, to: [0, 0], size: 1, live: walk },
      ],
    });
    stand(lion, LION, 0.8, 728, 1054, 2, 0.75, [140, 60, 172, 170], 5);

    // 3: the Emerald City, blazing, and over it the enormous head. Its crown is half smoke.
    const smoke = (g: G) => {
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 520; i++) {
        const v = s.r() ** 1.7 * 230;
        oval(g, s.r() * 400, v, 7 * (1.1 - v / 260), 5, "#000000");
      }
    };
    const inHall = room(s, 3, "Over the throne", { color: "#0d3a30", bare: true, z: -5.4 }, throne);
    s.name(3, "enormous", { from: [0, 340], live: hang });
    letterize(s, (g) => (greatHead(g), smoke(g)), { x: CX - 200, y: -138, w: HEAD[0], h: HEAD[1], part: 3, z: -4.2, step: 6.4, size: 14, sway: 0.4, alpha: 0.9, glow: 0.1 });
    letterize(s, (g) => (g.translate(-58, -180), greatHead(g)), { x: CX - 142, y: 42, w: 284, h: 100, part: 3, z: -4.15, step: 4.4, size: 9, sway: 0.4, fine: true });
    const roll: Live = (t) => {
      const [x, y] = along(hang, 1)(t);
      return [x + Math.cos(t * 1.5) * 15, y + Math.sin(t * 1.5) * 6];
    };
    s.name(3, "enormous head", { from: [0, 340], live: along(hang, 1), then: [{ cue: "eyes", live: roll }, { cue: "found", over: 0.6, to: [-9, 8], live: along(hang, 1) }, { cue: "Wicked", over: 0.8, to: [14, 0] }] });
    letterize(s, (g) => (g.translate(-58, -180), gaze(g)), { x: CX - 142, y: 42, w: 284, h: 100, part: 3, z: -4.14, step: 4.4, size: 9, sway: 0.4, fine: true });
    const speak: Live = (t) => {
      const [x, y] = along(hang, 2)(t);
      return [x, y + (Math.sin(t * 13) + Math.sin(t * 7.7)) * 4];
    };
    s.name(3, "I am Oz", { live: speak, after: along(hang, 2), then: [{ cue: "West", live: along(hang, 2) }] });
    letterize(s, speech, { x: CX - 200, y: -138, w: HEAD[0], h: HEAD[1], part: 3, z: -4.13, step: 5, size: 11, sway: 0.4, alpha: 0.9 });
    s.name(3, "shone", { outside: true, live: rock(5, 0, 0, 0, 0.03) });
    disc(s, CX, CY - 60, 330, ramp("#fffbd0", "#f7e08a", "#8fd090", "#2f8a6c"), 3, -4.1, { size: 18, gap: 18, alpha: 0.34, glow: 0.7 });
    disc(s, CX, CY - 70, 190, ramp("#fffde0", "#fff0a0", "#f0dc80"), 3, -4, { size: 20, gap: 17, alpha: 0.5, glow: 0.6 });
    s.name(3, "Emerald", { outside: true, from: [0, 240] });
    letterize(s, city, { x: CX - 236, y: 238, w: CITY[0], h: CITY[1], part: 3, z: -3.8, step: 4.8, size: 10.4, sway: 0.04 });
    for (const [x, w, top] of TOWERS)
      for (let y = top + 16; y < 322; y += 19)
        for (const k of w > 50 ? [-17, 0, 17] : [0]) for (let i = 0; i < 2; i++) s.add({ x: CX - 236 + x + k, y: 238 + y + i * 3, z: -3.7, size: 11, rot: 1.57 + s.soft() * 0.2, color: hex(s.r() < 0.8 ? "#ffdf78" : "#ffffff"), part: 3, glow: 0.4, sway: 0.05 });
    s.name(3, "shone", { outside: true });
    for (let i = 0; i < 620; i++) {
      const a = Math.PI * (0.04 + 0.92 * (Math.floor(s.r() * 17) / 16)) + s.soft() * 0.02;
      const r = s.range(230, 660);
      s.add({ x: CX - Math.cos(a) * r, y: CY - 40 - Math.sin(a) * r, z: -4.6, size: s.range(12, 22), rot: a, color: ramp("#d8fcc8", "#f7e08a")(s.r()), alpha: 0.8 * (1.1 - r / 680), part: 3, flow: [-Math.cos(a) * 90, -Math.sin(a) * 90], speed: 0.2, glow: 0.6 });
    }
    // Three of its citizens. They run from the terrible voice.
    s.name(3, "everyone", { passing: true, from: [-200, -330], live: rock(2.4, 4, 5, 0.03), then: [{ cue: "Terrible", over: 1.8, to: [240, 20], gone: 1, live: hop(24, 0.26, 0.06) }] });
    stand(folk("#4fc08a", "#1a7552", true), FOLK, 1.2, 1490, 1010, 3, 0.8, [20, 0, 84, 108], 4.2);
    stand(folk("#8fd090", "#3f8a5e", true), FOLK, 1.05, 1640, 950, 3, 0.7, [20, 0, 84, 108], 4.2);
    stand(folk("#2fa070", "#0f5a44", true), FOLK, 1.25, 1760, 1030, 3, 0.85, [20, 0, 84, 108], 4.2);
    // Its promise, and its price
    s.name(3, "home", { passing: true, from: [-180, 60], live: rock(4, 6, 8, 0.03), then: [{ cue: "wish", over: 2, gone: 1 }] });
    stand(farmhouse(true), FARMHOUSE, 1.05, 1690, 330, 3, -1);
    s.name(3, "must", { passing: true, from: [240, 0], live: rock(3, 12, 9, 0.07), then: [{ cue: "West", over: 3, gone: 1 }] });
    stand(witch, [WITCH[0], 392], 0.72, 1664, 392, 3, -1, [104, 90, 128, 128]);

    room(s, 4, "She caught", { color: "#2a1c2c" }, scullery);
    // 4: one bucket of water, a silver shoe let fall, and the Witch of the West going like sugar in tea
    s.name(4, "Witch", {
      from: [320, 0],
      live: rock(3, 5, 3, 0.03),
      after: melting,
      fades: [0, 1],
      then: [
        { cue: "caught", over: 0.7, to: [-170, 0] },
        { cue: "made", over: 1.4, to: [-10, 0] },
        { cue: "wanted", live: hop(12, 0.4, 0.05) },
        { cue: "snatched", over: 0.6, to: [-190, 0] },
        { cue: "one Dorothy", over: 1.2, to: [0, 0], live: rock(1.6, 6, 5, 0.04) },
        { cue: "screamed", over: 0.4, size: 1.08, live: tremble(9) },
        { cue: "sank", over: 1, to: [0, 90] },
        { cue: "melted", over: 3, to: [0, 310], size: 0.9, gone: 1 },
      ],
    });
    stand(witch, WITCH, 0.84, 1598, 1046, 4, 0.8, [104, 90, 128, 128]);
    // Her one eye looks over the whole country
    s.name(4, "only", {
      passing: true,
      live: (t) => {
        const a = Math.sin(t * 1.2) * 0.1;
        return [a * 42, -a * 479, a];
      },
      then: [{ cue: "caught", over: 0.7, gone: 1 }],
    });
    strand(s, curve([1719, 774], [760, 690]), { part: 4, c: ramp("#ffd45a", "#fff6c0"), n: 520, size: [13, 24], z: -0.4, width: (t) => 5 + t * 64, flow: -70, speed: 0.4, glow: 0.6, alpha: 0.9 });
    s.name(4, "made", { passing: true, live: rock(0.9, 46, 0, 0.12), then: [{ cue: "silver", over: 0.8, gone: 1 }] });
    letterize(s, (g) => {
      for (let i = 0; i < 15; i++) oval(g, 14 + i * 9.4, 62 - Math.sin(i * 2.3) * 9, 13, 12, i % 2 ? "#ffffff" : "#bfe6f4");
      fill(g, "#ffe9b0", "M28 40 H122 L126 62 H24Z");
      fill(g, "#a86a34", "M22 22 C40 10 110 10 128 22 L126 42 H24Z");
    }, { x: 1500, y: 976, w: 156, h: 82, part: 4, z: 1.2, step: 3.8, size: 8.4, sway: 0.2, outline: dark, fine: true });
    s.rest(4);
    for (let i = 0; i < 190; i++) {
      const [a, d] = [s.r() * 6.283, Math.sqrt(s.r())];
      s.add({ x: 1738 + Math.cos(a) * d * 168, y: 1040 + Math.sin(a) * d * 21, z: Math.sin(a) > 0 ? 0.9 : 0.7, size: s.range(14, 22), rot: s.soft() * 0.2, color: ramp("#4a2a1c", "#8a5228", "#d99a4e", "#ffe0a0")(0.42 - Math.sin(a) * d * 0.2 + s.soft() * 0.3), part: 4, flow: [Math.cos(a) * 26, Math.sin(a) * 4], speed: 0.22 });
    }
    s.name(4, "melted");
    for (let i = 0; i < 70; i++) s.add({ x: 1738 + s.soft() * 140, y: s.range(900, 1030), z: 0.95, size: s.range(10, 20), rot: s.r() * 6, color: ramp("#a878b8", "#e8d0b0")(s.r()), alpha: 0.5, part: 4, flow: [s.soft() * 20, -110], speed: 0.24, sway: 0.8 });
    s.name(4, "wanted", {
      live: rock(1.4, 0, 4, 0.05, 0.06),
      after: rock(5, 1, 2, 0.03),
      then: [
        { cue: "wanted", over: 0, to: [-236, 74], turn: 0.38 },
        { cue: "silver", over: 1, size: 1.3 },
        { cue: "snatched", over: 1.3, to: [30, -150], turn: 0, size: 1 },
        { cue: "screamed", over: 0.9, to: [0, 0], live: rock(5, 1, 2, 0.03) },
      ],
    });
    letterize(s, (g) => shoe(g, 14, 58, -0.38, 1.25), { x: 1546, y: 912, w: 104, h: 74, part: 4, z: 1, step: 3.2, size: 7.4, sway: 0.2, outline: dark, fine: true });
    s.name(4, "made her", {
      then: [
        { cue: "made her", over: 0, to: [40, 220], turn: -1.25 },
        { cue: "picked", over: 1, to: [-20, 50], turn: -0.9 },
        { cue: "threw", over: 0.35, to: [0, 0], turn: 0, live: rock(3, 3, 4, 0.04) },
      ],
    });
    letterize(s, (g) => {
      g.translate(46, 46);
      g.rotate(1.25);
      fill(g, across(g, -28, 28, "#e0a85c", "#a86a34", "#5a3214"), "M-28 -26 H28 L20 32 H-20Z");
      for (const y of [-12, 18]) trace(g, "#4a6675", 5, `M-26 ${y} H26`);
      oval(g, 0, -26, 28, 10, "#bff0fb");
    }, { x: 1402, y: 762, w: 92, h: 92, part: 4, z: 1, step: 3.6, size: 8, sway: 0.2, outline: dark, fine: true });
    s.name(4, "threw", { from: [-110, 40] });
    const splash = ramp("#3f8fb8", "#8fd8f0", "#f4ffff");
    for (const [lift, n] of [[0, 150], [40, 100], [-36, 90]])
      strand(s, curve([1476, 798], [1560, 700 - lift], [1650, 760 - lift], [1722, 912 - lift * 0.4]), { part: 4, c: splash, n, size: [11, 19], z: 1.1, width: (t) => 10 + t * 24, flow: 70, speed: 0.55, glow: 0.15 });

    // 5: a small old man with threads in his hands, and a girl on her way home
    const screen: Draw = (g) => {
      for (const [x, y, c] of [[4, 22, "#1f7a5a"], [50, 6, "#3fa87c"], [96, 20, "#17604a"]] as const) {
        fill(g, c, `M${x} ${y} L${x + 46} ${y + 12 - (x % 3) * 8} V${y + 176} L${x} ${y + 184}Z`);
        trace(g, "#e8c45a", 4, `M${x + 3} ${y + 4} L${x + 43} ${y + 14 - (x % 3) * 8} V${y + 172} L${x + 3} ${y + 180}Z`);
        oval(g, x + 23, y + 92, 11, 24, "#e8c45a");
        oval(g, x + 23, y + 92, 6, 17, c);
      }
    };
    room(s, 5, 0, { until: "flew", color: "#0d3a30" }, inHall);
    s.name(5, "screen");
    letterize(s, screen, { x: 1756, y: 452, w: 148, h: 212, part: 5, z: 0.1, step: 4.8, size: 10.4, sway: 0.04, outline: dark });
    // The half of it that hides him falls over
    s.name(5, "Behind", { passing: true, then: [{ cue: "man", over: 1, to: [-110, 96], turn: -1.5 }, { cue: "pulling", over: 1.2, gone: 1 }] });
    letterize(s, (g) => (g.scale(1.14, 1.14), screen(g)), { x: 1630, y: 430, w: 170, h: 242, part: 5, z: 0.5, step: 4.8, size: 10.4, sway: 0.04, outline: dark });
    s.name(5, "small", { live: breathe, after: breathe, then: [{ cue: "pulling", live: rock(1.5, 0, 5, 0.03) }, { cue: "paper", live: hop(18, 0.3, 0.05) }, { cue: "kind", live: breathe }, { cue: "needed", live: rock(1.6, 3, 2, 0.09) }] });
    stand(wizard, WIZARD, 0.84, 1650, 668, 5, 0.3, [36, 14, 112, 100]);
    s.name(5, "threads", { live: rock(1.5, 0, 9), after: rock(4, 0, 3) });
    for (const [x, y, u, v] of [[1674, 498, 1546, 306], [1786, 494, 1618, 150]]) strand(s, curve([x, y], [(x + u) / 2 + 20, (y + v) / 2 + 40], [u, v]), { part: 5, c: ramp("#f7e6b0", "#fffbe0"), n: 50, size: [7, 10], z: 0.2 });
    s.name(5, "the great Oz", { passing: true, from: [0, -240], live: rock(1.5, 6, 9, 0.05), then: [{ cue: "paper", over: 1.4, to: [-60, 330], turn: 1.2, size: 0.8, live: rock(4, 2, 1, 0.02) }, { cue: "friends", over: 1.6, gone: 1 }] });
    letterize(s, (g) => (g.scale(0.5, 0.5), greatHead(g)), { x: 1500, y: 130, w: 200, h: 250, part: 5, z: 0.25, step: 4.4, size: 9.6, sway: 0.2, outline: "#f7e6b0", color: ([r, q, b]) => [0.3 + r * 0.7, 0.28 + q * 0.7, 0.2 + b * 0.7] });
    s.name(5, "flew", { live: rock(5, 14, 12, 0.05), then: [{ cue: "flew", over: 0, to: [150, 340], size: 0.8 }, { cue: "home", over: 1.6, to: [0, 0], size: 1 }, { cue: "Toto to", over: 1.8, to: [-170, 70], size: 0.9 }] });
    stand(dorothy("fly"), FLYING, 0.76, 1000, 552, 5, 1, [30, 4, 150, 120], 4.2);
    // Three knocks of the heels ring out, and the sparks come after her like the tail of a comet
    s.name(5, "knocked", { live: rock(1.54, 0, 0, 0, 0.35), after: rock(3, 0, 0, 0, 0.12), then: [{ cue: "knocked", over: 0, to: [58, 532], size: 1.6 }, { cue: "home", over: 1.6, to: [0, 0], size: 1 }] });
    for (const k of [1, 2, 3]) strand(s, (u) => [1232 + Math.cos(u * 6.283) * k * 21, 508 + Math.sin(u * 6.283) * k * 17], { part: 5, c: ramp("#9fb6d8", "#ffffff"), n: 14 * k, size: [8, 12], z: 0.9, alpha: 1.1 - k * 0.26, glow: 0.3 });
    s.name(5, "home", { from: [60, 200] });
    strand(s, curve([1244, 516], [1340, 610], [1320, 690], [1230, 760]), { part: 5, c: ramp("#8fa6cc", "#dfe9f5", "#ffffff"), n: 190, size: [5, 12], z: 0.95, width: (u) => 6 + u * 64, flow: 46, speed: 0.4, glow: 0.4 });
    s.name(5, "home", { from: [0, 90], live: rock(4, 0, 0, 0, 0.02), then: [{ cue: "Aunt", over: 0.8, size: 1.25 }] });
    stand(farmhouse(true), FARMHOUSE, 0.58, 742, 692, 5, 0.35);
    // What the three friends had all along: a light behind the brow, a heart, and courage in the breast
    s.name(5, "loving", { from: [650, -290], live: rock(1.7, 0, 0, 0, 0.16) });
    letterize(s, heart, { x: 1026, y: 788, w: 40, h: 38, part: 5, z: 0.6, step: 3.4, size: 8, sway: 0.1, outline: "#fff0c0", glow: 0.2 });
    for (const [cue, x, y] of [["wise", 1148, 676], ["brave", 902, 968]] as const) {
      s.name(5, cue, { from: [1700 - x, 520 - y], live: rock(2.6, 0, 0, 0, 0.2) });
      for (let i = 0; i < 46; i++) {
        const [a, d] = [s.r() * 6.283, s.r()];
        s.add({ x: x + Math.cos(a) * d * 24, y: y + Math.sin(a) * d * 24, z: 0.95, size: 13 - d * 7, rot: a, color: ramp("#ffeb9a", "#ffb92e")(d), part: 5, glow: 0.45, flow: [Math.cos(a) * 16, Math.sin(a) * 16], speed: 0.3 });
      }
    }
    return s;
  },
  emblem(s, part) {
    disc(s, 960, 440, 300, ramp("#ffe9a6", "#d9a93f", "#5b6db1"), part, -1.2, { size: 15, gap: 26, alpha: 0.4, glow: 0.4 });
    letterize(s, sign, { x: 610, y: 122, w: 700, h: 720, part, z: -0.4, step: 5.8, size: 13, sway: 0.12 });
    dust(s, part, 170, 390);
  },
};
