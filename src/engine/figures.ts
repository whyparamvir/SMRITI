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

export type Pose = "throw" | "ride" | "leap";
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
    oval(g, 100 + Math.sin((i * Math.PI) / 3) * 78, 115 - Math.cos((i * Math.PI) / 3) * 78, 13, 13, i % 2 ? "#ffffff" : "#d94f1e");
};

/** 120 x 170. Two guard cells around an opening. */
export const stoma: Draw = (g) => {
  oval(g, 60, 85, 52, 80, down(g, 5, 165, "#d8f08a", "#5fae4a", "#1c6a45"));
  oval(g, 60, 85, 20, 58, "#08251f");
  oval(g, 32, 78, 7, 11, "#f2ffb8");
  oval(g, 88, 96, 7, 11, "#f2ffb8");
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
