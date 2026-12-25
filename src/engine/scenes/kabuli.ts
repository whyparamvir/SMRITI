import { hex, letterize, ramp, SCENERY, Sheet, type Deed, type Draw, type Live } from "../paint";
import { prison } from "./rooms/plain";
import { room } from "./rooms/tools";
import { breathe, curve, disc, down, dust, fill, hop, limb, oval, put, rock, shade, skyLetters, strand, tremble, type P, type Scene } from "./tools";

/** 270 x 340. A window with green shutters, open on a dark room. */
const MINI: P = [270, 340];
const shutters: Draw = (g) => {
  g.fillStyle = down(g, 0, 340, "#3b1a22", "#7a3322", "#c8742f");
  g.fill(new Path2D("M62 330 V120 C62 60 96 30 135 30 C174 30 208 60 208 120 V330Z"));
  for (const [x, d] of [[60, -1], [210, 1]] as const) {
    g.fillStyle = down(g, 70, 320, "#5fae86", "#2f7f6b", "#1d5650");
    g.beginPath();
    g.moveTo(x, 84);
    g.lineTo(x + d * 52, 62);
    g.lineTo(x + d * 52, 334);
    g.lineTo(x, 322);
    g.fill();
    for (let y = 100; y < 316; y += 17) limb(g, [[x + d * 7, y], [x + d * 45, y - 8]], 4, "#123f3d");
  }
  limb(g, [[56, 334], [214, 334]], 14, "#e9c98d");
};
/** The child who calls from it. */
const mini: Draw = (g) => {
  // Frock, neck, and an arm thrown out in greeting
  g.fillStyle = down(g, 200, 330, "#f4718f", "#d23a66");
  g.fill(new Path2D("M88 330 C88 246 108 214 137 212 C168 214 188 248 190 330Z"));
  limb(g, [[106, 236], [70, 226], [44, 176]], 20, "#a9653c");
  oval(g, 41, 166, 13, 15, "#b87347", -0.4);
  for (let i = 0; i < 4; i++) limb(g, [[36 + i * 5, 158], [28 + i * 7, 138 - (i % 3) * 3]], 6, "#b87347");
  oval(g, 137, 150, 50, 54, "#1d1210");
  oval(g, 137, 160, 39, 43, "#b87347");
  g.fillStyle = "#1d1210";
  g.fill(new Path2D("M96 156 C98 112 124 104 137 118 C152 104 176 112 178 156 C168 134 152 128 137 132 C122 128 106 134 96 156Z"));
  for (const x of [120, 154]) {
    oval(g, x, 160, 8.5, 9.5, "#fff6e6");
    oval(g, x - 1.5, 161, 6, 7.6, "#1a0d0c");
    oval(g, x - 3, 157.6, 2.2, 2.4, "#ffffff");
    limb(g, [[x - 8, 146], [x, 141], [x + 8, 146]], 3, "#1d1210");
  }
  for (const x of [109, 165]) oval(g, x, 177, 7, 5, "#cf6a50");
  g.fillStyle = "#6d1a22";
  g.fill(new Path2D("M119 179 C128 184 146 184 155 179 C152 200 122 200 119 179Z"));
  g.fillStyle = "#fff6e6";
  g.fill(new Path2D("M121 180 C130 184 144 184 153 180 C151 188 123 188 121 180Z"));
  for (const d of [-1, 1]) {
    g.fillStyle = "#e0263c";
    g.beginPath();
    g.moveTo(137, 104);
    g.lineTo(137 + d * 36, 84);
    g.lineTo(137 + d * 32, 122);
    g.fill();
  }
  oval(g, 137, 104, 8, 8, "#ff6b6b");
};

/** 330 x 580, facing left. A tall man from Kabul, his sack on his shoulder and his hand held out. */
export const RAHMAT: P = [330, 580];
export const rahmat: Draw = (g) => {
  // The sack: a gathered neck over his shoulder, and all the weight below it
  g.fillStyle = "#8a5a2c";
  g.fill(new Path2D("M206 104 C214 92 244 90 256 102 L240 134 H216Z"));
  g.fillStyle = down(g, 130, 330, "#d9ab66", "#a9713a", "#5f391d");
  g.fill(new Path2D("M214 128 C204 160 170 168 170 226 C170 296 212 332 262 324 C312 314 328 256 308 204 C296 172 250 158 242 128Z"));
  for (const [a, b, c] of [[222, 206, 196], [230, 236, 230], [237, 268, 272]]) limb(g, [[a, 142], [b, 196], [c, 286]], 3.4, "#6d421f");
  // Trousers and boots
  limb(g, [[140, 470], [136, 552]], 40, "#d8c7a4");
  limb(g, [[196, 470], [202, 552]], 40, "#bfae8c");
  g.fillStyle = "#3a1f17";
  g.fill(new Path2D("M92 576 C92 552 122 548 158 550 V578Z"));
  g.fill(new Path2D("M160 578 C160 554 188 548 224 550 V578Z"));
  // A long loose shirt, a waistcoat over it
  g.fillStyle = down(g, 150, 500, "#f1e4c6", "#cdb98d", "#97805a");
  g.fill(new Path2D("M112 170 C92 260 84 380 78 494 C130 512 206 512 254 494 C252 380 240 250 216 170Z"));
  for (const [a, b, c] of [[116, 106, 104], [150, 148, 150], [186, 196, 204], [218, 230, 236]]) limb(g, [[a, 320], [b, 410], [c, 498]], 4, "#7d6846");
  g.fillStyle = down(g, 160, 360, "#2f6f86", "#1c4763", "#142c47");
  g.fill(new Path2D("M112 168 C98 230 92 290 90 344 L146 352 C148 290 152 230 156 180Z"));
  g.fill(new Path2D("M216 168 C234 230 240 290 244 340 L184 352 C182 290 176 230 172 180Z"));
  for (let i = 0; i < 6; i++) {
    oval(g, 142 - i * 0.8, 206 + i * 24, 3.6, 3.6, "#f3c64e");
    oval(g, 184 + i * 0.6, 206 + i * 24, 3.6, 3.6, "#f3c64e");
  }
  // The arm that gives
  limb(g, [[122, 194], [80, 232], [52, 262]], 38, "#e6d6b2");
  limb(g, [[52, 262], [26, 272]], 22, "#b77a4c");
  oval(g, 18, 274, 17, 12, "#c58857", -0.2);
  limb(g, [[210, 196], [232, 170], [226, 140]], 34, "#d6c49c");
  oval(g, 222, 132, 14, 15, "#c58857");
  // Head
  oval(g, 160, 122, 41, 50, "#c58857");
  g.fillStyle = down(g, 120, 214, "#4a2f22", "#1d1210");
  g.fill(new Path2D("M118 122 C112 170 128 214 158 214 C190 214 206 170 202 118 C192 140 180 146 160 146 C140 146 128 142 118 122Z"));
  limb(g, [[130, 142], [146, 134], [164, 142]], 9, "#2a1914");
  limb(g, [[134, 148], [147, 158], [160, 148]], 5, "#b4564a");
  g.fillStyle = "#b77646";
  g.fill(new Path2D("M136 104 L120 132 L142 134Z"));
  for (const x of [133, 163]) {
    oval(g, x, 112, 7.5, 6, "#fff3df");
    oval(g, x - 1.6, 112, 4.4, 5.4, "#1a0d0c");
    limb(g, [[x - 11, 101], [x, 94], [x + 10, 100]], 4, "#2a1914");
  }
  // Turban: a gold cap, the cloth crossed over it in folds, and its end falling behind
  limb(g, [[204, 78], [236, 118], [222, 190]], 24, "#8f2d2c");
  limb(g, [[206, 80], [232, 118], [220, 182]], 11, "#c9503f");
  oval(g, 162, 38, 29, 24, down(g, 12, 60, "#c9843a", "#7a4520"));
  g.fillStyle = "#a83a34";
  g.fill(new Path2D("M112 106 C88 88 92 50 126 42 C146 58 176 58 194 40 C230 48 238 88 210 108 C186 92 136 90 112 106Z"));
  limb(g, [[108, 74], [140, 92], [208, 46]], 15, "#cf5a43");
  limb(g, [[104, 60], [124, 74], [172, 60]], 10, "#ee8e5c");
  limb(g, [[218, 78], [180, 84], [112, 98]], 15, "#e67d52");
  limb(g, [[222, 92], [190, 92], [150, 97]], 9, "#f3a368");
  limb(g, [[106, 84], [150, 94], [214, 60]], 3.4, "#7a2426");
  limb(g, [[116, 106], [160, 86], [212, 102]], 3.4, "#7a2426");
};

/** 210 x 470, facing right. A man of the town, in clothes of his own. */
const MAN: P = [210, 470];
const man =
  (o: { coat: [string, string]; legs: [string, string]; turban?: string; belt?: string; shawl?: string; glasses?: boolean }): Draw =>
  (g) => {
    const skin = "#b87a4c";
    limb(g, [[84, 330], [80, 442]], 40, o.legs[1]);
    limb(g, [[122, 330], [126, 442]], 40, o.legs[0]);
    fill(g, "#2a1712", "M58 466 C58 444 84 442 104 446 V466Z", "M106 466 C106 444 132 442 156 450 V466Z");
    limb(g, [[128, 152], [160, 196], [184, 178]], 24, o.coat[1]);
    oval(g, 192, 172, 11, 10, skin);
    fill(g, down(g, 120, 370, ...o.coat), "M72 128 C54 190 48 280 46 350 C78 366 130 366 160 350 C156 280 150 190 130 128Z");
    for (const x of [78, 104, 130]) limb(g, [[x, 250], [x - 3, 300], [x - 2, 350]], 4, o.coat[1]);
    for (let i = 0; i < 4; i++) oval(g, 112, 158 + i * 22, 3.4, 3.4, "#f3c64e");
    if (o.belt) limb(g, [[56, 244], [104, 254], [150, 244]], 15, o.belt);
    if (o.shawl) limb(g, [[82, 126], [70, 200], [96, 290]], 26, o.shawl);
    limb(g, [[78, 150], [62, 208], [92, 246]], 25, o.coat[0]);
    oval(g, 100, 250, 11, 10, skin);
    // Head
    oval(g, 104, 82, 33, 40, skin);
    if (o.turban) {
      fill(g, o.turban, "M62 74 C54 28 88 14 110 16 C144 16 154 48 144 72 C122 58 88 58 62 74Z");
      limb(g, [[66, 62], [104, 34], [142, 58]], 8, "#ee8e5c");
    } else fill(g, "#1d1210", "M68 86 C58 40 84 30 110 34 C140 34 146 62 138 78 C128 60 104 56 88 62 C80 68 76 78 76 92Z");
    for (const x of [100, 126]) {
      oval(g, x, 82, 7, 6.4, "#fff3df");
      oval(g, x + 2, 82, 4.2, 5.2, "#1a0d0c");
      limb(g, [[x - 9, 71], [x, 66], [x + 9, 71]], 4, "#1d1210");
      if (!o.glasses) continue;
      g.lineWidth = 3.4;
      g.strokeStyle = "#e8c987";
      g.stroke(new Path2D(`M${x - 11} 82 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0`));
    }
    limb(g, [[113, 84], [120, 96], [111, 98]], 4, "#8f5632");
    limb(g, [[98, 107], [113, 101], [129, 107]], 6, o.glasses ? "#8d8078" : "#1d1210");
    limb(g, [[106, 114], [114, 118], [122, 114]], 3.6, "#8a3b34");
  };

/** 300 x 230, facing left. What he says is in his bag. */
const ELEPHANT: P = [300, 230];
const elephant: Draw = (g) => {
  const [light, mid, dark] = ["#b9c4d8", "#7d8bab", "#4a5678"];
  for (const x of [112, 214]) limb(g, [[x, 150], [x - 2, 206]], 36, dark);
  limb(g, [[262, 104], [288, 134], [278, 172]], 8, dark);
  oval(g, 184, 112, 88, 66, down(g, 46, 180, light, mid));
  for (const x of [142, 240]) {
    limb(g, [[x, 150], [x - 2, 208]], 38, mid);
    for (const u of [-13, 0, 13]) oval(g, x - 2 + u, 222, 5, 5, "#fff1dc");
  }
  fill(g, "#c7283f", "M142 52 C166 42 214 42 236 58 L246 132 C214 146 166 146 138 130Z");
  limb(g, [[138, 130], [190, 150], [246, 132]], 8, "#ffd45a");
  for (let i = 0; i < 5; i++) oval(g, 156 + i * 18, 96 + (i % 2) * 14, 5, 5, "#ffd45a");
  limb(g, [[62, 108], [22, 140], [66, 196], [22, 196]], 22, mid);
  oval(g, 92, 88, 50, 50, down(g, 38, 140, light, mid));
  oval(g, 128, 88, 33, 44, dark, 0.15);
  oval(g, 129, 90, 22, 32, "#e39aa0", 0.15);
  limb(g, [[62, 124], [48, 142], [30, 132]], 9, "#fff6e6");
  oval(g, 74, 78, 8, 9, "#fffaf0");
  oval(g, 72, 79, 5, 6.6, "#1a0d0c");
  limb(g, [[64, 66], [74, 60], [84, 64]], 4, dark);
};

/** 190 x 150. A drum on its strap, and its two sticks. */
const DRUM: P = [190, 150];
const drum: Draw = (g) => {
  fill(g, down(g, 34, 140, "#e2574c", "#8f2434"), "M34 46 C70 26 120 26 156 46 C168 74 168 104 156 130 C120 148 70 148 34 130 C22 104 22 74 34 46Z");
  for (let i = 0; i < 6; i++) limb(g, [[36, 50 + i * 15], [154, 50 + ((i + 1) % 6) * 15]], 3.4, "#ffd98a");
  for (const x of [32, 158]) {
    oval(g, x, 88, 15, 43, "#f3e2bd");
    oval(g, x, 88, 7, 20, "#3a1f17");
  }
  for (const [x, d] of [[18, 1], [172, -1]]) limb(g, [[x, 60], [x + d * 34, 6]], 6, "#e9c98d");
};

/** Folded paper with the print of a small hand, 60 x 70. */
const keepsake: Draw = (g) => {
  g.fillStyle = "#ecdcb8";
  g.fillRect(4, 4, 52, 62);
  limb(g, [[30, 4], [30, 66]], 2, "#b99c68");
  put(g, 9, 9, 0.17, 0, hand());
};
/** A small purse, open, with the money for the lights and the band. */
const purse: Draw = (g) => {
  for (const [x, y] of [[24, 18], [40, 12], [54, 20]]) {
    oval(g, x, y, 12, 12, "#c9861f");
    oval(g, x, y, 9, 9, "#ffe08a");
  }
  fill(g, down(g, 20, 74, "#c04a5c", "#6d1a34"), "M12 26 C30 34 50 34 66 26 C82 58 64 76 40 76 C14 76 -2 58 12 26Z");
  limb(g, [[14, 30], [40, 38], [64, 30]], 5, "#ffd45a");
};

/** 620 x 360. The mountains behind Kabul, with snow on them. */
const mountains: Draw = (g) => {
  fill(g, down(g, 40, 360, "#c08f98", "#8d5f74", "#6d3f4a"), "M0 360 L64 244 L108 270 L196 126 L258 210 L318 148 L404 26 L486 170 L540 118 L620 250 V360Z");
  fill(g, "#f7dccb", "M196 126 L160 186 L184 176 L200 198 L216 174 L234 180Z", "M404 26 L346 106 L374 92 L396 124 L420 90 L450 108Z", "M540 118 L512 144 L534 142 L548 160 L568 158Z");
};
/** The house at the end of the road, on the same 204 x 134 as the child in front of it. */
const cottage: Draw = (g) => {
  g.fillStyle = "#c99a62";
  g.fillRect(8, 58, 92, 72);
  g.fillStyle = "#dcb47c";
  g.fillRect(8, 58, 50, 72);
  g.fillStyle = "#7a4a30";
  g.fillRect(2, 47, 104, 14);
  g.fillStyle = "#ffd873";
  g.fillRect(40, 82, 28, 48);
};
/** The daughter: a teal scarf, a red frock, one arm up with the lamp. */
const daughter: Draw = (g) => {
  fill(g, "#d0405a", "M112 130 L132 62 H154 L174 130Z");
  fill(g, "#2f9a8c", "M143 8 C118 8 116 36 119 62 L130 76 H156 L167 62 C170 36 168 8 143 8Z");
  oval(g, 142, 40, 16, 19, "#c98a58");
  g.fillStyle = "#1a0d0c";
  for (const x of [135, 148]) g.fillRect(x - 2, 35, 4.4, 7);
  limb(g, [[154, 80], [178, 72], [186, 50]], 9, "#c98a58");
};

/** 224 x 502. The cell, before its bars come down. */
const cell: Draw = (g) => {
  fill(g, down(g, 0, 500, "#6a5a62", "#3b2f3a"), "M4 498 V112 C4 44 52 4 112 4 C172 4 220 44 220 112 V498Z");
  fill(g, down(g, 20, 480, "#b7c6d8", "#7489a8", "#3c4a68"), "M24 478 V114 C24 58 62 24 112 24 C162 24 200 58 200 114 V478Z");
};

/** 180 x 330. A bride who does not lift her eyes. */
export const BRIDE: P = [180, 330];
export const bride: Draw = (g) => {
  const red = down(g, 20, 330, "#ff6250", "#d61f3a", "#86102f");
  g.fillStyle = red;
  g.fill(new Path2D("M90 10 C52 10 40 46 44 86 C46 112 38 126 32 146 C26 174 36 194 40 208 C26 246 14 286 8 322 C60 334 120 334 172 322 C166 286 154 246 140 208 C144 194 154 174 148 146 C142 126 134 112 136 86 C140 46 128 10 90 10Z"));
  oval(g, 90, 78, 35, 42, "#1d1210");
  oval(g, 90, 84, 31, 36, "#c98a58");
  g.fillStyle = "#1d1210";
  g.fill(new Path2D("M58 80 C58 48 78 42 90 52 C102 42 122 48 122 80 C116 64 104 58 90 60 C76 58 64 64 58 80Z"));
  limb(g, [[90, 38], [90, 58]], 4, "#ffd45a");
  oval(g, 90, 66, 4.6, 4.6, "#e0162c");
  // Lowered eyes: the lid, its lashes, and a brow
  for (const d of [-1, 1]) {
    limb(g, [[90 + d * 21, 85], [90 + d * 14, 92], [90 + d * 6, 87]], 4, "#1a0d0c");
    limb(g, [[90 + d * 22, 74], [90 + d * 14, 70], [90 + d * 6, 74]], 2.6, "#3a2018");
  }
  limb(g, [[83, 105], [90, 109], [97, 105]], 5, "#a11f2c");
  // The end of the sari, across her
  g.fillStyle = "#a3152f";
  g.fill(new Path2D("M46 130 C76 146 118 176 142 206 L130 226 C100 196 66 172 34 160Z"));
  limb(g, [[46, 130], [96, 156], [142, 206]], 4, "#ffd45a");
  for (const [r, w] of [[24, 5], [34, 5]]) {
    g.beginPath();
    g.arc(90, 112, r, 0.35, Math.PI - 0.35);
    g.lineWidth = w;
    g.strokeStyle = "#ffd45a";
    g.stroke();
  }
  limb(g, [[48, 182], [68, 212], [94, 212]], 16, "#c98a58");
  limb(g, [[132, 182], [112, 212], [88, 214]], 16, "#c98a58");
  for (const x of [60, 67, 113, 120]) limb(g, [[x, 198], [x + 3, 212]], 4, "#ffd45a");
  g.strokeStyle = "#ffd45a";
  g.lineWidth = 7;
  g.stroke(new Path2D("M52 88 C48 40 66 22 90 22 C114 22 132 40 128 88"));
  limb(g, [[12, 316], [90, 330], [168, 316]], 12, "#ffd45a");
  limb(g, [[18, 296], [90, 309], [162, 296]], 4, "#ffd45a");
  for (let i = 0; i < 18; i++) oval(g, 44 + ((i * 37) % 92), 240 + ((i * 53) % 48), 3.4, 3.4, "#ffcf5c");
};

/** 260 x 300. The print of a very small hand, pressed in lampblack. */
export const HAND: P = [260, 300];
export const hand =
  (ink = "#1b1718", thin = "#4d4240", scale = 1): Draw =>
  (g) => {
    g.scale(scale, scale);
    const q = g.createRadialGradient(132, 214, 14, 132, 206, 100);
    q.addColorStop(0, thin);
    q.addColorStop(0.45, ink);
    q.addColorStop(1, ink);
    g.fillStyle = q;
    g.fill(new Path2D("M82 172 C84 146 104 138 130 138 C160 138 180 148 184 174 C188 206 184 240 172 264 C160 288 108 290 96 264 C88 246 80 206 82 172Z"));
    // Each finger prints in three pads, with narrow creases between them.
    for (const [x, y, a, n, w] of [[96, 146, -0.24, 100, 29], [122, 138, -0.06, 116, 30], [149, 139, 0.1, 106, 29], [174, 152, 0.3, 82, 25], [90, 238, -0.92, 98, 32]]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      for (let i = 0; i < 3; i++) oval(g, 0, -n * (0.12 + i * 0.32), w / 2 - (i === 1 ? 1.6 : 0), n * (i === 2 ? 0.2 : 0.175), i === 1 ? thin : ink);
      g.restore();
    }
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineWidth = 4.5;
    g.stroke(new Path2D("M84 196 C112 186 132 200 142 238"));
    g.stroke(new Path2D("M92 178 C124 170 156 172 182 184"));
    g.globalCompositeOperation = "source-over";
  };

/** How he walks, with all that he carries. */
const walks = hop(9, 0.42, 0.03);
/** A heart that beats. */
const beats: Live = (t) => [0, 0, 0, 1 + 0.16 * Math.max(0, Math.sin(t * 5.6)) ** 4];

/** A lane in Calcutta, the road to Kabul, and between them eight years of iron. */
export const kabuliScene: Scene = {
  paint() {
    const s = new Sheet(29);
    /** Rahmat as he is in one chapter only: on his way through the lane, quarrelling, waiting, going home. */
    const rahmatIn = (part: number, x: number, z: number) => letterize(s, rahmat, { x, y: 352, w: RAHMAT[0], h: RAHMAT[1], part, z, step: 5, size: 11.2, sway: 0.1, outline: "#24100f", fine: true });
    /** Mini at her window. */
    const miniIn = (part: number, alpha = 1) => letterize(s, mini, { x: 748, y: 266, w: MINI[0], h: MINI[1], part, z: 0.12, step: 4.3, size: 9.6, sway: 0.12, flip: true, fine: true, alpha });
    /** A smaller figure or thing with its corner at x, y, made k times as large. */
    const cast = (draw: Draw, [w, h]: P, x: number, y: number, k: number, part: number, z: number, flip = false) =>
      letterize(s, (g) => (g.scale(k, k), draw(g)), { x, y, w: w * k, h: h * k, part, z, step: 4.4, size: 9.8, sway: 0.08, outline: "#24100f", fine: true, flip });
    /** A drum in the lane, and the tune that rises from it. */
    const music = (part: number, x: number) => {
      cast(drum, DRUM, x, 872, 0.96, part, 0.9);
      strand(s, curve([x + 82, 880], [x + 282, 700], [x - 98, 560], [x + 222, 360]), { part, c: ramp("#d9a93f", "#ffe9a6", "#fff8e0"), n: 150, size: [12, 21], z: 0.9, width: (t) => 8 + t * 30, flow: 60, speed: 0.4, glow: 0.3 });
    };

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
    // 0: Mini at her window, upstairs in a house of old plaster
    s.name(0, 0);
    shade(s, 0, 900, 892, 222, 18, -1.15);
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
    letterize(s, shutters, { x: 748, y: 266, w: MINI[0], h: MINI[1], part: 0, z: 0.1, step: 4.3, size: 9.6, sway: 0.12, flip: true, outline: "#2a1014", fine: true });
    s.name(0, "Mini", {
      from: [0, 90],
      live: hop(10, 0.34, 0.05),
      after: breathe,
      fades: [0, 1],
      then: [
        { cue: "she left", over: 0.6, to: [-60, 60], gone: 1 },
        { cue: "ran to", over: 0.7, to: [0, 0], gone: 0 },
        { cue: "shouted", over: 0.5, size: 1.08, live: hop(18, 0.3, 0.07) },
        { cue: "At once", over: 0.9, to: [0, 110], size: 1, gone: 1 },
      ],
    });
    miniIn(0);
    s.name(0, "keep quiet", {
      live: rock(3, 6, 8, 0.03),
      then: [
        { cue: "she left", over: 0.6, gone: 1 },
        { cue: "shouted", over: 0.5, size: 1.4, gone: 0 },
        { cue: "At once", over: 0.6, gone: 1 },
      ],
    });
    strand(s, curve([912, 446], [980, 372], [1060, 356], [1150, 400]), { part: 0, c: ramp("#f0c27c", "#ffeecb"), n: 40, size: [15, 23], z: 0.8, width: () => 7, flow: 60, speed: 0.34 });
    // The sun of one morning, and the first time that she sees him
    s.name(0, "morning", { passing: true, from: [0, 420], live: rock(9, 0, 3, 0, 0.02), then: [{ cue: "sure", over: 3, to: [120, 160], gone: 1 }] });
    disc(s, 1290, 300, 92, ramp("#fff8dc", "#ffdc86", "#f0a04a"), 0, -4.5, { size: 18, gap: 11, glow: 0.4 });
    s.name(0, "man from", {
      passing: true,
      from: [560, 0],
      live: walks,
      then: [
        { cue: "turban", over: 1, live: breathe },
        { cue: "looked", over: 0.8, turn: 0.07 },
        { cue: "smiled", over: 0.6, to: [-20, 0], live: hop(7, 0.5, 0.02) },
        { cue: "She was quite", over: 1, turn: 0, live: breathe },
        { cue: "children", over: 5, to: [260, 0], gone: 1 },
      ],
    });
    rahmatIn(0, 1160, 0.7);
    s.name(0, "full", { passing: true, from: [-40, 60], live: hop(16, 0.44, 0.06), then: [{ cue: "children", over: 4, to: [-30, 60], gone: 1 }] });
    for (const [x, y] of [[1382, 398], [1420, 462], [1432, 544]]) cast(mini, MINI, x, y, 0.42, 0, 0.62);

    // 1: Rahmat, and a stream of raisins and almonds from his hand to hers
    s.name(1, "the man", {
      from: [520, 0],
      live: walks,
      after: breathe,
      then: [
        { cue: "brought", live: breathe },
        { cue: "never take", over: 0.8, to: [22, 0], turn: 0.05, live: rock(0.8, 3, 0, 0.03) },
        { cue: "Soon", over: 1, to: [0, 0], turn: 0, live: breathe },
        { cue: "that bag", over: 0.8, turn: -0.06 },
        { cue: "laughed", over: 0.5, turn: 0, live: hop(14, 0.3, 0.05) },
        { cue: "listened", over: 1.6, to: [-24, 0], turn: -0.04, live: rock(7, 1, 1, 0.01) },
        { cue: "in the world", over: 5, to: [220, 0], gone: 1 },
      ],
    });
    shade(s, 1, 1266, 930, 150, 15, 0.6);
    letterize(s, rahmat, { x: 1112, y: 352, w: RAHMAT[0], h: RAHMAT[1], part: 1, z: 0.7, step: 4.5, size: 10.2, sway: 0.1, outline: "#24100f", fine: true });
    const gift = curve([1122, 616], [1060, 640], [972, 580], [976, 456]);
    const given: Deed[] = [{ cue: "in the world", over: 4, gone: 1 }];
    s.name(1, "raisins", { then: given });
    strand(s, gift, { part: 1, c: () => hex("#4a1836"), n: 37, size: [14, 21], z: 0.9, width: () => 11, flow: 44, speed: 0.3 });
    s.name(1, "almonds", { then: given });
    strand(s, gift, { part: 1, c: (t) => hex(t < 0.6 ? "#fbe0ae" : "#c98a4a"), n: 37, size: [14, 21], z: 0.9, width: () => 11, flow: 44, speed: 0.3 });
    s.name(1, "small hands", {
      passing: true,
      from: [0, 100],
      live: breathe,
      fades: [0, 1],
      then: [
        { cue: "friends", live: hop(8, 0.4, 0.04) },
        { cue: "Mini would", over: 0.6, to: [22, 0], turn: 0.07 },
        { cue: "laughed", over: 0.5, to: [0, 0], turn: 0, live: hop(18, 0.28, 0.07) },
        { cue: "listened", live: rock(1.4, 3, 3, 0.05) },
        { cue: "in the world", over: 4, to: [0, 90], gone: 1 },
      ],
    });
    miniIn(1);
    s.name(1, "money", { passing: true, from: [-40, -60], live: rock(1.6, 3, 5, 0.05), then: [{ cue: "Soon", over: 1.4, to: [-70, -110], gone: 1 }] });
    cast(purse, [80, 80], 1070, 520, 1, 1, 1);
    s.name(1, "elephant", {
      passing: true,
      live: rock(1.8, 5, 4, 0.05),
      then: [
        { cue: "elephant", over: 0.01, to: [-240, -250], size: 0.16 },
        { cue: "he would say", over: 1.1, to: [0, 0], size: 1 },
        { cue: "laughed", live: hop(24, 0.32, 0.07) },
        { cue: "heard", over: 1.3, to: [-240, -250], size: 0.12 },
        { cue: "He listened", over: 0.4, gone: 1 },
      ],
    });
    cast(elephant, ELEPHANT, 1430, 680, 1.08, 1, 0.8);

    // 2: a cell, and eight bars, one for every year
    room(s, 2, "He was in", { until: "Mini's house", color: "#2c1a1c" }, prison);
    s.name(2, "shouting", {
      passing: true,
      from: [-260, 0],
      live: hop(14, 0.36, 0.05),
      then: [
        { cue: "bought", live: breathe },
        { cue: "swore", live: rock(0.6, 6, 2, 0.06) },
        { cue: "quarrelled", over: 0.6, to: [22, 0], live: rock(0.5, 12, 3, 0.05) },
        { cue: "struck", over: 0.4, to: [-50, 26], turn: -0.36, live: tremble(2) },
        { cue: "policemen", over: 1.6, to: [-150, 20], gone: 1 },
      ],
    });
    cast(man({ coat: ["#d8a03c", "#a86a24"], legs: ["#f1e4c6", "#cdb98d"] }), MAN, 1040, 456, 1, 2, 0.6);
    s.name(2, "shawl", { passing: true, from: [90, -20], live: rock(2, 3, 3, 0.05), then: [{ cue: "struck", over: 0.9, to: [-10, 214], turn: 0.5, live: rock(6, 0, 1) }, { cue: "away", over: 2, gone: 1 }] });
    cast((g) => {
      fill(g, "#a8324a", "M8 20 C40 6 90 6 118 18 L124 70 C86 84 40 84 6 72Z");
      for (const y of [30, 44, 58]) limb(g, [[12, y], [64, y - 8], [118, y]], 4, y === 44 ? "#ffd45a" : "#e8788a");
    }, [130, 90], 1130, 616, 0.9, 2, 0.74);
    s.name(2, "Rahmat", {
      passing: true,
      from: [420, 0],
      live: walks,
      then: [
        { cue: "swore", live: breathe },
        { cue: "quarrelled", over: 0.6, to: [-16, 0], live: rock(0.62, 10, 3, 0.04) },
        { cue: "his anger", live: tremble(3) },
        { cue: "struck", over: 0.35, to: [-74, 0], turn: -0.13 },
        { cue: "policemen", over: 1, to: [0, 0], turn: 0, live: breathe },
        { cue: "led", over: 2, to: [148, 0], live: walks },
        { cue: "called", live: rock(5, 2, 1, 0.01) },
        { cue: "wave", over: 0.8, turn: -0.05, live: tremble(1) },
        { cue: "tied", over: 0.8, turn: 0.03, live: rock(6, 1, 1, 0.01) },
        { cue: "in prison", over: 1.2, to: [152, 54], size: 0.58, turn: 0, live: rock(6, 1, 1, 0.01) },
        { cue: "slowly", over: 5, gone: 1 },
      ],
    });
    rahmatIn(2, 1240, 0.49);
    s.name(2, "a knife", { passing: true, live: rock(5, 0, 1), then: [{ cue: "Two", over: 0.6, to: [16, 250], turn: 1.9 }, { cue: "led", over: 1.4, gone: 1 }] });
    cast((g) => {
      fill(g, "#dfe8f4", "M4 30 C26 12 54 10 76 20 L72 34 C48 38 26 38 4 30Z");
      limb(g, [[78, 28], [112, 32]], 14, "#6d3a20");
    }, [124, 48], 1108, 640, 0.92, 2, 0.8);
    s.name(2, "Two policemen", { passing: true, from: [460, 0], live: walks, then: [{ cue: "led", over: 2, to: [148, 0] }, { cue: "not wave", live: breathe }, { cue: "in prison", over: 1.6, to: [420, 0], gone: 1 }] });
    const uniform = man({ coat: ["#3f5fa0", "#243a70"], legs: ["#d9c9a0", "#b3a074"], turban: "#c23a34", belt: "#2a1712" });
    cast(uniform, MAN, 1104, 458, 1, 2, 0.62);
    cast(uniform, MAN, 1500, 458, 1, 2, 0.62, true);
    s.name(2, "Mini called", { passing: true, from: [0, 80], fades: [0, 1], live: hop(16, 0.32, 0.08), then: [{ cue: "wave", live: rock(0.7, 7, 2, 0.09) }, { cue: "hands were", over: 1, live: rock(6, 1, 1, 0.01) }, { cue: "Mini's house", over: 3, to: [0, 90], gone: 1 }] });
    miniIn(2);
    s.name(2, "prison");
    shade(s, 2, 1556, 892, 134, 13, 0.4);
    letterize(s, cell, { x: 1444, y: 392, w: 224, h: 502, part: 2, z: 0.45, step: 4.2, size: 9.4, sway: 0.04, outline: "#1a1018", fine: true });
    // One falls with every other word of his sentence. The last one brings the bolts
    for (let i = 0; i < 8; i++) {
      s.name(2, (62.5 + i * 1.1) / 73, { from: [0, -430] });
      const rod = (from: P, to: P) => strand(s, curve(from, to), { part: 2, c: ramp("#11141f", "#1d2334"), n: Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2.6), size: [8, 11], z: 0.54, width: () => 4 });
      const x = 1479 + i * 22;
      const top = 506 - 88 * Math.sqrt(1 - ((x - 1556) / 88) ** 2);
      rod([x, top], [x, 868]);
      strand(s, curve([x - 3, top], [x - 3, 868]), { part: 2, c: ramp("#55647f"), n: 70, size: [6, 8], z: 0.56 });
      if (i === 7) for (const y of [537, 709]) rod([1466, y], [1646, y]);
    }

    // 3: the wedding. Marigolds along the cornice, small lamps, and the bride in the doorway
    s.name(3, "set free", {
      passing: true,
      live: breathe,
      then: [
        { cue: "set free", over: 0.01, to: [280, 54], size: 0.58 },
        { cue: "went straight", over: 2.2, to: [0, 0], size: 1, live: walks },
        { cue: "music", live: breathe },
        { cue: "brought", over: 0.8, turn: -0.03 },
        { cue: "running", over: 1, to: [-16, 0], live: hop(6, 0.5, 0.02) },
        { cue: "bride now", over: 1, to: [0, 0], turn: 0, live: rock(6, 1, 1, 0.01) },
        { cue: "not know", over: 2, to: [30, 0], turn: 0.05 },
        { cue: "him", over: 5, gone: 1 },
      ],
    });
    rahmatIn(3, 1112, 0.49);
    s.name(3, "music", { passing: true, live: hop(9, 0.36, 0.05), then: [{ cue: "thought", over: 2, gone: 1 }] });
    music(3, 1478);
    // The last handful, which nobody takes
    s.name(3, "raisins", { passing: true, from: [40, -30], live: breathe, then: [{ cue: "not know", over: 1.4, to: [10, 250], turn: 1.2, live: () => [0, 0] }, { cue: "him", over: 5, gone: 1 }] });
    cast((g) => {
      for (let i = 0; i < 9; i++) oval(g, 22 + ((i * 17) % 44), 26 - ((i * 7) % 15), 8, 6, i % 3 ? "#5d2440" : "#fbe0ae", i);
      fill(g, down(g, 24, 80, "#f1e4c6", "#b99c68"), "M8 26 C30 36 58 36 80 26 L52 80 H36Z");
    }, [88, 86], 1088, 556, 0.9, 3, 0.9);
    s.name(3, "garlands", { from: [0, -170], live: rock(4.4, 0, 3, 0.006) });
    const marigold = ramp("#c9540c", "#ee8a18", "#f9b233", "#ffd468");
    for (let k = 0; k < 5; k++) strand(s, curve([706 + k * 78, 262], [724 + k * 78, 322], [766 + k * 78, 322], [784 + k * 78, 262]), { part: 3, c: marigold, n: 60, size: [14, 21], z: 0.25, width: () => 7 });
    for (let k = 0; k < 6; k++) strand(s, (t) => [706 + k * 78 + Math.sin(t * 3 + k) * 2, 264 + t * (k % 2 ? 78 : 54)], { part: 3, c: marigold, n: 24, size: [12, 18], z: 0.3, width: () => 5 });
    s.name(3, "wedding day", { from: [0, -60] });
    for (let k = 0; k < 6; k++) disc(s, 706 + k * 78, 240, 12, ramp("#fff8d8", "#ffd45a", "#f08a24"), 3, 0.35, { size: 10, glow: 0.6, out: k === 1 || k === 4 ? 0 : 1 + [0, 0, 0.35, 0.7, 0, 1][k] });
    // What he remembers: a child who comes running
    s.name(3, "he thought", { passing: true, from: [-60, 60], live: hop(18, 0.32, 0.07), fades: [0, 1], then: [{ cue: "slowly", over: 2, gone: 1 }] });
    miniIn(3, 0.55);
    s.name(3, "She came", {
      live: rock(6, 1, 1, 0.01, 0.004),
      then: [
        { cue: "She came", over: 0.01, to: [0, 24], size: 0.55 },
        { cue: "slowly", over: 3.6, to: [0, 0], size: 1 },
        { cue: "looked", over: 1, to: [14, 0], turn: 0.05 },
        { cue: "not know", over: 1.4, to: [-8, 0], turn: -0.05 },
        { cue: "him", over: 5, to: [0, 24], size: 0.6, gone: 1 },
      ],
    });
    letterize(s, (g) => (g.scale(0.9, 0.9), bride(g)), { x: 911, y: 602, w: BRIDE[0] * 0.9, h: BRIDE[1] * 0.9, part: 3, z: 0.2, step: 3.9, size: 8.8, sway: 0.1, outline: "#3a0a18", fine: true });

    // 4: the print of his daughter's hand, on its folded paper, high as a moon over his head
    const [px, py, pw, ph] = [1156, 58, 232, 262];
    const toHeart: P = [0, 404];
    s.name(4, 0, { passing: true, live: rock(6, 1, 1, 0.008, 0.004), then: [{ cue: "inside", over: 1, turn: -0.05 }, { cue: "opened", over: 1.4, turn: 0.04 }, { cue: "carried", over: 2, turn: -0.03 }, { cue: "heart", over: 6, gone: 1 }] });
    rahmatIn(4, 1112, -0.95);
    s.name(4, "took out", {
      live: rock(7, 2, 3, 0.012),
      then: [
        { cue: "took out", over: 0.01, to: toHeart, size: 0.1 },
        { cue: "paper", over: 1.4, to: [-128, 356], size: 0.24 },
        { cue: "opened", over: 1.4, to: [-70, 170], size: 0.55, turn: -0.07 },
        { cue: "great", over: 2, to: [0, 0], size: 1, turn: 0 },
        { cue: "carried", over: 2.4, to: toHeart, size: 0.24, live: beats },
        { cue: "heart", over: 6, gone: 1 },
      ],
    });
    for (const [z, gap, size] of [[-0.7, 10, 27], [-0.5, 13, 19]])
      for (let v = 0; v < ph; v += gap)
        for (let u = 0; u < pw; u += gap) {
          const crease = Math.min(Math.abs(u - pw / 2), Math.abs(v - ph / 2)) < 6 ? 0.34 : 0;
          const torn = Math.min(u, v, pw - u, ph - v) < 9 && s.r() < 0.4;
          if (!torn) s.add({ x: px + u + v * 0.06 + s.soft() * 3, y: py + v - u * 0.07 + s.soft() * 3, z, size: s.range(size * 0.9, size * 1.12), rot: -0.07 + s.soft() * 0.3, color: ramp("#a88a58", "#cdb482", "#dfcba0", "#ecdcb8")(0.7 - crease + s.soft() * 0.12), part: 4, sway: 0.05 });
        }
    s.name(4, "photograph", { live: rock(5, 0, 0, 0.02, 0.03), then: [{ cue: "carried", over: 2.4, to: toHeart, size: 0.6 }, { cue: "heart", over: 6, gone: 1 }] });
    disc(s, px + pw / 2, py + ph / 2, 196, ramp("#fff1c4", "#f6d28a", "#d9823b"), 4, -1.4, { size: 15, alpha: 0.34, gap: 17, glow: 0.3 });
    s.name(4, "the print", {
      live: rock(7, 2, 3, 0.012),
      then: [
        { cue: "the print", over: 0.01, size: 1.5 },
        { cue: "very small", over: 0.9, size: 1 },
        { cue: "carried", over: 2.4, to: [toHeart[0], toHeart[1] - 12], size: 0.24, live: beats },
        { cue: "heart", over: 6, gone: 1 },
      ],
    });
    letterize(s, hand("#1b1718", "#4d4240", 0.82), { x: px + 16, y: py + 2, w: HAND[0] * 0.82, h: HAND[1] * 0.82, part: 4, z: -0.2, step: 3.3, size: 8, sway: 0.06, fine: true });
    // Whom he sees, far away
    s.name(4, "daughter", { passing: true, live: rock(3, 3, 3, 0.05), then: [{ cue: "years", over: 3, to: [60, -40], size: 0.7, gone: 1 }] });
    cast((g) => (g.translate(-104, 0), daughter(g)), [92, 134], 1556, 150, 1.55, 4, -1);
    s.name(4, "mountains", { passing: true, from: [0, 120], then: [{ cue: "years", over: 3, to: [60, -40], gone: 1 }] });
    letterize(s, (g) => (g.scale(0.78, 0.78), mountains(g)), { x: 1420, y: 74, w: 484, h: 282, part: 4, z: -1.5, step: 5.4, size: 12.4, sway: 0.05 });

    // 5: the mountains, the road home, and someone small waiting with a light
    s.name(5, 0, {
      passing: true,
      live: breathe,
      then: [
        { cue: "both", over: 1, turn: -0.05 },
        { cue: "put it", over: 0.8, turn: 0, live: tremble(0.8) },
        { cue: "he said", live: walks },
        { cue: "your own", over: 2, to: [190, 150], size: 0.62 },
        { cue: "fewer", over: 4.4, to: [388, 196], size: 0.24 },
      ],
    });
    rahmatIn(5, 1112, 0.7);
    s.name(5, "father", {
      passing: true,
      from: [-90, -10],
      live: breathe,
      then: [
        { cue: "the paper", over: 0.8, turn: 0.06 },
        { cue: "tears", live: tremble(1.4) },
        { cue: "both", over: 1, to: [10, 0], live: breathe },
        { cue: "put it", over: 0.8, to: [22, 0], turn: 0.08 },
        { cue: "own daughter", over: 1.4, to: [0, 0], turn: 0 },
      ],
    });
    cast(man({ coat: ["#fbf3df", "#cdbb96"], legs: ["#fffaf0", "#d6cbb4"], shawl: "#8f6a9a", glasses: true }), MAN, 926, 446, 1, 5, 0.6);
    s.name(5, "the paper", { passing: true, live: rock(4, 1, 2, 0.03), then: [{ cue: "mattered", over: 1, to: [120, -50], size: 0.4, gone: 1 }] });
    cast(keepsake, [60, 70], 1106, 572, 1, 5, 0.9);
    s.name(5, "money", { passing: true, live: rock(2, 2, 2, 0.04), then: [{ cue: "money", over: 0.01, to: [-80, -20] }, { cue: "put it", over: 1.2, to: [0, 0] }, { cue: "Go home", over: 1.4, to: [110, -40], size: 0.4, gone: 1 }] });
    cast(purse, [80, 80], 1092, 580, 0.9, 5, 0.95);
    s.name(5, "the band", { passing: true, live: hop(9, 0.36, 0.05), then: [{ cue: "no band", over: 1.4, gone: 1 }] });
    music(5, 706);
    s.name(5, "Go home", { from: [0, 160] });
    letterize(s, mountains, { x: 1412, y: 492, w: 620, h: 360, part: 5, z: -2.7, step: 5.6, size: 13, sway: 0.05 });
    s.name(5, "he said", { from: [-120, 40] });
    strand(s, curve([1310, 972], [1540, 978], [1660, 950], [1738, 890]), { part: 5, c: ramp("#e9b45c", "#ffdf9c"), n: 230, size: [12, 19], z: 0.55, width: (t) => 17 * (1 - t) + 4, flow: 60, speed: 0.3 });
    const small = { x: 1684, y: 760, w: 204, h: 134, part: 5, step: 3.2, size: 7.6, sway: 0.06, outline: "#2a1430", fine: true };
    shade(s, 5, 1780, 890, 116, 9, 0.35);
    letterize(s, cottage, { ...small, z: 0.4 });
    s.name(5, "daughter", { live: rock(2.4, 1, 1, 0.05), then: [{ cue: "evening", live: hop(8, 0.4, 0.06) }] });
    letterize(s, daughter, { ...small, z: 0.45 });
    disc(s, 1872, 796, 14, ramp("#fffbe0", "#ffd45a", "#f6a13a"), 5, 0.5, { size: 9, glow: 0.6 });
    s.name(5, "whole evening", { live: rock(3, 0, 0, 0.05, 0.05), then: [{ cue: "whole evening", over: 0.01, size: 0.2 }, { cue: "full", over: 1.6, size: 1.7 }] });
    disc(s, 1872, 796, 190, ramp("#ffe6a8", "#f0a04a", "#b85c34"), 5, -0.2, { size: 15, gap: 17, alpha: 0.2, glow: 0.7 });
    return s;
  },
  emblem(s, part) {
    letterize(s, hand("#f3e9d2", "#aeb0d0", 1.7), { x: 960 - 225, y: 470 - 270, w: 442, h: 510, part, z: -0.4, step: 4.6, size: 12.5, sway: 0.25 });
    dust(s, part, 230, 390);
  },
};
