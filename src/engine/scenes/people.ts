import type { Draw } from "../paint";
import { down, fill, limb, oval, put, trace, type G, type P } from "./tools";

/** 240 x 430. The people of a family, who stand in stories that readers tell themselves. */
export const PERSON: P = [240, 430];

/** Skin in the light, in its own colour, in the shade, and on the cheeks. */
type Skin = readonly [light: string, own: string, dark: string, cheek: string];
const SKINS: Record<string, Skin> = {
  "🏻": ["#ffe6cf", "#f6cda8", "#d79a72", "#f0967e"],
  "🏼": ["#f8d6b0", "#e8b98a", "#bd8455", "#e58a6c"],
  "🏽": ["#d99f6c", "#c28152", "#8f5633", "#d8705a"],
  "🏾": ["#b67d50", "#99603a", "#6a3d24", "#bd5a4a"],
  "🏿": ["#8d5c3e", "#6f432b", "#472819", "#a04a40"],
};
const INK = "#22120f";

/** Around 0, 0, and 90 wide. `aged` adds what the years do. */
const face = (g: G, [light, own, dark, cheek]: Skin, { brows = INK, aged = false, lashes = false } = {}) => {
  oval(g, 0, 0, 44, 48, own);
  oval(g, -7, -2, 34, 40, light);
  for (const d of [-1, 1]) {
    oval(g, d * 28, 17, 10, 7.5, cheek);
    oval(g, d * 17, 1, 10.5, 11.5, "#fffaf0");
    oval(g, d * 17 + 1, 2, 7.4, 9, INK);
    oval(g, d * 17 + 3.4, -1.6, 2.7, 3, "#ffffff");
    trace(g, brows, aged ? 5 : 4.4, `M${d * 28} -14 Q${d * 18} ${aged ? -23 : -21} ${d * 8} -16`);
    if (lashes) trace(g, INK, 3, `M${d * 27} -2 Q${d * 17} -13 ${d * 7} -5`);
    if (aged) trace(g, dark, 2.4, `M${d * 34} 5 L${d * 40} 1`, `M${d * 34} 9 L${d * 41} 9`, `M${d * 20} 20 Q${d * 25} 27 ${d * 21} 33`);
  }
  trace(g, dark, 3.6, "M-3 9 Q-7 17 2 17");
  fill(g, "#8a2431", "M-16 24 Q0 31 16 24 Q11 41 0 41 Q-11 41 -16 24Z");
  fill(g, "#fff6e6", "M-14 25.5 Q0 31 14 25.5 Q10 32.5 0 32.5 Q-10 32.5 -14 25.5Z");
};
const glasses = (g: G) => {
  for (const d of [-1, 1]) {
    g.strokeStyle = "#e0b04a";
    g.lineWidth = 3.6;
    g.beginPath();
    g.ellipse(d * 17.5, 2, 15, 14.5, 0, 0, Math.PI * 2);
    g.stroke();
  }
  trace(g, "#e0b04a", 3.4, "M-3 0 Q0 -4 3 0", "M-32 0 L-42 -4", "M32 0 L42 -4");
};
const hand = (g: G, x: number, y: number, [, own]: Skin) => oval(g, x, y, 13, 14, own);
const feet = (g: G, [, own]: Skin, shoes?: string) => {
  for (const d of [-1, 1]) oval(g, 120 + d * 25, 420, 20, 9, shoes ?? own);
};

/** A sari with a wide border, its end over her white hair, glasses, and a hand that helps to tell the story. */
const grandmother = (skin: Skin): Draw => (g) => {
  feet(g, skin);
  // The end of the sari falls behind her
  fill(g, down(g, 30, 236, "#fff3d6", "#ecd3a0", "#b98a55"), "M60 112 C50 40 92 16 122 16 C156 16 192 42 182 116 C182 156 196 190 204 226 C160 214 82 214 38 226 C46 190 60 156 60 112Z");
  fill(g, down(g, 180, 424, "#c8374a", "#a01f3c", "#5f1230"), "M76 180 C52 200 44 230 42 262 C36 320 30 370 26 416 C80 430 160 430 214 416 C210 370 204 320 198 262 C196 230 188 200 164 180Z");
  limb(g, [[120, 150], [120, 184]], 34, skin[2]);
  for (const [a, b] of [[104, 92], [120, 118], [136, 146], [150, 172]]) trace(g, "#6d1530", 4, `M${a} 268 Q${(a + b) / 2} 340 ${b} 404`);
  trace(g, "#f3c64e", 11, "M28 408 Q120 426 212 408");
  trace(g, "#ffe9a6", 3, "M30 398 Q120 415 210 398");
  // Drawn across the shoulder
  fill(g, down(g, 170, 330, "#fff0c8", "#e6c27a", "#b98544"), "M62 184 C96 176 150 180 180 190 C182 232 150 292 88 330 C70 336 52 330 46 318 C92 286 116 240 112 204 C94 200 74 200 60 206Z");
  trace(g, "#c8374a", 6, "M178 196 C178 236 148 294 90 328");
  limb(g, [[66, 210], [46, 268], [82, 300]], 26, "#a01f3c");
  hand(g, 92, 300, skin);
  limb(g, [[172, 208], [208, 236], [214, 178]], 25, "#a01f3c");
  hand(g, 214, 164, skin);
  for (const [x, y] of [[205, 150], [214, 146], [223, 150]]) limb(g, [[x + (214 - x) * 0.3, 160], [x, y]], 6.5, skin[1]);
  for (const y of [184, 191]) trace(g, "#f3c64e", 3.4, `M202 ${y} H226`);
  put(g, 120, 110, 1, 0, (g) => {
    fill(g, "#e9e4dc", "M-49 14 C-56 -42 -28 -60 0 -60 C28 -60 56 -42 49 14 C46 -10 30 -34 0 -38 C-30 -34 -46 -10 -49 14Z");
    face(g, skin, { brows: "#cfc8bf", aged: true });
    fill(g, down(g, -58, -8, "#ffffff", "#d9d2c8", "#b9b0a6"), "M0 -54 C-34 -54 -50 -28 -47 6 C-40 -18 -24 -32 0 -37 C24 -32 40 -18 47 6 C50 -28 34 -54 0 -54Z");
    trace(g, "#a8a098", 2.4, "M0 -53 V-38", "M-8 -51 Q-32 -42 -42 -14", "M8 -51 Q32 -42 42 -14");
    oval(g, 0, -27, 4.6, 4.6, "#c8203c");
    glasses(g);
    for (const d of [-1, 1]) oval(g, d * 45, 21, 4.5, 6, "#f3c64e");
  });
  trace(g, "#c8374a", 6, "M40 222 C48 190 62 156 60 114 C50 42 92 18 122 18 C156 18 192 44 182 116 C182 156 194 190 202 222");
};

/** A long shirt and a waistcoat, a white moustache, and a stick. */
const grandfather = (skin: Skin): Draw => (g) => {
  trace(g, "#6b3d22", 9, "M212 250 L216 424");
  trace(g, "#8a5a34", 10, "M212 252 C212 226 186 226 188 246");
  for (const x of [98, 142]) limb(g, [[x, 340], [x, 408]], 34, "#efe6d2");
  feet(g, skin, "#5a3424");
  fill(g, down(g, 170, 366, "#fffaf0", "#e8dcc2", "#bba888"), "M74 178 C58 240 52 310 50 360 C90 374 150 374 190 360 C188 310 182 240 166 178Z");
  limb(g, [[72, 200], [44, 252], [60, 306]], 28, "#efe4cc");
  hand(g, 63, 316, skin);
  limb(g, [[168, 200], [200, 226], [206, 246]], 28, "#efe4cc");
  hand(g, 207, 252, skin);
  fill(g, down(g, 174, 330, "#8a5a3a", "#5f3626", "#3a1f1a"), "M78 178 C66 230 62 286 62 326 L112 332 C112 280 112 226 114 186Z", "M162 178 C174 230 178 286 178 326 L128 332 C128 280 128 226 126 186Z");
  for (let i = 0; i < 4; i++) oval(g, 106, 214 + i * 28, 4, 4, "#f3c64e");
  limb(g, [[120, 148], [120, 176]], 34, skin[2]);
  put(g, 120, 114, 1, 0, (g) => {
    for (const d of [-1, 1]) oval(g, d * 44, 4, 8, 11, skin[1]);
    face(g, skin, { brows: "#ffffff", aged: true });
    fill(g, down(g, -60, 0, "#ffffff", "#dcd6cc", "#b9b0a6"), "M-47 0 C-56 -46 -26 -62 2 -60 C34 -62 56 -44 47 0 C44 -18 38 -26 30 -30 C8 -24 -18 -26 -32 -32 C-40 -24 -45 -14 -47 0Z");
    fill(g, down(g, 16, 40, "#ffffff", "#d9d2c8"), "M0 21 C-10 14 -28 18 -36 33 C-22 31 -10 33 0 27 C10 33 22 31 36 33 C28 18 10 14 0 21Z");
    glasses(g);
  });
};

/** Hair in one long plait, a green tunic with a golden hem, and a scarf. */
const mother = (skin: Skin): Draw => (g) => {
  for (const x of [100, 140]) limb(g, [[x, 372], [x, 410]], 26, "#f6d58a");
  feet(g, skin, "#b5763a");
  fill(g, INK, "M70 96 C64 30 176 30 170 96 C178 130 168 160 160 172 H80 C70 158 62 130 70 96Z");
  fill(g, down(g, 176, 392, "#3fae9a", "#1f7f7c", "#124a58"), "M76 180 C62 240 46 320 40 384 C90 398 150 398 200 384 C194 320 178 240 164 180Z");
  trace(g, "#f3c64e", 9, "M42 376 Q120 392 198 376");
  for (const [a, b] of [[96, 82], [120, 120], [144, 158]]) trace(g, "#145c62", 4, `M${a} 262 Q${(a + b) / 2} 320 ${b} 372`);
  limb(g, [[74, 204], [48, 256], [72, 300]], 25, "#1f7f7c");
  hand(g, 80, 306, skin);
  limb(g, [[166, 204], [194, 254], [170, 300]], 25, "#1f7f7c");
  hand(g, 162, 306, skin);
  limb(g, [[120, 150], [120, 190]], 30, skin[2]);
  fill(g, down(g, 176, 340, "#ff9a76", "#e2574c", "#a32a3c"), "M84 176 C96 214 144 214 156 176 L174 184 C172 220 146 240 120 240 C94 240 68 220 66 184Z", "M160 192 C176 240 178 296 172 342 L146 338 C152 292 150 246 140 218Z");
  put(g, 120, 116, 1, 0, (g) => {
    face(g, skin, { lashes: true });
    fill(g, INK, "M0 -56 C-38 -56 -54 -26 -48 18 C-42 -8 -26 -26 0 -32 C26 -26 42 -8 48 18 C54 -26 38 -56 0 -56Z");
    trace(g, "#5a3a34", 3, "M-6 -51 C-28 -48 -40 -30 -43 -10", "M8 -51 C28 -48 40 -30 43 -10");
    oval(g, 0, -22, 4.4, 4.4, "#c8203c");
    for (const d of [-1, 1]) oval(g, d * 45, 25, 5, 8, "#f3c64e");
  });
  for (let i = 0; i < 7; i++) oval(g, 76 - i * 1.5 + (i % 2) * 6, 168 + i * 17, 12, 11, i % 2 ? "#3a221c" : INK);
  oval(g, 68, 290, 9, 12, "#e2574c");
};

/** A blue shirt, sleeves rolled up, and a short beard. */
const father = (skin: Skin): Draw => (g) => {
  for (const x of [96, 144]) limb(g, [[x, 320], [x, 406]], 36, "#4a4038");
  feet(g, skin, "#2b1a16");
  limb(g, [[66, 204], [38, 260], [52, 316]], 25, skin[1]);
  limb(g, [[174, 204], [202, 260], [188, 316]], 25, skin[1]);
  limb(g, [[70, 200], [48, 246]], 33, "#2f62a0");
  limb(g, [[170, 200], [192, 246]], 33, "#2f62a0");
  hand(g, 54, 322, skin);
  hand(g, 186, 322, skin);
  fill(g, down(g, 172, 340, "#5f9ad6", "#2f62a0", "#1d3c6e"), "M70 180 C58 230 58 290 60 338 C100 350 140 350 180 338 C182 290 182 230 170 180Z");
  limb(g, [[120, 150], [120, 184]], 34, skin[2]);
  trace(g, "#dcecff", 5, "M100 180 L120 206 L140 180", "M120 208 V338");
  for (let i = 0; i < 4; i++) oval(g, 128, 226 + i * 28, 3.4, 3.4, "#fffaf0");
  put(g, 120, 116, 1, 0, (g) => {
    for (const d of [-1, 1]) oval(g, d * 45, 4, 8, 11, skin[1]);
    face(g, skin);
    fill(g, INK, "M-47 2 C-58 -48 -22 -66 6 -60 C40 -64 58 -40 47 2 C44 -14 40 -24 32 -30 C12 -20 -14 -22 -34 -34 C-42 -22 -45 -10 -47 2Z");
    trace(g, "#4a302a", 3.4, "M-30 -48 Q-6 -56 14 -46", "M-20 -40 Q6 -46 30 -38");
    trace(g, INK, 6, "M-17 21 Q-8 15 0 20 Q8 15 17 21");
    fill(g, INK, "M-45 10 C-44 40 -24 54 0 54 C24 54 44 40 45 10 C40 30 24 44 0 45 C-24 44 -40 30 -45 10Z");
  });
};

/** Two plaits with ribbons, and a yellow frock. */
const girl = (skin: Skin): Draw => (g) => {
  for (const x of [98, 142]) limb(g, [[x, 340], [x, 408]], 21, skin[1]);
  feet(g, skin, "#c8374a");
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) oval(g, 120 + d * (64 + i * 2.5), 128 + i * 17, 13 - i * 0.7, 11, i % 2 ? "#3a221c" : INK);
    fill(g, "#e2314e", `M${120 + d * 74} 214 l-20 -13 v26Z`, `M${120 + d * 74} 214 l20 -13 v26Z`);
  }
  limb(g, [[78, 210], [48, 238], [34, 196]], 21, skin[1]);
  hand(g, 32, 186, skin);
  limb(g, [[162, 210], [192, 250], [188, 290]], 21, skin[1]);
  hand(g, 188, 298, skin);
  fill(g, down(g, 184, 360, "#ffe07a", "#f6b13a", "#c9742a"), "M84 186 C76 230 54 300 36 346 C86 366 154 366 204 346 C186 300 164 230 156 186Z");
  fill(g, "#ffd060", "M84 186 C66 186 56 204 60 222 L88 226Z", "M156 186 C174 186 184 204 180 222 L152 226Z");
  limb(g, [[120, 160], [120, 186]], 26, skin[2]);
  trace(g, "#fff6dc", 8, "M40 342 Q120 360 200 342", "M96 188 Q120 208 144 188");
  trace(g, "#e2314e", 9, "M80 252 Q120 264 160 252");
  for (const [x, y] of [[92, 296], [124, 316], [156, 296], [106, 228], [138, 228]]) for (let i = 0; i < 5; i++) oval(g, x + Math.cos(i * 1.257) * 5.5, y + Math.sin(i * 1.257) * 5.5, 3.6, 3.6, "#fffaf0");
  put(g, 120, 119, 1.08, 0, (g) => {
    fill(g, INK, "M-50 12 C-60 -50 -28 -62 0 -62 C28 -62 60 -50 50 12 C44 30 -44 30 -50 12Z");
    face(g, skin, { lashes: true });
    fill(g, INK, "M1 -56 C-38 -58 -54 -26 -47 12 C-42 -10 -26 -24 1 -34Z", "M-1 -56 C38 -58 54 -26 47 12 C42 -10 26 -24 -1 -34Z");
    trace(g, "#5a3a34", 3, "M-7 -50 C-28 -46 -38 -30 -41 -12", "M8 -50 C28 -46 38 -30 41 -12");
  });
};

/** Hair that no comb has seen today, a striped shirt and short trousers. */
const boy = (skin: Skin): Draw => (g) => {
  for (const x of [98, 142]) limb(g, [[x, 340], [x, 406]], 22, skin[1]);
  feet(g, skin, "#2f62a0");
  fill(g, down(g, 300, 364, "#5a6f9a", "#33406a"), "M72 300 H168 L176 362 H128 L120 330 L112 362 H64Z");
  limb(g, [[80, 210], [46, 246], [56, 296]], 21, skin[1]);
  hand(g, 58, 304, skin);
  limb(g, [[160, 210], [196, 232], [204, 186]], 21, skin[1]);
  hand(g, 205, 176, skin);
  const shirt = "M84 186 C70 190 58 204 54 226 L80 238 C78 262 76 288 72 312 C104 322 136 322 168 312 C164 288 162 262 160 238 L186 226 C182 204 170 190 156 186Z";
  fill(g, down(g, 186, 316, "#ff9a5c", "#e2574c", "#a32a3c"), shirt);
  for (const y of [222, 250, 278]) trace(g, "#fff0c8", 9, `M${y < 230 ? 66 : 80} ${y} Q120 ${y + 9} ${y < 230 ? 174 : 160} ${y}`);
  limb(g, [[120, 160], [120, 186]], 26, skin[2]);
  trace(g, "#fff0c8", 6, "M98 188 Q120 206 142 188");
  put(g, 120, 119, 1.08, 0, (g) => {
    for (const d of [-1, 1]) oval(g, d * 45, 5, 8, 11, skin[1]);
    face(g, skin);
    fill(g, INK, "M-47 4 C-60 -46 -34 -60 -20 -56 C-14 -72 4 -62 8 -58 C20 -72 32 -58 32 -52 C54 -46 56 -20 47 4 C44 -12 38 -20 30 -24 L20 -34 L8 -22 L-4 -35 L-16 -22 L-28 -32 C-40 -20 -44 -10 -47 4Z");
    trace(g, "#5a3a34", 3.2, "M-28 -46 Q-20 -54 -10 -48", "M2 -50 Q12 -56 22 -46");
  });
};

const FAMILY: Record<string, (skin: Skin) => Draw> = { "👵": grandmother, "👴": grandfather, "🧓": grandfather, "👩": mother, "👨": father, "🧔": father, "🧑": father, "👧": girl, "👦": boy, "🧒": boy };
/** How tall they are beside each other. */
const TALL: Record<string, number> = { "👵": 1.1, "👧": 0.92, "👦": 0.9, "🧒": 0.9 };

/** Somebody of a family. Whoever has a trade, such as a cook or a farmer, is drawn from their sign, which shows it. */
export function kin(sign: string): { draw: Draw; size: P; tall: number } | undefined {
  const [who, tone = "🏽"] = [...sign].filter((c) => c !== "\ufe0f");
  if (sign.includes("\u200d") || !FAMILY[who]) return undefined;
  return { draw: FAMILY[who](SKINS[tone] ?? SKINS["🏽"]), size: PERSON, tall: TALL[who] ?? 1.2 };
}
