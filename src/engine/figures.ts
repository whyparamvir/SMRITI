import type { Draw } from "./paint";

type P = [number, number];
const oval = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, a = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, 7);
  g.fillStyle = fill;
  g.fill();
};
const limb = (g: CanvasRenderingContext2D, pts: P[], width: number, color: string) => {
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
const down = (g: CanvasRenderingContext2D, y0: number, y1: number, ...c: string[]) => {
  const q = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
  return q;
};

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
export const stoma: Draw = (g) => {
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

/** 300 x 210. */
export const book =
  (page = "#f6ecd0", edge = "#c79a3f", cover = "#8d2b3b"): Draw =>
  (g) => {
    g.fillStyle = cover;
    g.beginPath();
    g.moveTo(8, 40);
    g.lineTo(150, 62);
    g.lineTo(292, 40);
    g.lineTo(292, 186);
    g.lineTo(150, 206);
    g.lineTo(8, 186);
    g.fill();
    for (const s of [-1, 1]) {
      const X = (x: number) => 150 + s * x;
      g.beginPath();
      g.moveTo(X(0), 56);
      g.bezierCurveTo(X(40), 18, X(96), 18, X(130), 30);
      g.lineTo(X(130), 168);
      g.bezierCurveTo(X(96), 156, X(40), 158, X(0), 194);
      g.fillStyle = page;
      g.fill();
      for (let i = 0; i < 6; i++) limb(g, [[X(18), 74 + i * 18], [X(62), 48 + i * 18], [X(116), 52 + i * 18]], 4, edge);
    }
  };

export const emojiFigure =
  (emoji: string, px: number): Draw =>
  (g) => {
    g.font = `${px * 0.82}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(emoji, px / 2, px / 2 + px * 0.04);
  };

/** 270 x 340. A child calling from between green shutters. */
export const MINI: P = [270, 340];
export const mini: Draw = (g) => {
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
  limb(g, [[56, 334], [214, 334]], 14, "#e9c98d");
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
