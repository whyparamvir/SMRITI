import { hex, letterize, ramp, SCENERY, Sheet, type Draw, type Ramp, type RGB } from "../paint";
import { room, shaft } from "./rooms/tools";
import { court, DEEP, hall, shelves } from "./rooms/wonderland";
import { across, canopy, curve, disc, down, dust, fill, hop, limb, oval, put, rock, shade, skyLetters, strand, through, trace, tremble, within, type Bend, type G, type P, type Scene } from "./tools";

/** Draws a half twice, mirrored about x = 0. */
const both = (g: G, draw: (g: G, d: 1 | -1) => void) => {
  for (const d of [1, -1] as const) {
    g.save();
    g.scale(d, 1);
    draw(g, d);
    g.restore();
  }
};

const SKIN = "#f7cfa6";
const HAIR = ["#5a2320", "#a34a26", "#dd8238", "#ffc46a"] as const;
const DRESS = ["#fff0a4", "#fbc63c", "#cf7f22"] as const;
const SASH = ["#6fa6e6", "#2f62b8", "#1c3b7c"] as const;

/** Alice's face, 80 wide around 0, 0, under a parting. */
const alice = (look: "wonder" | "tears" | "asleep"): Draw => (g) => {
  oval(g, 0, 2, 37, 41, SKIN);
  oval(g, 9, 14, 26, 27, "#fbdcb6");
  for (const x of [-22, 22]) oval(g, x, 17, 9, 7, "#f0967e");
  if (look === "asleep") {
    for (const d of [-1, 1]) {
      trace(g, "#4a1f1c", 5, `M${d * 26} 0 Q${d * 15} 13 ${d * 5} 2`);
      trace(g, "#8a3f24", 3.4, `M${d * 25} -11 Q${d * 15} -17 ${d * 6} -12`);
    }
    trace(g, "#c9553f", 4, "M-9 25 Q1 32 11 24");
  } else {
    for (const d of [-1, 1]) {
      oval(g, d * 15, 1, 10, 12, "#fffaf0");
      oval(g, d * 15 - 1, 2, 7, 9.4, "#2c57a6");
      oval(g, d * 15 - 1, 3, 4, 6, "#160d1c");
      oval(g, d * 15 + 2, -2, 2.6, 3, "#ffffff");
      trace(g, "#4a1f1c", 4, `M${d * 26} -4 Q${d * 16} -14 ${d * 5} -6`);
      trace(g, "#8a3f24", 3.6, look === "tears" ? `M${d * 26} -14 Q${d * 16} -21 ${d * 6} -22` : `M${d * 26} -17 Q${d * 16} -26 ${d * 6} -20`);
    }
    oval(g, 0, 26, look === "tears" ? 9 : 6.5, look === "tears" ? 5 : 8.5, "#8a2431");
    if (look === "tears") for (const d of [-1, 1]) fill(g, "#bff0ff", `M${d * 19} 10 C${d * 28} 22 ${d * 27} 32 ${d * 20} 32 C${d * 13} 32 ${d * 13} 22 ${d * 19} 10Z`);
  }
  trace(g, "#d98a64", 3, "M-1 11 Q-5 16 0 17");
  // The hair falls to both sides of a parting
  fill(g, HAIR[1], "M3 -42 C-34 -46 -48 -14 -41 24 C-36 2 -26 -20 3 -29Z", "M1 -42 C36 -46 49 -14 42 24 C38 2 28 -20 1 -29Z");
  trace(g, HAIR[2], 4, "M0 -36 C-24 -36 -38 -18 -39 6", "M4 -36 C26 -36 38 -18 40 6");
  trace(g, HAIR[3], 2.4, "M-6 -39 C-24 -36 -36 -22 -38 -8", "M10 -39 C26 -36 36 -22 38 -8");
};

/** 280 x 410. Alice falling very slowly, her skirt open like a parachute. */
const FALLING: P = [280, 410];
export const falling: Draw = (g) => {
  g.translate(0, 60);
  fill(g, down(g, -60, 150, HAIR[3], HAIR[2], HAIR[1], HAIR[0]), "M98 142 C72 104 90 66 94 30 C98 -2 78 -26 46 -34 C88 -52 124 -26 128 12 C140 -12 134 -40 112 -58 C160 -50 182 -12 170 26 C190 10 200 -10 198 -34 C226 -4 222 40 202 68 C190 92 204 116 182 142Z");
  trace(g, HAIR[1], 4, "M108 84 C104 56 120 26 108 -4", "M134 68 C146 40 156 6 144 -26", "M164 80 C184 58 204 30 206 2");
  trace(g, HAIR[3], 4, "M98 84 C98 50 112 22 96 -10", "M122 64 C132 40 146 8 136 -24", "M152 68 C166 46 180 30 190 12");
  // Legs under the frills, and one shoe already slipping
  limb(g, [[122, 262], [112, 296], [98, 318]], 17, "#f4ead6");
  limb(g, [[158, 262], [172, 290], [168, 322]], 17, "#dccfc4");
  for (let i = 0; i < 4; i++) {
    limb(g, [[122 - i * 5 - 8, 274 + i * 11], [122 - i * 5 + 8, 278 + i * 11]], 4, "#d9484e");
    limb(g, [[160 + i * 2.6 - 7, 274 + i * 11], [162 + i * 2.6 + 7, 274 + i * 11]], 4, "#b9384a");
  }
  fill(g, "#1f2f63", "M108 314 C104 336 82 346 68 340 C66 330 82 324 88 308Z", "M160 318 C160 340 176 350 192 344 C194 332 182 330 178 314Z");
  // The skirt: dark inside, frills, then the bright bell
  oval(g, 140, 250, 116, 26, "#8f4a26");
  for (let i = 0; i < 13; i++) oval(g, 36 + i * 17.4, 256 + Math.sin((i / 12) * Math.PI) * 14, 13, 11, i % 2 ? "#fff6e2" : "#e6d3c4");
  const bell = "M116 188 C70 188 10 206 6 240 C22 268 48 244 66 262 C86 280 108 258 134 272 C158 284 176 258 200 266 C224 272 250 262 274 236 C268 204 208 188 162 188Z";
  fill(g, down(g, 186, 274, ...DRESS), bell);
  within(g, bell, () => {
    trace(g, "#d98f28", 7, "M112 190 C74 206 48 226 40 262", "M126 194 C108 220 98 240 92 280", "M154 194 C168 220 176 240 176 280", "M168 190 C208 206 232 226 238 268");
    trace(g, "#fff8cc", 6, "M104 192 C62 204 28 220 18 246", "M138 196 C134 224 134 244 132 270", "M176 192 C200 206 212 226 212 262");
  });
  // Bodice, sash and a bow that flies up behind
  fill(g, SASH[1], "M168 182 C192 160 214 164 236 146 C234 172 214 186 172 192Z", "M168 186 C196 184 216 194 244 188 C228 208 196 208 168 194Z");
  fill(g, down(g, 140, 190, ...DRESS), "M108 146 C120 138 160 138 172 146 C168 162 164 176 166 190 H114 C116 176 112 162 108 146Z");
  fill(g, down(g, 174, 196, ...SASH), "M112 176 C130 184 150 184 168 176 L170 194 C150 202 130 202 110 194Z");
  // Arms thrown wide, puffed sleeves
  limb(g, [[104, 156], [64, 158], [34, 124]], 14, SKIN);
  limb(g, [[176, 156], [216, 158], [246, 120]], 14, "#eebd92");
  for (const [x, y, d] of [[31, 118, -1], [249, 114, 1]] as const) {
    oval(g, x, y, 9, 9, SKIN);
    for (let i = 0; i < 3; i++) limb(g, [[x, y], [x + d * (3 + i * 5) - d * 6, y - 17 + i * 5]], 5, SKIN);
  }
  oval(g, 102, 154, 20, 16, DRESS[1], -0.3);
  oval(g, 98, 149, 12, 8, DRESS[0], -0.3);
  oval(g, 178, 154, 20, 16, "#eeb034", 0.3);
  limb(g, [[118, 144], [140, 156], [162, 144]], 8, "#fff6e2");
  limb(g, [[140, 130], [140, 146]], 18, "#e2ad84");
  put(g, 140, 98, 1.06, -0.07, alice("wonder"));
};

/** 230 x 170, facing left. A small Alice, up to her shoulders in her own tears. */
const SWIMMING: P = [230, 170];
export const swimming: Draw = (g) => {
  fill(g, down(g, 20, 160, HAIR[2], HAIR[1], HAIR[0]), "M72 70 C60 20 160 6 160 74 C166 100 196 104 226 120 C206 134 214 142 226 154 C176 162 110 158 82 140Z");
  trace(g, HAIR[3], 3, "M154 62 C158 98 180 110 212 122", "M148 92 C160 120 182 132 206 144");
  fill(g, down(g, 100, 160, ...DRESS), "M62 156 C64 124 84 108 114 108 C148 108 168 128 174 156Z");
  limb(g, [[90, 116], [114, 126], [138, 116]], 8, "#fff6e2");
  limb(g, [[80, 134], [46, 136], [24, 112]], 15, SKIN);
  oval(g, 20, 106, 11, 10, SKIN);
  oval(g, 82, 132, 19, 16, DRESS[1], 0.4);
  put(g, 112, 66, 1.18, -0.12, alice("tears"));
  // Rings of water around her
  trace(g, "#d8fbff", 6, "M10 154 C50 142 80 164 116 154 C152 146 180 164 220 152");
  trace(g, "#58b4cf", 5, "M30 165 C70 156 96 172 130 164 C160 158 176 170 200 164");
};

/** 620 x 230. Alice asleep on her side, with fallen leaves in her hair. */
const ASLEEP: P = [620, 230];
export const asleep: Draw = (g) => {
  // Loose hair, spread over the grass
  fill(g, down(g, 20, 220, HAIR[2], HAIR[1], HAIR[0]), "M150 40 C96 14 44 40 34 84 C30 110 4 118 6 148 C26 140 34 146 30 172 C50 160 62 170 62 196 C84 178 100 190 112 208 C140 196 190 206 214 176 L200 80Z");
  trace(g, HAIR[2], 5, "M84 50 C48 76 60 120 24 146", "M74 100 C62 140 58 150 46 166", "M98 150 C88 170 90 178 84 188");
  trace(g, HAIR[3], 3, "M96 44 C56 66 62 104 34 130", "M84 120 C76 150 74 160 68 178", "M120 164 C118 180 124 188 130 196");
  // Stockings and shoes at the far end
  limb(g, [[470, 176], [530, 170], [574, 188]], 24, "#e6dac8");
  limb(g, [[450, 196], [516, 200], [560, 208]], 25, "#fff4e0");
  for (let i = 0; i < 6; i++) limb(g, [[478 + i * 14, 188 + i], [474 + i * 14, 210 + i]], 5, "#d9484e");
  fill(g, "#1f2f63", "M562 176 C586 168 610 176 612 196 C600 202 584 200 568 200Z", "M552 196 C578 190 604 198 604 220 C588 226 566 222 550 220Z");
  // The dress, lit along the top of her shoulder and hip
  const gown = "M206 84 C246 48 300 74 338 82 C392 54 454 78 488 130 C506 160 504 190 492 214 C420 226 280 222 204 208 C176 190 178 116 206 84Z";
  fill(g, down(g, 60, 222, ...DRESS, "#8f4a26"), gown);
  within(g, gown, () => {
    trace(g, "#c67a20", 9, "M362 96 C392 130 400 176 392 226", "M400 82 C440 120 452 170 446 226", "M348 110 C356 150 350 190 336 226", "M440 90 C478 130 486 170 482 220");
    trace(g, "#fff3b8", 7, "M380 80 C420 104 434 150 430 210", "M352 92 C376 130 380 170 372 214", "M222 82 C250 62 290 78 322 90", "M424 78 C462 104 474 140 476 190");
  });
  for (let i = 0; i < 12; i++) oval(g, 492 - i * 1.5 - (i < 4 ? (4 - i) * 5 : 0), 126 + i * 8, 11, 7, i % 2 ? "#fff6e2" : "#e6d3c4");
  fill(g, down(g, 70, 210, ...SASH), "M318 76 C334 84 346 84 356 80 C370 126 366 176 350 218 L312 216 C330 170 334 122 318 76Z");
  fill(g, SASH[1], "M330 92 C300 60 280 44 262 52 C262 76 294 92 330 100Z", "M338 90 C338 54 356 30 378 36 C384 62 364 84 344 98Z");
  oval(g, 336, 94, 12, 11, SASH[0]);
  // Folded arms for a pillow
  limb(g, [[250, 150], [220, 196], [150, 194]], 25, "#eebd92");
  limb(g, [[146, 194], [116, 190]], 20, SKIN);
  oval(g, 246, 136, 34, 29, DRESS[1], 0.5);
  oval(g, 240, 126, 24, 17, DRESS[0], 0.4);
  put(g, 152, 122, 1.5, -0.9, alice("asleep"));
  limb(g, [[212, 104], [222, 128], [208, 160]], 11, "#fff6e2");
  for (const [x, y, a, c] of [[96, 70, 0.6, "#e2572e"], [58, 126, -0.4, "#d99a2b"], [148, 60, -0.9, "#c23a3a"], [290, 110, 0.4, "#e2572e"], [414, 126, -0.5, "#c23a3a"]] as const) put(g, x, y, 1, a, leaf(c));
};

const leaf = (c: string): Draw => (g) => {
  fill(g, c, "M-19 0 C-10 -14 8 -13 20 0 C8 13 -10 13 -19 0Z");
  trace(g, "#ffd98a", 2.4, "M-25 2 L15 0");
};

/** The Cat's smile around 0, 0, and 320 wide: a crescent moon with a great many teeth. */
const smile =
  (light = "#fffdf0", low = "#f3d99a", gap = "#3a1230"): Draw =>
  (g) => {
    const moon = "M-160 -34 C-122 40 -54 54 0 38 C54 54 122 40 160 -34 C158 76 78 126 0 126 C-78 126 -158 76 -160 -34Z";
    fill(g, down(g, -10, 124, light, light, low), moon);
    within(g, moon, () => {
      trace(g, gap, 5.4, "M-158 0 C-104 96 104 96 158 0");
      for (let i = -6; i <= 6; i++) trace(g, gap, 4.6, `M${i * 20} 0 Q${i * 19} 70 ${i * 13.5} 130`);
    });
    trace(g, gap, 9, moon);
    both(g, (g) => trace(g, gap, 9, "M156 -28 C162 -40 172 -42 180 -36"));
  };
/** His two eyes, on the same middle. */
const stare: Draw = (g) =>
  both(g, (g, d) => {
    put(g, 68, -76, 1, -0.2, (g) => {
      oval(g, 0, 0, 45, 38, "#2c1526");
      oval(g, 0, 2, 38, 32, down(g, -30, 34, "#ffffb0", "#d8ec4e", "#4fae5a"));
      oval(g, -4 * d, 2, 9, 28, "#140a1a");
      oval(g, -14 * d - 2, -10, 7, 8, "#ffffff");
      fill(g, "#d9b177", "M-46 -6 C-48 -34 -20 -46 6 -44 C34 -42 48 -26 48 -14 C24 -28 -18 -26 -46 -6Z");
      trace(g, "#2c1526", 7, "M-46 -5 C-16 -27 24 -28 48 -13");
    });
  });
const FUR = ["#ffe9b4", "#dcb273", "#a98260", "#6e5462"] as const;
const STRIPE = "#4f3443";

/** 760 x 520, its head to the left. The Cheshire Cat, lying on a branch that runs under him at y 370. */
export const CAT: P = [760, 520];
export const cat: Draw = (g) => {
  tabby(g);
  put(g, 236, 226, 1, -0.06, (g) => both(g, (g) => trace(g, "#fff6d8", 3.4, "M70 2 C120 -20 170 -36 228 -34", "M76 12 C130 6 180 6 232 14", "M74 22 C120 34 170 50 214 70")));
};
/** The Cat without its whiskers. */
const tabby: Draw = (g) => {
  // The tail hangs down behind the branch, and curls
  const tail = "M640 300 C742 300 756 420 700 462 C652 496 596 468 612 424 C622 400 652 404 652 426";
  trace(g, "#7c5b52", 46, tail);
  trace(g, "#b98d62", 30, tail);
  g.setLineDash([20, 26]);
  g.lineCap = "butt";
  g.lineWidth = 45;
  g.strokeStyle = STRIPE;
  g.stroke(new Path2D(tail));
  g.setLineDash([]);
  const body = "M260 170 C330 70 480 66 570 122 C668 176 704 270 670 360 C640 384 300 384 210 370Z";
  fill(g, down(g, 80, 380, ...FUR), body);
  within(g, body, () => {
    for (let i = 0; i < 7; i++) {
      const x = 366 + i * 44;
      const y = 74 + Math.abs(i - 2.4) * 12;
      fill(g, STRIPE, `M${x - 14} ${y} C${x + 26} ${y + 60} ${x + 30} ${y + 110} ${x + 12} ${y + 172} C${x + 50} ${y + 110} ${x + 50} ${y + 50} ${x + 20} ${y}Z`);
    }
    oval(g, 600, 316, 88, 92, "#c29764");
    oval(g, 590, 306, 70, 72, "#dcb273");
    for (const y of [250, 284, 318]) trace(g, STRIPE, 13, `M${676} ${y - 6} C640 ${y - 4} 616 ${y + 6} 596 ${y + 18}`);
  });
  // Paws with very long claws
  for (const [x, y] of [[536, 372], [150, 384], [318, 386]] as const) {
    oval(g, x, y, 54, 28, "#b98d62");
    oval(g, x - 3, y - 6, 47, 21, FUR[0]);
    for (const d of [-22, 0, 22]) {
      trace(g, "#7c5b52", 5, `M${x + d * 0.8} ${y - 2} L${x + d} ${y + 16}`);
      fill(g, "#fffbe8", `M${x + d - 15} ${y + 14} L${x + d - 11} ${y + 40} L${x + d - 4} ${y + 16}Z`);
    }
  }
  put(g, 236, 226, 1, -0.06, (g) => {
    const half = "M-1 -158 C28 -160 50 -156 70 -146 C88 -180 116 -204 148 -218 C160 -176 164 -132 154 -96 C174 -72 184 -44 186 -20 L216 -4 L184 12 L206 40 L170 44 L178 76 L134 78 C100 124 48 144 -1 144Z";
    const coat = g.createRadialGradient(0, -60, 20, 0, -10, 210);
    [...FUR].forEach((c, i) => coat.addColorStop([0, 0.45, 0.88, 1.0][i], c));
    both(g, (g) => {
      fill(g, coat, half);
      fill(g, "#c8685f", "M88 -142 C102 -168 120 -184 138 -194 C146 -160 146 -132 138 -108 C122 -124 106 -134 88 -142Z");
      fill(g, "#7e3446", "M106 -138 C116 -152 126 -162 134 -168 C138 -148 138 -132 134 -118 C124 -128 116 -134 106 -138Z");
      fill(g, STRIPE, "M34 -158 C32 -134 26 -114 12 -96 C40 -106 58 -128 60 -152Z", "M184 -30 C160 -26 140 -30 126 -42 C140 -14 164 -6 188 -10Z", "M188 14 C172 14 160 10 152 2 C158 22 170 32 190 34Z", "M96 -138 C92 -124 86 -116 76 -110 C92 -112 104 -120 110 -132Z");
      oval(g, 36, 4, 50, 40, "#fff0c4");
    });
    fill(g, STRIPE, "M0 -156 C-10 -130 -10 -108 0 -88 C10 -108 10 -130 0 -156Z");
    stare(g);
    put(g, 0, 10, 1, 0, smile());
    fill(g, "#d4606a", "M-22 -26 C-10 -34 10 -34 22 -26 C18 -8 8 -2 0 4 C-8 -2 -18 -8 -22 -26Z");
    trace(g, "#7e3446", 5, "M0 2 V24");
  });
};
/** 262 x 330, facing left. The White Rabbit, late, with his watch before his eyes. */
export const RABBIT: P = [262, 330];
export const rabbit: Draw = (g) => {
  const white = down(g, 20, 320, "#fffdf6", "#ece4ee", "#a698bd");
  // Ears blown back
  fill(g, "#cfc3d8", "M150 84 C176 30 214 10 246 22 C246 60 206 100 168 112Z");
  fill(g, "#e58f98", "M168 82 C190 48 212 32 234 34 C228 62 200 86 176 96Z");
  fill(g, white, "M122 74 C126 26 154 -2 190 4 C196 44 178 86 150 104Z");
  fill(g, "#f4a4a6", "M138 72 C142 40 160 20 180 18 C180 46 168 74 150 90Z");
  // Legs in full stride
  limb(g, [[164, 240], [204, 246], [206, 286]], 34, "#c4b8d2");
  limb(g, [[206, 284], [226, 304], [246, 280]], 18, "#c4b8d2");
  limb(g, [[126, 246], [84, 238], [70, 280]], 38, "#efe8f0");
  limb(g, [[72, 286], [48, 304], [22, 296]], 20, "#fffdf6");
  oval(g, 190, 224, 24, 22, "#fffdf6");
  oval(g, 194, 230, 18, 16, "#d8cde0");
  // Waistcoat over a round belly
  fill(g, white, "M112 132 C84 160 80 230 104 262 C130 280 178 272 188 236 C194 194 184 152 160 128Z");
  const vest = "M108 136 C90 160 84 206 96 246 L112 262 L128 244 C150 254 176 250 188 232 C194 194 184 154 160 130 C146 146 124 150 108 136Z";
  fill(g, down(g, 130, 262, "#4fc0ac", "#1f8a8c", "#14506a"), vest);
  within(g, vest, () => {
    for (let i = 0; i < 6; i++) trace(g, "#f7cf6a", 2.6, `M${132 + i * 13} 130 C${142 + i * 13} 170 ${142 + i * 12} 210 ${134 + i * 11} 262`);
    trace(g, "#0f3a50", 5, "M116 148 C104 180 104 220 114 258");
  });
  for (let i = 0; i < 4; i++) oval(g, 104 - (i % 3) * 1.4, 170 + i * 21, 5, 5, "#ffe08a");
  limb(g, [[164, 160], [206, 176], [226, 148]], 22, "#d6cbe0");
  oval(g, 228, 142, 13, 12, "#efe8f0");
  // Head
  oval(g, 116, 104, 50, 44, white);
  oval(g, 82, 116, 32, 26, "#fffdf6");
  oval(g, 130, 122, 20, 13, "#f3b9b9");
  oval(g, 56, 108, 9, 7, "#e2647a");
  trace(g, "#7c5470", 4, "M58 116 C62 128 74 132 86 128");
  fill(g, "#ffffff", "M60 122 L62 138 L74 138 L76 126Z");
  oval(g, 104, 92, 22, 23, "#4a1c34");
  oval(g, 103, 92, 18.5, 19.5, "#fffaf6");
  oval(g, 97, 95, 11, 13, "#c4244a");
  oval(g, 95, 97, 6.4, 8.4, "#1e0612");
  oval(g, 101, 89, 4.4, 4.6, "#ffffff");
  trace(g, "#5a2338", 5, "M84 74 C96 62 112 62 122 70");
  fill(g, "#f0573f", "M128 144 C112 130 98 132 90 140 C94 156 110 160 126 152Z", "M128 144 C144 130 162 132 168 142 C162 158 146 160 130 152Z");
  oval(g, 128, 148, 8, 8, "#ffc36a");
  // The watch, and its chain
  trace(g, "#ffd45a", 4, "M46 196 C60 236 84 236 100 206");
  limb(g, [[112, 176], [86, 210], [54, 188]], 23, "#fffdf6");
  watch(g, 34, 160, 32, 10);
  oval(g, 52, 184, 14, 12, "#fffdf6");
};

/** A pocket watch that shows a whole hour. */
const watch = (g: G, x: number, y: number, r: number, hour: number) => {
  const a = (hour / 6) * Math.PI;
  oval(g, x, y - r * 1.16, r * 0.26, r * 0.26, "#c98a2b");
  oval(g, x, y, r, r, down(g, y - r, y + r, "#ffe9a0", "#f0b43c", "#9a5f1e"));
  oval(g, x, y, r * 0.78, r * 0.78, "#fffaf0");
  for (let i = 0; i < 12; i++) oval(g, x + Math.sin(i * 0.5236) * r * 0.62, y - Math.cos(i * 0.5236) * r * 0.62, r * (i % 3 ? 0.05 : 0.09), r * (i % 3 ? 0.05 : 0.09), "#33203f");
  trace(g, "#33203f", r * 0.13, `M${x} ${y} V${y - r * 0.56}`, `M${x} ${y} L${x + Math.sin(a) * r * 0.38} ${y - Math.cos(a) * r * 0.38}`);
};

const PORCELAIN = ["#fffdf2", "#e2ddec", "#9d94bd"] as const;

/** A cup and saucer around 0, 0, and 60 wide. */
const cup: Draw = (g) => {
  oval(g, 0, 21, 33, 8, "#c9bfdc");
  oval(g, 0, 18, 30, 6, "#fffdf2");
  trace(g, "#e2ddec", 5, "M20 -10 C38 -14 38 10 16 10");
  fill(g, down(g, -18, 20, ...PORCELAIN), "M-24 -16 H24 C24 8 14 18 0 19 C-14 18 -24 8 -24 -16Z");
  trace(g, "#3f86d0", 4, "M-22 -6 Q0 2 22 -6");
  oval(g, 0, -16, 24, 6, "#fffdf2");
  oval(g, 0, -15, 19, 4, "#b2622c");
};
/** 190 x 150, its spout to the left. */
const teapot: Draw = (g) => {
  trace(g, "#c9bfdc", 13, "M144 58 C192 46 196 112 140 112");
  fill(g, "#e2ddec", "M56 110 C24 104 32 66 8 54 L20 40 C46 52 44 76 66 76Z");
  fill(g, down(g, 36, 142, ...PORCELAIN), "M96 38 C140 38 156 70 152 96 C148 130 126 140 96 140 C66 140 46 130 44 96 C42 70 54 38 96 38Z");
  fill(g, "#e2ddec", "M66 44 C70 26 122 26 128 44Z");
  oval(g, 97, 22, 9, 9, "#e5505a");
  trace(g, "#3f86d0", 5, "M50 78 Q98 94 148 78", "M52 116 Q98 132 146 116");
  put(g, 98, 90, 0.32, 0, pip("heart", "#e5505a"));
};

/** A sign of the pack, 100 wide around 0, 0. */
const pip =
  (suit: Suit, c: string): Draw =>
  (g) => {
    if (suit === "diamond") return fill(g, c, "M0 -54 L40 0 L0 54 L-40 0Z");
    if (suit === "club") {
      for (const [x, y] of [[0, -24], [-26, 14], [26, 14]]) oval(g, x, y, 25, 25, c);
      return fill(g, c, "M-5 0 H5 L18 52 H-18Z");
    }
    const heart = "M0 50 C-20 24 -52 6 -50 -22 C-48 -52 -10 -54 0 -24 C10 -54 48 -52 50 -22 C52 6 20 24 0 50Z";
    if (suit === "heart") return fill(g, c, heart);
    put(g, 0, -6, 0.94, Math.PI, (g) => fill(g, c, heart));
    fill(g, c, "M-4 4 H4 L17 54 H-17Z");
  };
type Suit = "heart" | "spade" | "diamond" | "club";
/** 100 x 140. */
const card =
  (suit: Suit, back = false): Draw =>
  (g) => {
    const c = suit === "heart" || suit === "diamond" ? "#d81f3c" : "#2b1b40";
    const edge = "M14 4 H86 Q96 4 96 14 V126 Q96 136 86 136 H14 Q4 136 4 126 V14 Q4 4 14 4Z";
    fill(g, down(g, 0, 140, "#fffcee", "#eadcc8"), edge);
    if (back) {
      fill(g, "#b3243f", "M14 14 H86 V126 H14Z");
      for (let i = 0; i < 6; i++) trace(g, "#ffd98a", 4, `M14 ${14 + i * 20} L86 ${34 + i * 16}`, `M86 ${14 + i * 20} L14 ${34 + i * 16}`);
      return;
    }
    put(g, 50, 70, 0.56, 0, pip(suit, c));
    put(g, 19, 22, 0.19, 0, pip(suit, c));
    put(g, 81, 118, 0.19, Math.PI, pip(suit, c));
  };

/** 320 x 590. The Hatter, holding up a watch that always says six. */
const HATTER: P = [320, 590];
const hatter: Draw = (g) => {
  // Checked trousers, long shoes
  limb(g, [[116, 440], [108, 548]], 42, "#d9b25a");
  limb(g, [[172, 440], [182, 548]], 42, "#b88a3e");
  for (let i = 0; i < 6; i++) trace(g, "#7a3a4a", 4, `M88 ${452 + i * 17} H134`, `M154 ${452 + i * 17} H202`);
  fill(g, "#3a1a30", "M58 582 C58 558 92 548 132 552 V584Z", "M156 584 C156 558 186 548 206 552 C232 558 244 568 246 584Z");
  // A coat with great lapels
  const coat = "M98 252 C62 276 48 380 42 484 C100 508 194 508 246 482 C240 380 226 280 186 252Z";
  fill(g, down(g, 246, 500, "#48b0b4", "#23708c", "#163c62"), coat);
  within(g, coat, () => {
    for (let i = 0; i < 9; i++) trace(g, "#5fc6c0", 2.4, `M${40 + i * 26} 250 V510`);
    for (let i = 0; i < 9; i++) trace(g, "#174a6c", 3, `M30 ${280 + i * 26} H250`);
  });
  fill(g, down(g, 250, 400, "#ffd76e", "#d9872f"), "M116 250 L144 400 L170 250Z");
  for (let i = 0; i < 4; i++) oval(g, 144, 292 + i * 24, 5, 5, "#7a2440");
  fill(g, "#123a58", "M112 246 L142 398 L96 330 L104 312 L82 300Z", "M174 246 L146 398 L194 330 L186 312 L206 300Z");
  // Head: a long nose, round eyes, and hair that never met a comb
  for (const [x, y, r] of [[82, 176, 20], [76, 200, 19], [90, 220, 17], [196, 174, 21], [206, 198, 20], [194, 220, 17]]) {
    oval(g, x, y, r, r * 0.9, "#e9dcc6");
    oval(g, x + 5, y + 6, r * 0.6, r * 0.5, "#b8a3a4");
  }
  oval(g, 142, 186, 54, 58, down(g, 130, 244, "#fbd2a4", "#f0b483", "#cf8462"));
  for (const x of [104, 182]) oval(g, x, 204, 13, 10, "#ee8468");
  for (const [x, y] of [[118, 170], [164, 168]] as const) {
    oval(g, x, y, 18, 19, "#5a2a38");
    oval(g, x, y, 15.5, 16.5, "#fffaf0");
    oval(g, x + 3, y + 1, 7, 8, "#1f7f6e");
    oval(g, x + 4, y + 1, 4, 5, "#140a1a");
    oval(g, x + 1, y - 4, 3, 3, "#ffffff");
  }
  trace(g, "#c9b7a6", 8, "M96 146 Q114 132 134 144", "M150 142 Q168 126 188 142");
  fill(g, down(g, 170, 214, "#f7b88a", "#e07a5c"), "M134 172 C120 188 108 200 116 210 C126 220 150 218 156 206 C158 196 150 184 148 172Z");
  fill(g, "#6a1a2a", "M106 218 C124 230 162 230 182 214 C178 246 116 250 106 218Z");
  fill(g, "#fffaf0", "M112 221 C128 230 158 230 176 218 L174 227 C156 236 130 238 114 229Z");
  trace(g, "#6a1a2a", 2.6, "M132 226 V236", "M146 227 V237", "M160 224 V234");
  // A spotted bow
  fill(g, "#f2683f", "M144 258 L92 236 C84 256 86 278 96 288Z", "M144 258 L196 236 C204 256 202 278 192 288Z");
  for (const [x, y] of [[104, 252], [104, 272], [122, 260], [184, 252], [184, 272], [166, 260]]) oval(g, x, y, 5, 5, "#fff2c8");
  oval(g, 144, 260, 11, 11, "#c23f33");
  // Tall, crooked, and still for sale
  put(g, 140, 136, 1, -0.1, (g) => {
    const crown = "M-52 0 C-52 -46 -70 -84 -78 -120 C-34 -134 40 -134 82 -118 C72 -82 54 -46 54 0Z";
    fill(g, down(g, -128, 0, "#a8487a", "#6f2a5e", "#421a46"), crown);
    within(g, crown, () => {
      trace(g, "#c9689a", 9, "M-46 -118 C-40 -80 -32 -40 -34 -20");
      fill(g, "#ffcb52", "M-90 -40 C-40 -24 40 -24 90 -42 V-14 C40 4 -40 4 -90 -12Z");
    });
    oval(g, 2, -120, 80, 11, "#c9689a");
    oval(g, 0, 0, 92, 15, "#4f1f50");
    oval(g, 0, -5, 88, 12, "#8d3a72");
    fill(g, "#6f2a5e", "M-54 -10 C-30 -2 30 -2 54 -10 L54 -16 H-54Z");
    put(g, 44, -44, 1, 0.16, (g) => {
      fill(g, "#fff6dc", "M-22 -19 H26 V19 H-22Z");
      g.fillStyle = "#5a1f3c";
      g.font = "bold 20px Georgia, serif";
      g.textAlign = "center";
      g.fillText("10/6", 2, 7);
    });
  });
  // One hand has the tea, the other has the time
  limb(g, [[84, 288], [28, 340], [72, 372]], 36, "#2c86a0");
  limb(g, [[72, 370], [88, 366]], 24, "#fff6e2");
  oval(g, 100, 360, 15, 13, "#f0b483");
  put(g, 122, 344, 0.9, 0.1, cup);
  limb(g, [[204, 286], [262, 300], [274, 248]], 36, "#1f6484");
  limb(g, [[274, 246], [276, 236]], 25, "#fff6e2");
  oval(g, 277, 222, 15, 14, "#f0b483");
  watch(g, 274, 172, 42, 6);
};

/** 250 x 560. The March Hare, with straw around his head. */
const HARE: P = [250, 560];
const hare: Draw = (g) => {
  const fur = down(g, 130, 300, "#e0a566", "#b06c3e", "#6f3d30");
  // One ear up, one ear broken
  fill(g, "#b06c3e", "M88 146 C54 100 48 36 74 4 C104 34 118 96 118 144Z");
  fill(g, "#ecae92", "M92 132 C72 94 66 48 76 26 C94 52 104 96 106 134Z");
  fill(g, "#9a5a38", "M132 146 C130 96 146 58 178 40 C214 26 240 58 240 96 C216 74 196 76 184 90 C172 108 164 130 160 148Z");
  fill(g, "#dd957e", "M144 136 C146 100 158 72 180 58 C200 50 216 58 224 68 C202 62 184 74 174 88 C164 104 156 122 152 138Z");
  // Trousers and long feet
  limb(g, [[96, 430], [88, 520]], 38, "#6a4a78");
  limb(g, [[150, 430], [160, 520]], 38, "#553a66");
  fill(g, "#c98a56", "M30 552 C30 530 70 520 108 524 V554Z", "M134 554 C136 528 170 520 190 526 C214 532 224 540 224 554Z");
  const coat = "M82 252 C52 280 42 380 38 456 C90 478 166 478 214 454 C208 370 196 284 162 252Z";
  fill(g, down(g, 250, 470, "#a9bf58", "#5f8a42", "#2c5240"), coat);
  within(g, coat, () => {
    trace(g, "#3a6340", 6, "M122 300 V480", "M70 300 C62 360 60 420 60 470", "M182 300 C190 360 192 420 194 470");
  });
  fill(g, "#fff2d0", "M92 246 C96 286 112 306 124 322 C136 304 152 284 156 246Z");
  for (const [x, y] of [[112, 270], [134, 266], [124, 290]]) oval(g, x, y, 5, 5, "#d9484e");
  // A narrow face with two eyes that disagree
  oval(g, 122, 196, 54, 60, fur);
  oval(g, 122, 226, 38, 29, "#f6dcb2");
  for (const [x, y, u, v] of [[98, 176, -5, -3], [148, 174, 5, 4]] as const) {
    oval(g, x, y, 20, 22, "#4a2230");
    oval(g, x, y, 17, 19, "#fffaf0");
    oval(g, x + u, y + v, 7.4, 8.6, "#c9641c");
    oval(g, x + u, y + v, 4.4, 5.6, "#140a1a");
    oval(g, x + u - 3, y + v - 4, 2.6, 2.6, "#ffffff");
  }
  trace(g, "#5f3226", 6, "M76 150 L104 146", "M136 142 L166 154");
  fill(g, "#d85c64", "M110 206 C116 200 128 200 134 206 C132 216 126 218 122 222 C118 218 112 216 110 206Z");
  fill(g, "#6a1a2a", "M96 230 C112 236 134 236 150 228 C146 256 104 260 96 230Z");
  fill(g, "#fffdf2", "M112 233 L113 250 H122 L122 235Z", "M124 235 L124 250 H133 L135 233Z");
  trace(g, "#fff2d0", 2.6, "M90 220 L50 212", "M90 228 L52 232", "M156 218 L198 208", "M156 226 L198 230");
  // Straw
  for (let i = 0; i < 9; i++) limb(g, [[66 + i * 13, 152 - Math.sin((i / 8) * Math.PI) * 16], [82 + i * 13, 138 - Math.sin((i / 8) * Math.PI) * 16 + (i % 2) * 16]], 5.4, i % 2 ? "#ffe08a" : "#d99a2b");
  for (const d of ["M66 150 L38 136", "M72 144 L52 118", "M176 144 L204 126", "M180 152 L212 150"]) trace(g, "#ffd45a", 4.4, d);
  // He offers tea, from an empty cup
  limb(g, [[176, 292], [226, 336], [186, 366]], 34, "#7ea24a");
  oval(g, 176, 366, 16, 14, "#e0a566");
  limb(g, [[72, 294], [22, 340], [44, 386]], 34, "#5f8a42");
  oval(g, 52, 392, 16, 14, "#c98a56");
  put(g, 158, 346, 0.95, -0.24, cup);
};

/** 232 x 150. The Dormouse, asleep. */
const DORMOUSE: P = [232, 150];
const dormouse: Draw = (g) => {
  trace(g, "#7c4630", 25, "M180 120 C226 112 222 52 184 52");
  trace(g, "#c98648", 13, "M182 118 C218 108 214 58 186 54");
  oval(g, 130, 96, 74, 48, down(g, 48, 144, "#f7c274", "#cf8a42", "#8a4c34"));
  oval(g, 40, 62, 20, 21, "#b06a3c");
  oval(g, 40, 63, 13, 14, "#f0a08c");
  oval(g, 98, 54, 21, 22, "#cf8a42");
  oval(g, 98, 56, 14, 15, "#f7b49c");
  oval(g, 68, 94, 52, 45, down(g, 50, 138, "#ffd48a", "#e5a052", "#b56c3c"));
  oval(g, 62, 112, 32, 22, "#ffeac0");
  trace(g, "#4a2230", 5, "M32 90 Q42 101 53 92", "M74 90 Q86 100 97 88");
  for (const x of [32, 100]) oval(g, x, 108, 9, 6.5, "#ef8a72");
  oval(g, 60, 106, 6.5, 5, "#c23f4e");
  trace(g, "#7a3a34", 3.4, "M60 112 Q58 121 50 120", "M60 112 Q64 121 72 119");
  oval(g, 40, 136, 19, 10, "#ffd48a");
  oval(g, 88, 138, 19, 10, "#f0b45e");
};

/** 380 x 570, facing left. The Queen of Hearts, giving her only order. */
const QUEEN: P = [380, 570];
export const queen: Draw = (g) => {
  // A dark hood behind the head
  fill(g, down(g, 60, 300, "#5a1a44", "#2c1030"), "M222 66 C150 60 142 140 146 210 C150 246 170 262 184 270 H268 C300 246 306 200 304 150 C302 92 276 66 222 66Z");
  // The far arm, on her hip
  limb(g, [[290, 288], [364, 330], [306, 386]], 50, "#a3152f");
  limb(g, [[290, 288], [360, 328], [312, 380]], 26, "#d52c42");
  oval(g, 300, 388, 18, 16, "#e88f74");
  const gown = "M170 262 C130 320 60 450 30 552 C130 576 280 576 372 550 C352 450 320 330 284 262Z";
  fill(g, down(g, 260, 568, "#f5493f", "#c4183a", "#74102f"), gown);
  within(g, gown, () => {
    trace(g, "#7d0f30", 9, "M168 330 C130 400 100 480 86 570", "M296 330 C322 400 338 480 344 570", "M150 330 C110 400 72 470 52 560");
    trace(g, "#ff8a62", 6, "M160 330 C116 408 86 480 70 566", "M308 340 C330 410 346 480 356 560");
    // The front of her gown is a playing card
    fill(g, "#fff4dc", "M190 262 H266 L306 580 H140Z");
    for (let i = 0; i < 3; i++) put(g, 228 - i * 2, 338 + i * 82, 0.44 + i * 0.13, 0, pip("heart", "#d81f3c"));
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) fill(g, i % 2 ? "#ffcb52" : "#2c1030", `M${228 + d * (40 + i * 4.9)} ${262 + i * 36} H${228 + d * (55 + i * 6)} V${298 + i * 36} H${228 + d * (44 + i * 4.9)}Z`);
    trace(g, "#ffcb52", 15, "M20 548 C130 572 280 572 380 546");
    trace(g, "#2c1030", 4, "M24 534 C130 558 280 558 376 532");
  });
  // The arm that points
  limb(g, [[176, 286], [120, 296], [72, 262]], 52, "#c4183a");
  limb(g, [[172, 278], [120, 286], [78, 256]], 24, "#f5493f");
  for (const [x, y] of [[150, 292], [118, 288], [92, 272]]) trace(g, "#ffcb52", 6, `M${x - 6} ${y - 22} L${x + 4} ${y + 24}`);
  limb(g, [[80, 264], [72, 258]], 42, "#fff4dc");
  oval(g, 56, 248, 19, 17, "#f2a07e", 0.4);
  limb(g, [[50, 240], [9, 212]], 14, "#f2a07e");
  trace(g, "#b8584c", 3.4, "M44 254 L56 262", "M50 248 L62 256");
  // Ermine at her neck
  for (let i = 0; i < 9; i++) oval(g, 156 + i * 17.6, 262 + Math.sin((i / 8) * Math.PI) * 22, 17, 15, i % 2 ? "#fffaf0" : "#e6dcea");
  for (let i = 0; i < 5; i++) trace(g, "#2c1030", 5, `M${174 + i * 26} ${272 + Math.sin(((i + 1) / 6) * Math.PI) * 18} v9`);
  // A face as red as the paint
  oval(g, 222, 172, 70, 76, down(g, 96, 250, "#f7a884", "#ee7b62", "#cc4a48"));
  oval(g, 220, 226, 52, 30, "#e5705c");
  for (const x of [172, 272]) oval(g, x, 186, 18, 15, "#df4038");
  for (const d of [-1, 1]) {
    const x = 222 + d * 30;
    oval(g, x, 154, 20, 17, "#5a1428");
    oval(g, x, 155, 17, 14, "#fffaf0");
    oval(g, x - 6, 157, 7, 8, "#1a0a1a");
    oval(g, x - 8, 153, 2.6, 2.6, "#ffffff");
    fill(g, "#f7a884", `M${222 + d * 6} 158 L${222 + d * 54} 138 V122 H${222 + d * 6}Z`);
    limb(g, [[222 + d * 8, 146], [222 + d * 34, 138], [222 + d * 56, 116]], 11, "#2c1030");
    trace(g, "#a8323a", 3.4, `M${222 + d * 18} 172 Q${222 + d * 32} 180 ${222 + d * 46} 172`);
  }
  trace(g, "#a8323a", 4, "M214 118 L216 134", "M230 118 L228 134");
  fill(g, "#dd4e44", "M214 158 C204 176 200 188 210 192 C218 196 228 196 236 191 C244 186 238 174 230 158Z");
  // “Off with their heads!”
  const mouth = "M180 206 C200 194 244 194 264 206 C268 244 244 262 222 262 C200 262 176 244 180 206Z";
  fill(g, "#4a0c1c", mouth);
  within(g, mouth, () => {
    oval(g, 222, 256, 27, 18, "#e2606a");
    fill(g, "#fffdf2", "M176 196 H268 V212 C244 218 200 218 176 212Z");
    trace(g, "#4a0c1c", 3, "M200 198 V216", "M215 198 V218", "M230 198 V218", "M245 198 V216");
  });
  trace(g, "#8a1428", 6, mouth);
  // Hair in tight coils, and the crown
  for (const x of [148, 296]) for (let i = 0; i < 3; i++) {
    oval(g, x, 134 + i * 27, 16, 15, "#2c1030");
    oval(g, x - 3, 130 + i * 27, 8, 6, "#6a3a5c");
  }
  const crown = "M150 108 L134 34 L176 70 L194 16 L222 60 L250 16 L268 70 L310 34 L294 108 C250 92 194 92 150 108Z";
  fill(g, down(g, 16, 108, "#fff0a8", "#ffc63c", "#c07a1e"), crown);
  trace(g, "#fff6cc", 4, "M156 98 C196 84 248 84 288 98");
  for (const [x, y] of [[134, 32], [194, 14], [250, 14], [310, 32]]) oval(g, x, y, 9, 9, "#fff6e2");
  put(g, 222, 80, 0.3, 0, pip("heart", "#d81f3c"));
  for (const x of [178, 266]) oval(g, x, 88, 6.5, 6.5, "#2f9fb0");
};

/** 200 x 350, facing left. A flamingo that did not ask to be a mallet. */
export const FLAMINGO: P = [200, 350];
export const flamingo: Draw = (g) => {
  trace(g, "#c2566a", 8, "M126 214 L122 338 L100 344");
  trace(g, "#e8808a", 8, "M106 214 L110 276 L98 338 L74 342");
  fill(g, "#d8506e", "M130 160 C176 160 196 186 196 216 C168 214 150 222 130 224Z");
  oval(g, 116, 188, 60, 38, down(g, 150, 226, "#ffc2b4", "#f7808a", "#c9486c"), 0.12);
  trace(g, "#ff9a98", 24, "M76 178 C16 160 26 92 76 92 C126 92 118 30 76 34");
  trace(g, "#ffd0c0", 8, "M72 172 C24 156 32 100 76 98 C128 92 122 34 80 30");
  trace(g, "#d8506e", 6, "M96 176 C120 170 148 180 164 198", "M88 192 C112 188 136 198 150 212");
  oval(g, 70, 38, 25, 20, "#ff9a98");
  fill(g, "#ffe6cc", "M56 28 C34 32 22 48 24 62 C36 58 50 58 60 52Z");
  fill(g, "#2c1030", "M34 44 C22 52 18 66 28 80 C32 68 42 62 48 56Z");
  oval(g, 71, 32, 8.5, 8.5, "#fffaf0");
  oval(g, 69, 34, 4.6, 5.4, "#1a0a1a");
  trace(g, "#a8324a", 4, "M60 20 L82 24");
};

/** 180 x 300, facing right. A gardener, who is the five of spades, with his wet brush. */
const GARDENER: P = [180, 300];
const gardener: Draw = (g) => {
  limb(g, [[66, 226], [58, 284]], 15, "#2b1b40");
  limb(g, [[98, 226], [108, 284]], 15, "#2b1b40");
  limb(g, [[56, 290], [72, 290]], 13, "#7a2440");
  limb(g, [[106, 290], [124, 290]], 13, "#7a2440");
  limb(g, [[40, 124], [6, 152], [24, 190]], 14, "#d9c8c4");
  put(g, 82, 158, 1, -0.05, (g) => {
    fill(g, down(g, -72, 76, "#fffcee", "#dccfd2"), "M-46 -72 H46 Q54 -72 54 -64 V66 Q54 74 46 74 H-46 Q-54 74 -54 66 V-64 Q-54 -72 -46 -72Z");
    for (const [x, y] of [[-28, -44], [28, -44], [0, 0], [-28, 44], [28, 44]]) put(g, x, y, 0.3, 0, pip("spade", "#2b1b40"));
  });
  oval(g, 88, 54, 31, 32, "#f7cfa6");
  oval(g, 100, 66, 9, 7, "#f0967e");
  for (const x of [84, 106]) {
    oval(g, x, 50, 7.4, 9, "#fffaf0");
    oval(g, x + 2, 49, 4.4, 6, "#1a0a1a");
  }
  trace(g, "#5a2a38", 4, "M76 38 L88 34", "M100 34 L112 40");
  oval(g, 96, 75, 5, 6, "#7a2440");
  oval(g, 118, 58, 7, 6, "#e88f74");
  fill(g, "#2b1b40", "M52 48 C46 10 118 -4 122 34 C100 26 80 28 52 48Z");
  limb(g, [[126, 126], [160, 128], [156, 80]], 14, "#fffcee");
  oval(g, 156, 76, 10, 10, "#f7cfa6");
  limb(g, [[158, 92], [150, 40]], 6, "#c98a4a");
  fill(g, "#e2202f", "M138 40 C136 22 142 10 150 2 C160 12 164 24 162 38Z");
  fill(g, "#7c8ba8", "M8 186 H46 L42 220 H12Z");
  oval(g, 27, 186, 19, 6, "#e2202f");
};

/** 170 x 290. */
const BOTTLE: P = [170, 290];
export const bottle: Draw = (g) => {
  const glass = "M62 52 H108 V98 C108 112 156 118 156 158 V262 Q156 284 134 284 H36 Q14 284 14 262 V158 C14 118 62 112 62 98Z";
  fill(g, down(g, 50, 284, "#d9fff4", "#6fd0cf", "#2b8aa8", "#1b4f86"), glass);
  within(g, glass, () => {
    fill(g, down(g, 150, 284, "#ff9ac0", "#d4487e", "#8a2360"), "M0 156 C50 146 110 168 170 152 V290 H0Z");
    trace(g, "#ffd3e4", 5, "M14 156 C54 146 112 168 156 154");
    trace(g, "#f2fffb", 9, "M32 146 C26 180 28 220 30 258");
  });
  fill(g, "#e2fff8", "M54 44 H116 V62 H54Z");
  fill(g, down(g, 2, 46, "#e0a45c", "#9a5a30"), "M64 8 Q85 0 106 8 L102 46 H68Z");
  put(g, 85, 210, 1, -0.06, (g) => {
    fill(g, "#fff8e0", "M-62 -44 H62 V48 H-62Z");
    g.fillStyle = "#4a1640";
    g.textAlign = "center";
    g.font = "bold 34px Georgia, serif";
    g.fillText("DRINK", 0, -7);
    g.fillText("ME", 0, 34);
  });
};

/** 150 x 130. It says EAT ME in currants, for whoever comes close enough. */
const CAKE: P = [150, 130];
const cake: Draw = (g) => {
  oval(g, 75, 116, 72, 12, "#e2ddec");
  fill(g, down(g, 40, 118, "#ffe2a4", "#e09a4a", "#a8602c"), "M14 50 V100 C20 122 130 122 136 100 V50Z");
  trace(g, "#fff3d0", 7, "M16 82 C40 98 110 98 134 82");
  fill(g, down(g, 20, 84, "#ffd3e4", "#ff86b0", "#d4487e"), "M8 48 C10 18 140 18 142 48 C142 66 130 78 122 66 C114 88 98 84 92 70 C84 92 62 90 58 72 C48 88 30 82 28 66 C20 74 8 64 8 48Z");
  for (const [x, y] of [[44, 42], [62, 36], [82, 36], [102, 42], [54, 54], [76, 56], [96, 54]] as P[]) oval(g, x, y, 4, 4, "#4a1640");
  oval(g, 75, 18, 11, 11, "#e5203c");
};

/** 190 x 140. A book that has come open, and a map nobody has folded again. */
const BOOKS: P = [190, 140];
const books: Draw = (g) => {
  fill(g, "#7a2438", "M6 34 L92 52 L178 26 L186 104 L96 134 L10 112Z");
  fill(g, down(g, 20, 124, "#fffaf0", "#e8d6b0"), "M14 28 C40 18 74 26 93 46 C112 22 148 12 172 22 L178 94 C150 88 118 100 96 122 C72 102 42 98 18 104Z");
  trace(g, "#9d7f6a", 4, "M93 48 L96 120", "M28 44 C48 40 68 46 82 56", "M29 60 C49 56 69 62 83 72", "M30 76 C50 72 70 78 84 88");
  fill(g, "#7fc4d8", "M108 54 C126 38 150 32 166 36 L169 82 C150 80 128 86 112 98Z");
  fill(g, "#7aa860", "M120 58 C132 46 146 52 142 62 C138 72 124 76 120 70Z", "M150 62 C160 56 166 64 162 74 C156 80 148 72 150 62Z");
};
/** 90 x 120. The label says orange marmalade. It is empty. */
const JAR: P = [90, 120];
const jar: Draw = (g) => {
  fill(g, down(g, 22, 118, "#ffe9b0", "#f6a13a", "#b8561c"), "M14 30 H76 C86 40 86 52 84 62 V104 Q82 116 70 116 H20 Q8 116 6 104 V62 C4 52 4 40 14 30Z");
  fill(g, "#d81f3c", "M14 8 H76 Q82 8 82 16 V30 H8 V16 Q8 8 14 8Z");
  fill(g, "#fffaf0", "M10 58 H80 V94 H10Z");
  oval(g, 45, 76, 12, 12, "#f0842c");
  trace(g, "#fff6dc", 5, "M18 40 V50");
};

/** 320 x 400. A signpost with an answer for everybody. */
const SIGNPOST: P = [320, 400];
const signpost: Draw = (g) => {
  fill(g, across(g, 146, 176, "#c98a5a", "#5a3030"), "M146 14 L161 0 L176 14 V400 H146Z");
  const board = (y: number, turn: number, c: string, dark: string, mirror: boolean) =>
    put(g, 161, y, 1, turn, (g) => {
      fill(g, down(g, -26, 28, c, dark), "M-60 -24 H96 L134 2 L96 28 H-60Z");
      trace(g, "#fff3d0", 6, "M-38 2 H78", "M58 -12 L80 2 L58 16");
    }, mirror);
  board(62, -0.1, "#ff9ac0", "#b83a72", false);
  board(126, 0.08, "#ffd86a", "#c0762a", true);
  board(190, 0.14, "#8fe0d0", "#2f8a94", false);
  board(254, -0.12, "#c6a8f0", "#6a48a8", true);
};

/** 130 x 96, facing left. A hedgehog that has just been a croquet ball. */
const HEDGEHOG: P = [130, 96];
const hedgehog: Draw = (g) => {
  for (let i = 0; i < 26; i++) {
    const a = -2.9 + i * 0.128;
    const [x, y] = [74 + Math.cos(a) * 34, 58 + Math.sin(a) * 30];
    trace(g, i % 2 ? "#5a3a2c" : "#e0b078", 6, `M${x} ${y} L${x + Math.cos(a) * 22} ${y + Math.sin(a) * 22}`);
  }
  oval(g, 76, 60, 42, 32, down(g, 28, 92, "#a87048", "#5a3428"));
  fill(g, "#f7d6a8", "M52 44 C30 44 8 62 4 74 C16 90 46 92 58 84Z");
  oval(g, 6, 73, 6, 6, "#2b1420");
  oval(g, 34, 62, 5, 6, "#2b1420");
  oval(g, 32.5, 60, 1.8, 1.8, "#ffffff");
  for (const x of [48, 68, 92]) oval(g, x, 91, 9, 5, "#f0b98a");
};

/** 240 x 120. The Queen's jam tarts. */
const TARTS: P = [240, 120];
const tarts: Draw = (g) => {
  oval(g, 120, 98, 116, 18, "#9d94bd");
  oval(g, 120, 92, 114, 17, "#fffdf2");
  for (const [x, y] of [[62, 70], [178, 70], [120, 56]] as P[]) {
    fill(g, down(g, y - 14, y + 30, "#ffd98a", "#c07a2c"), `M${x - 46} ${y - 8} H${x + 46} L${x + 34} ${y + 28} H${x - 34}Z`);
    oval(g, x, y - 8, 46, 15, "#e8a850");
    oval(g, x, y - 9, 36, 10, "#d81f3c");
    oval(g, x - 10, y - 12, 9, 3, "#ff9aa8");
  }
};

/** 230 x 270. The time, which is always six o'clock. */
const SIX: P = [230, 270];
const six: Draw = (g) => watch(g, 115, 156, 106, 6);

/** 200 x 90. */
export const KEY: P = [200, 90];
export const key: Draw = (g) => {
  const metal = down(g, 8, 84, "#fff4b8", "#ffc83c", "#a8651c");
  g.fillStyle = metal;
  g.fill(new Path2D("M84 38 H186 Q194 38 194 46 V76 H178 V60 H168 V72 H152 V54 H84Z M50 4 C74 4 92 22 92 46 C92 70 74 86 50 86 C26 86 8 70 8 46 C8 22 26 4 50 4Z M50 68 C64 52 76 48 74 36 C72 24 56 24 50 36 C44 24 28 24 26 36 C24 48 36 52 50 68Z"), "evenodd");
  trace(g, "#fffbe0", 4, "M18 34 C24 18 38 11 52 12", "M100 43 H182");
};

/** 140 x 180. A door for nobody bigger than a mouse, open on a bright garden. */
const DOOR: P = [140, 180];
export const door: Draw = (g) => {
  fill(g, "#8a5038", "M4 180 V70 C4 26 32 4 65 4 C98 4 126 26 126 70 V180Z");
  const hole = "M20 180 V72 C20 38 40 20 65 20 C90 20 110 38 110 72 V180Z";
  fill(g, down(g, 20, 180, "#fffbe0", "#ffe58a", "#a8d86a", "#3f9a5a"), hole);
  within(g, hole, () => {
    fill(g, "#fff8d0", "M52 180 C60 150 70 130 66 112 C80 130 86 150 98 180Z");
    for (const [x, y, c] of [[38, 128, "#ff6f8a"], [50, 118, "#ffffff"], [98, 122, "#ff6f8a"], [88, 134, "#ffffff"], [42, 146, "#f7468a"], [104, 146, "#ffc83c"]] as const) oval(g, x, y, 8, 8, c);
  });
  fill(g, down(g, 30, 180, "#4f86b8", "#274a80"), "M110 180 V72 C110 54 104 40 98 34 L122 22 C136 40 138 60 138 76 V170Z");
  oval(g, 116, 112, 4.5, 4.5, "#ffe08a");
};

const NIGHT = "#1a0d2a";
const css = (c: RGB, k = 1) => `rgb(${c.map((v) => Math.round(v * k * 255)).join()})`;

/** Old wood: lines of writing that twist around a limb like the strands of a rope. */
function wood(s: Sheet, p: Bend[], c: Ramp, o: { part: number; z: number; twist?: number; light?: number }) {
  const line = through(p);
  let length = 0;
  for (let i = 1; i < p.length; i++) length += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  const steps = Math.round(length / 10.5);
  const twist = o.twist ?? 0.02;
  for (let i = 0; i < steps; i++) {
    const [x, y, w] = line(i / steps);
    const [u, v] = line((i + 0.6) / steps);
    const a = Math.atan2(v - y, u - x);
    const size = Math.min(24, 11 + w * 0.05);
    const around = Math.max(6, Math.round((w * 2.8) / size));
    for (let j = 0; j < around; j++) {
      const turn = (j / around) * Math.PI * 2 + i * twist + s.soft() * 0.12;
      const front = Math.cos(turn);
      if (front < -0.05) continue;
      const side = Math.sin(turn);
      const ridge = Math.sin(((j / around) * Math.PI * 2 + Math.sin(i * 0.05) * 0.3) * Math.max(3, Math.round(w / 34)));
      s.add({
        x: x - Math.sin(a) * side * w * 0.5,
        y: y + Math.cos(a) * side * w * 0.5,
        z: o.z + front * 0.05 + ridge * 0.02,
        size: size * s.range(0.9, 1.25),
        rot: a + Math.atan((w * 0.5 * front * twist) / 10.5) + s.soft() * 0.16,
        color: c(0.42 + side * (o.light ?? 0.3) + ridge * 0.2 + s.soft() * 0.12),
        part: o.part,
        sway: 0.03,
      });
    }
    for (let q = -w / 2 + 6; q < w / 2 - 4; q += 15) if (i % 2) s.add({ x: x - Math.sin(a) * q, y: y + Math.cos(a) * q, z: o.z - 0.1, size: 29, rot: a + s.soft() * 0.4, color: c(0.12 + s.soft() * 0.08), part: o.part, sway: 0.03 });
  }
}

const WELL: P = [330, 420];
/** Looking down the hole: one shelf that winds round and round to the bottom, full of books, jars and maps. */
const well =
  (s: Sheet): Draw =>
  (g) => {
    const mouth = "M165 6 C262 6 320 98 320 210 C320 326 258 412 165 412 C72 412 10 326 10 210 C10 98 68 6 165 6Z";
    const spot = (a: number, k = 1): P => {
      const r = Math.exp(-a * 0.066) * k;
      return [165 + (1 - r) * 10 + Math.cos(a) * 178 * r, 210 + (1 - r) * 44 + Math.sin(a) * 228 * r];
    };
    const inner = Math.exp(-Math.PI * 2 * 0.066);
    const wall = ramp("#160a26", "#341a42", "#5a3050");
    const piece = (a: number, b: number, from: number, to: number, c: string) => {
      g.beginPath();
      for (const [x, y] of [spot(a, from), spot((a + b) / 2, from), spot(b, from), spot(b, to), spot((a + b) / 2, to), spot(a, to)]) g.lineTo(x, y);
      g.fillStyle = c;
      g.fill();
    };
    within(g, mouth, () => {
      for (let a = -7; a < 36; ) {
        const deep = Math.min(1, Math.exp(-a * 0.05));
        const light = 0.34 + 0.56 * deep;
        const kind = s.r();
        const wide = kind < 0.74 ? s.range(0.09, 0.15) : kind < 0.88 ? 0.2 : 0.34;
        piece(a, a + wide + 0.02, 1.02, inner, css(wall(deep)));
        if (kind < 0.74) {
          piece(a + 0.01, a + wide, 0.97, s.range(0.72, 0.79), css(hex(s.pick(["#d8484a", "#eda83a", "#2f9aa4", "#f4e4be", "#8a58b0", "#e27a3c", "#5a8fd6"])), light));
          piece(a + 0.01, a + wide, 0.92, 0.89, css(hex("#fff0b8"), light));
        } else if (kind < 0.88) {
          piece(a + 0.02, a + wide - 0.02, 0.97, 0.8, css(hex("#ffc45a"), light));
          piece(a + 0.05, a + wide - 0.05, 0.8, 0.75, css(hex("#fff6e0"), light));
        } else {
          piece(a + 0.03, a + wide - 0.03, 0.95, 0.72, css(hex("#f4e0b0"), light));
          piece(a + 0.09, a + wide - 0.15, 0.89, 0.79, css(hex("#5f9a94"), light));
        }
        piece(a, a + wide + 0.02, 1.03, 0.97, css(hex("#ffb45e"), light));
        a += wide + 0.014;
      }
      const [x, y] = spot(36);
      const end = g.createRadialGradient(x, y, 2, x, y, 70);
      for (const [k, c] of [[0, "#fff6cc"], [0.3, "#ffc45a"], [1, "#d9703c00"]] as const) end.addColorStop(k, c);
      oval(g, x, y, 70, 84, end);
      // Alice falls here, and nobody sees what is behind her
      g.globalCompositeOperation = "destination-out";
      oval(g, 172, 238, 52, 74, "#000");
    });
  };

const TEA: P = [480, 330];
/** From the near end of the table, 0, to the far end, 1, and across it, with how large things are there. */
const place = (along: number, across: number): [x: number, y: number, k: number] => {
  const t = (along * 1.9) / (1 + along * 0.9);
  const k = 1 - t * 0.47;
  return [240 + (across - 0.5) * 420 * k - t * 14 + Math.sin(t * 6.6) * 24, 246 - t * 206, k];
};
/** The long table, crooked and laid for far too many. */
const table: Draw = (g) => {
  const walk = (across: number, back = false) => Array.from({ length: 21 }, (_, i) => place((back ? 20 - i : i) / 20, across));
  const line = (pts: [number, number, number][], drop = 0) => pts.map(([x, y]) => `${x} ${y + drop}`).join("L");
  // The cloth, with a long hem at our end
  const near = Array.from({ length: 13 }, (_, i) => place(0, i / 12));
  fill(g, down(g, 240, 330, "#8a68a8", "#684c8c", "#3f2f68"), `M${line(near)}L${near.slice().reverse().map(([x, y], i) => `${x} ${y + (i % 2 ? 82 : 66)}`).join("L")}Z`);
  near.forEach(([x, y], i) => i % 2 && trace(g, "#4f3a78", 5, `M${x} ${y + 12} V${y + 70}`));
  trace(g, "#ffcf6a", 6, `M${line(near, 46)}`);
  fill(g, down(g, 30, 250, "#f2b08a", "#c9849a", "#8f6aa8"), `M${line(walk(0))}L${line(walk(1, true))}Z`);
  trace(g, "#ffcf6a", 4, `M${line(walk(0.03))}`, `M${line(walk(0.97))}`);
};
/** Empty chairs, down both sides. */
const chairs: Draw = (g) => {
  for (const [a, d] of [[0.84, 1], [0.5, 1], [0.5, -1], [0.16, -1]] as const) {
    const [x, y, k] = place(a, d > 0 ? 1 : 0);
    put(g, x + d * 24 * k, y - 20 * k, k, d * 0.1, (g) => {
      fill(g, down(g, -110, 60, "#ffc46a", "#c9703f", "#6a2f44"), "M-34 60 V-70 C-34 -120 34 -120 34 -70 V60Z");
      fill(g, "#3a1d3c", "M-20 -26 V-68 C-20 -94 20 -94 20 -68 V-26Z", "M-20 60 V-6 H20 V60Z");
      fill(g, "#e8904f", "M-5 -92 H5 V-26 H-5Z");
    });
  }
};
/** What stands on it, and nobody ever washes. */
const service: Draw = (g) => {
  for (const [a, b, what] of [[0.62, 0.08, 2], [0.58, 0.88, 0], [0.42, 0.5, 1], [0.36, 0.2, 0], [0.26, 0.76, 2], [0.12, 0.5, 3], [0.09, 0.2, 0], [0.08, 0.87, 0]] as const) {
    const [x, y, k] = place(a, b);
    if (what === 0) put(g, x, y - 16 * k, 1.7 * k, 0, cup);
    if (what === 1) put(g, x - 104 * k, y - 136 * k, 1.08 * k, 0, teapot);
    if (what === 2) {
      oval(g, x, y, 24 * k, 8 * k, "#c98a2b");
      limb(g, [[x, y - 4 * k], [x, y - 60 * k]], 13 * k, "#ffe3a0");
      oval(g, x, y - 82 * k, 9 * k, 19 * k, "#fff2b0");
    }
    if (what === 3) {
      // A cake with cherries
      oval(g, x, y, 50, 14, "#8fb4dc");
      fill(g, down(g, y - 40, y, "#d88a4c", "#8f4a30"), `M${x - 36} ${y - 34} V${y - 6} C${x - 18} ${y + 6} ${x + 18} ${y + 6} ${x + 36} ${y - 6} V${y - 34}Z`);
      oval(g, x, y - 34, 36, 12, "#ffe6ea");
      for (const d of [-20, 0, 20]) oval(g, x + d, y - 39, 7, 7, "#e2202f");
    }
  }
};

/** A rose the size of a fist, around 0, 0. */
const rose =
  (paint: number): Draw =>
  (g) => {
    const [a, b, c] = paint > 0.5 ? ["#7a0c26", "#d81f34", "#ff6a55"] : ["#b98a9c", "#f2dfd8", "#fffdf4"];
    for (let i = 0; i < 5; i++) {
      const turn = i * 1.257 - 1.2;
      put(g, Math.cos(turn) * 12, Math.sin(turn) * 12, 1, turn, (g) => {
        oval(g, 0, 0, 15, 17, a);
        oval(g, 2, 0, 12.5, 15, i % 2 ? b : c);
      });
    }
    oval(g, 0, 0, 14, 14, a);
    oval(g, 0, 0, 11.5, 11.5, c);
    trace(g, a, 3.2, "M1 1 C-3 -3 5 -7 7 0 C8 8 -7 10 -8 0 C-8 -5 -5 -8 -1 -9");
    if (paint > 0 && paint <= 0.5) fill(g, "#d81f34", "M-28 -4 C-28 -30 24 -34 28 -6 C22 2 18 -4 15 8 C11 16 8 0 2 0 C-4 2 -4 18 -9 20 C-14 14 -14 0 -20 4 C-24 6 -28 2 -28 -4Z");
  };

type Box = [x: number, y: number, w: number, h: number];
const SUITS = ["heart", "spade", "diamond", "club"] as const;

export const aliceScene: Scene = {
  paint() {
    const s = new Sheet(1865);
    /** Two thirds of the very smallest letters are enough. */
    const thin = (from: number) => s.marks.splice(from, Infinity, ...s.marks.slice(from).filter((m) => m.size > 7.5 || s.r() < 0.64));
    /** Paints a figure, `k` times its own size. Its `faces` are painted once more, with much smaller letters. */
    const set = (part: number, figure: Draw, [w, h]: P, x: number, y: number, z: number, k = 1, o: { step?: number; size?: number; sway?: number; turn?: number; alpha?: number; faces?: Box[] } = {}) => {
      const room = o.turn ? 24 : 0;
      const box = { x: x - room, y: y - room, w: w * k + room * 2, h: h * k + room * 2, part, sway: o.sway ?? 0.08, alpha: o.alpha };
      const draw = (g: G) => {
        g.translate(box.w / 2, box.h / 2);
        g.rotate(o.turn ?? 0);
        g.scale(k, k);
        g.translate(-w / 2, -h / 2);
      };
      const step = o.step ?? 4.8;
      letterize(s, (g) => (draw(g), figure(g)), { ...box, z, step, size: o.size ?? step * 2.2, outline: NIGHT });
      if (!o.faces) return;
      const only = (g: G) => {
        draw(g);
        g.beginPath();
        for (const [x, y, w, h] of o.faces!) g.roundRect(x, y, w, h, Math.min(w, h) / 2);
        g.clip();
        figure(g);
      };
      const from = s.marks.length;
      letterize(s, only, { ...box, z: z + 0.03, step: 4.2, size: 9.2, fine: true });
      thin(from);
    };

    skyLetters(s, "wonder", -160, 740, 34);
    // Clouds that still hold the last light
    for (const [x, y, w, c] of [[1180, 470, 210, "#c9688e"], [1560, 512, 280, "#e8867e"], [1300, 575, 260, "#f0a07e"], [1760, 400, 170, "#a8568c"], [1690, 600, 220, "#ffb88a"]] as const) strand(s, (t) => [x + (t - 0.5) * 2 * w, y + Math.sin(t * 7) * 8], { part: SCENERY, c: ramp(c, "#ffc9a0"), n: 80, size: [16, 28], z: -5.4, width: (t) => 30 * Math.sin(t * Math.PI), flow: 60, speed: 0.03, alpha: 0.5, glow: 0.2 });
    for (let i = 0; i < 80; i++) s.add({ x: s.range(700, 1930), y: s.range(-150, 380), z: -5.5, size: s.range(5, 11), rot: s.r() * 6, color: hex("#ffeec2"), alpha: s.range(0.35, 0.95), part: SCENERY, sway: 0.6, glow: 0.7 });
    // Clipped hedges and a far palace
    letterize(s, (g) => {
      fill(g, down(g, 0, 190, "#c97aa0", "#9a6aa8"), "M820 180 V96 H840 V60 L856 30 L872 60 V90 H906 V40 L926 -4 L946 40 V90 H982 V60 L998 30 L1014 60 V96 H1034 V180Z");
      const green = down(g, 60, 196, "#8f68a8", "#6a74a6", "#5a8a9a");
      fill(g, green, `M0 196 ${Array.from({ length: 64 }, (_, i) => `L${i * 20} ${150 - Math.sin(i * 0.24) * 14 - Math.sin(i * 0.62) * 6}`).join(" ")} L1260 196Z`);
      for (const [x, y, r] of [[400, 150, 34], [400, 100, 24], [400, 64, 15], [1130, 140, 40], [1130, 84, 28], [1130, 42, 17]]) oval(g, x, y, r, r * 0.9, green);
      for (const x of [500, 780, 1210]) fill(g, green, `M${x - 40} 160 L${x} 40 L${x + 40} 160Z`);
    }, { x: 680, y: 530, w: 1260, h: 196, part: SCENERY, z: -4.6, step: 12, size: 25, sway: 0.04, alpha: 0.52 });
    // Mist, and a lawn mown in stripes that run to the horizon
    for (let i = 0; i < 378; i++) {
      const row = Math.floor(i / 54);
      s.add({ x: 650 + (i % 54) * 25 + (row % 2) * 12, y: 726 + row * 25, z: -2.7, size: 54, rot: s.soft() * 0.3, color: ramp("#a3a9c2", "#7fb0a4", "#55937c", "#2f6a58")(i / 378 + s.soft() * 0.06), alpha: 0.72 - row * 0.05, part: SCENERY, sway: 0.05 });
    }
    const lawn = [ramp("#8a8aa8", "#4a8a80", "#256052", "#143a3c", "#0d2430"), ramp("#a89ab0", "#6aa88a", "#38805e", "#1b4c46", "#102e38")];
    for (let r = 0; r < 23; r++) {
      const t = r / 22;
      const y = 716 + Math.pow(t, 1.25) * 390;
      for (let x = 660; x < 1990; x += 15 + t * 15) {
        const stripe = Math.sin(Math.atan2(x - 1420, y - 610) * 13) > 0 ? 1 : 0;
        s.add({ x: x + s.soft() * 6, y: y + s.soft() * 4, z: -2.6, size: 19 + t * 15, rot: s.soft() * 0.3, color: lawn[stripe](t * 0.95 + Math.abs(x - 1420) / 2600 + s.soft() * 0.12), alpha: 0.64, part: SCENERY, sway: 0.12 });
      }
    }
    const crowns = (n: number, line: (t: number) => [number, number], w: number) => Array.from({ length: n }, () => line(s.r())).map(([x, y]) => ({ x: x + s.soft() * w * 1.4, y: y + s.soft() * w }));

    // 0: an old tree, the hole among its roots, and Alice falling past the shelves
    const old = ramp("#1a0d28", "#3a2042", "#6a3f56", "#b06f62", "#f0b084");
    shaft(s, 0, "Down", { color: "#1c0f26", bare: true, seconds: 5, high: DEEP }, shelves);
    s.name(0, "Alice", { passing: true, live: rock(6, 0, 1, 0.006, 0.012), then: [{ cue: "ran past", over: 0.8, turn: -0.05, live: rock(1.6, 2, 3, 0.02) }, { cue: "jumped", over: 0.7, to: [-90, -40], gone: 1 }] });
    set(0, asleep, ASLEEP, 1300, 800, 0.6, 0.74, { step: 5.4, faces: [[96, 70, 116, 112]] });
    s.name(0, "tree", { outside: true });
    wood(s, [[850, 330, 120], [800, 170, 84], [770, 10, 66], [700, -170, 50]], old, { part: 0, z: -1.9, twist: 0.05 });
    wood(s, [[880, 310, 110], [950, 150, 70], [1010, 0, 48], [1130, -160, 30]], old, { part: 0, z: -1.9, twist: 0.06 });
    wood(s, [[868, 936, 440], [864, 830, 384], [858, 640, 360], [856, 470, 268], [866, 340, 190], [890, 270, 90]], old, { part: 0, z: -1.7 });
    wood(s, [[840, 480, 60], [930, 372, 128], [1080, 344, 94], [1290, 352, 82], [1500, 346, 68], [1680, 306, 50], [1800, 236, 34], [1930, 210, 18]], old, { part: 0, z: -1.5, twist: 0.05 });
    for (const p of [[[780, 830, 110], [720, 900, 80], [650, 950, 40]], [[960, 820, 120], [1040, 890, 74], [1130, 926, 26]], [[880, 870, 110], [905, 915, 66], [950, 934, 24]]] as Bend[][]) wood(s, p, old, { part: 0, z: -1.45, twist: 0.06 });
    s.rest(0);
    canopy(s, [...crowns(24, curve([660, -40], [1000, -190], [1500, -170], [1960, -110]), 70), ...crowns(9, curve([700, 60], [760, 160], [740, 230]), 60), ...crowns(8, curve([1740, 250], [1840, 190], [1950, 190]), 50)], ramp("#120a22", "#241c44", "#30406a", "#3a6a70"), 21, 84, [18, 30], 0, -1.8, 0.95);
    for (let i = 0; i < 150; i++) s.add({ x: s.range(660, 1170), y: 936 + s.soft() * 16, z: -1.2, size: s.range(16, 26), rot: -1.5 + s.soft() * 0.5, color: ramp("#163f3e", "#2f7a58", "#7aa860")(s.r()), part: 0, sway: 0.4 });
    s.name(0, "hole", { outside: true });
    letterize(s, well(s), { x: 700, y: 446, w: WELL[0], h: WELL[1], part: 0, z: -1.3, step: 5.5, size: 11.4, sway: 0.05 });
    wood(s, Array.from({ length: 14 }, (_, i): Bend => [865 + Math.cos(i * 0.5236 + 1.6) * 164, 656 + Math.sin(i * 0.5236 + 1.6) * 210, 36 + (i % 3) * 8]), ramp("#2a1430", "#7a4650", "#d08a5c", "#ffd08a"), { part: 0, z: -1.1, twist: 0.07 });
    s.name(0, "Down", { outside: true });
    strand(s, (t) => [872 + Math.cos(t * 19) * 132 * (1 - t), 690 + Math.sin(t * 19) * 170 * (1 - t)], { part: 0, c: ramp("#d98a4a", "#ffe9b0"), n: 130, size: [7, 14], z: -0.9, width: () => 9, flow: -52, speed: 0.22, glow: 0.4 });
    s.name(0, "fell", { from: [0, -420], live: rock(7, 16, 24, 0.16), then: [{ cue: "fell", over: 0.01, to: [330, -60], size: 1.3 }, { cue: "wonder", over: 3, to: [350, 10], live: rock(5, 34, 24, 0.4) }, { cue: "other side", over: 2.2, to: [350, 60], turn: 2.9, size: 1 }, { cue: "world", over: 2.2, size: 0.4, gone: 1 }] });
    set(0, falling, FALLING, 760, 484, -0.7, 0.78, { turn: 0.24, sway: 0.4, step: 5, faces: [[96, 112, 90, 92]] });
    // What she passes on her way down
    s.name(0, "jumped", { passing: true, live: rock(1.4, 4, 6, 0.1), then: [{ cue: "after him", over: 1.1, to: [-290, -50], size: 0.42, turn: -0.5 }, { cue: "fell", over: 0.6, gone: 1 }] });
    set(0, falling, FALLING, 1060, 560, 0.9, 0.7, { step: 5, faces: [[96, 112, 90, 92]] });
    s.name(0, "books", { passing: true, from: [30, 440], live: rock(3.2, 16, 12, 0.35), then: [{ cue: "books", over: 0.01, to: [20, 60], size: 1.3 }, { cue: "wonder", over: 5, to: [40, -350], turn: -0.6 }, { cue: "world", over: 1, gone: 1 }] });
    set(0, books, BOOKS, 830, 660, -0.3, 0.62, { step: 4.4 });
    s.name(0, "jars", { passing: true, from: [-30, 440], live: rock(2.6, 12, 14, 0.4), then: [{ cue: "jars", over: 0.01, to: [480, 40], size: 1.3 }, { cue: "wonder", over: 4, to: [500, -360], turn: 0.7 }, { cue: "world", over: 1, gone: 1 }] });
    set(0, jar, JAR, 950, 560, -0.2, 0.72, { step: 4.4 });
    s.name(0, "come out", { passing: true, live: rock(1.8, 0, 0, 0, 0.2), then: [{ cue: "come out", over: 0.01, to: [360, 190], size: 1.5 }] });
    disc(s, 868, 744, 84, ramp("#fffbe0", "#ffd86a", "#f08a4a"), 0, -0.85, { size: 14, gap: 13, alpha: 0.75, glow: 0.9 });
    s.name(0, "Rabbit", {
      from: [620, 0],
      live: hop(22, 0.5, 0.05),
      then: [
        { cue: "staring", live: rock(3, 2, 2, 0.03) },
        { cue: "late", live: hop(26, 0.36, 0.07) },
        { cue: "popped", over: 1.5, to: [-210, -60], size: 0.3, turn: -0.5 },
        { cue: "hole", over: 0.7, gone: 1 },
      ],
    });
    shade(s, 0, 1100, 868, 96, 10, 0.4, "#0c1420");
    set(0, rabbit, RABBIT, 984, 574, 0.8, 0.9, { step: 4.8, faces: [[0, 118, 70, 76], [42, 66, 88, 72]] });

    // 1: the pool of tears, the bottle, and a door with a golden key
    room(s, 1, 0, { color: "#2a1838" }, hall);
    // She is only there in the telling, first too big and then too small.
    s.name(1, "Alice", {
      passing: true,
      from: [260, 0],
      live: rock(3, 3, 2, 0.02),
      then: [
        { cue: "too big", over: 1.2, size: 1.3 },
        { cue: "get in", over: 1, to: [-110, 40], turn: -0.12, live: tremble(2) },
        { cue: "found", over: 1.2, to: [0, 0], turn: 0, size: 1, live: rock(3, 3, 2, 0.02) },
        { cue: "shrank", over: 2.2, to: [-60, 190], size: 0.3 },
        { cue: "grow", over: 2.6, to: [40, -190], size: 1.75 },
        { cue: "ceiling", over: 0.4, live: tremble(4) },
        { cue: "cried", over: 1.2, live: tremble(3) },
        { cue: "pool", over: 2, gone: 1 },
      ],
    });
    set(1, falling, FALLING, 930, 560, 1.5, 0.9, { step: 5, faces: [[96, 112, 90, 92]] });
    s.name(1, "cake", { passing: true, from: [0, -220], live: rock(2.4, 2, 4, 0.05), then: [{ cue: "grow", over: 1, to: [-90, -160], size: 0.3, gone: 1 }] });
    set(1, cake, CAKE, 1130, 800, 1.45, 1, { step: 4.8 });
    s.name(1, "so hard", { passing: true, then: [{ cue: "small again", over: 1, gone: 1 }] });
    for (const x of [1010, 1106]) strand(s, curve([x, 560], [x + (x - 1058) * 0.8, 700], [x + (x - 1058) * 1.1, 930]), { part: 1, c: ramp("#eafcff", "#8fe0f4", "#4aa0d8"), n: 90, size: [12, 22], z: 1.6, width: (t) => 12 + t * 22, flow: 110, speed: 0.7, glow: 0.3 });
    s.name(1, "tears", { from: [0, 160] });
    for (let r = 0; r < 17; r++) {
      const t = r / 16;
      const half = Math.sqrt(1 - (t * 2 - 1) ** 2) * 285 + 14;
      const y = 926 + t * 176;
      for (let x = 950 - half; x < 950 + half; x += s.range(9, 14)) {
        const edge = Math.abs(x - 950) > half - 24 || r === 0;
        const crest = Math.sin(x * 0.03 + r * 1.9) > 0.8;
        const c = edge || crest ? hex("#c9f6ff") : ramp("#ffe9a0", "#7fdcea", "#3a97c4", "#1f5a9c", "#1a3a7a")(t * 0.6 + Math.min(0.4, Math.abs(x - 780) / 700) + s.soft() * 0.1);
        s.add({ x, y: y + Math.sin(x * 0.02 + r) * 3, z: 0.7 + t * 0.4, size: 14 + t * 9, rot: s.soft() * 0.16, color: c, alpha: edge ? 0.75 : 0.95, part: 1, flow: [34, 0], speed: 0.1, sway: 0.4 });
        if (!edge && s.r() < 0.7) s.add({ x, y, z: 0.6, size: 24, rot: s.soft() * 0.1, color: ramp("#5ab4d0", "#235f9f", "#173a78")(t + s.soft() * 0.1), part: 1, sway: 0.2 });
      }
    }
    s.rest(1);
    disc(s, 772, 884, 120, ramp("#fff2b0", "#f0b45a", "#a85a5a"), 1, 0.5, { size: 14, gap: 16, alpha: 0.24, glow: 0.6 });
    s.name(1, "door", { then: [{ cue: "lovely", over: 1.6, to: [130, -120], size: 2 }, { cue: "bottle", over: 1.4, to: [0, 0], size: 1 }] });
    set(1, door, DOOR, 722, 806, 0.9, 0.8, { step: 5 });
    s.name(1, "bottle", {
      from: [0, -260],
      live: rock(4, 2, 2, 0.05),
      then: [
        { cue: "drank", over: 0.9, to: [60, -190], turn: 0.8 },
        { cue: "shrank", over: 2, to: [0, -60], turn: 0, size: 1.4 },
        { cue: "grow", over: 2, to: [0, 0], size: 1 },
      ],
    });
    set(1, bottle, BOTTLE, 846, 790, 1.2, 0.94, { step: 5.6, faces: [[6, 160, 158, 100]] });
    s.name(1, "key", { from: [-60, -300], live: rock(5, 3, 7, 0.14), then: [{ cue: "opened", over: 1, to: [10, -130], turn: 1.3 }, { cue: "lovely", over: 1.4, to: [0, 0], turn: 0 }] });
    set(1, key, KEY, 722, 990, 1.3, 0.8, { turn: -0.24, step: 4 });
    s.name(1, "swimming", { from: [360, 0], live: rock(4.4, 14, 7, 0.06), then: [{ part: 2, cue: "cat", over: 1.5, gone: 1 }] });
    set(1, swimming, SWIMMING, 1000, 910, 1.4, 1, { step: 5.2, faces: [[72, 26, 82, 86]] });

    // 2: the Cat. Its body is thin paint, and its grin is thick
    const [cx, cy, ck] = [958, -46, 0.96];
    // It goes as it does in the book, from the end of its tail. In the finished picture it comes and goes.
    const lies = rock(8, 3, 2, 0.012, 0.008);
    // Each thing lives 1.7 seconds behind the one before it. With this beat the face and the grin stay together.
    const purrs = rock(1.7, 9, 5);
    s.name(2, "cat", { live: lies, after: (t) => [...(lies(t).slice(0, 4) as [number, number, number, number]), Math.min(1, Math.max(0, (Math.sin(t * 0.262 - 1.6) - 0.4) * 2.4))], fades: [1, 0.2], then: [{ cue: "The Cat said", live: purrs }, { cue: "Then it", live: lies }, { cue: "vanished", over: 8, gone: 1 }] });
    set(2, tabby, CAT, cx, cy, -0.6, ck, { step: 7.2, size: 15, alpha: 0.8, faces: [[114, 104, 108, 94], [250, 98, 108, 92]] });
    s.name(2, "grinned", {
      live: rock(8, 3, 2, 0.02, 0.02),
      then: [
        { cue: "The Cat said", live: purrs },
        { cue: "Then it", live: rock(8, 3, 2, 0.02, 0.02) },
        { cue: "hung", over: 3, size: 1.12, live: rock(6, 8, 6, 0.05) },
        { cue: "moon", over: 2.4, to: [0, -20], size: 1.25 },
      ],
    });
    const teeth = s.marks.length;
    letterize(s, (g) => (g.scale(ck, ck), put(g, 236, 226, 1, -0.06, (g) => put(g, 0, 10, 1, 0, smile()))), { x: cx, y: cy, w: CAT[0] * ck, h: CAT[1] * ck, part: 2, z: -0.4, step: 4.1, size: 9.3, sway: 0.08, glow: 0.25, fine: true });
    thin(teeth);
    for (const d of [-1, 1]) for (const [y0, y1] of [[-2, -44], [12, 6], [26, 62]]) strand(s, curve([1185 + d * 78, 172 + y0], [1185 + d * 150, 172 + (y0 + y1) / 2 - 8], [1185 + d * 226, 172 + y1 - d * 12]), { part: 2, c: ramp("#e8d6b0", "#fffbe8"), n: 22, size: [8, 11], z: -0.25 });
    s.rest(2);
    canopy(s, [...crowns(7, curve([1010, 330], [1200, 372], [1420, 366]), 16), ...crowns(9, curve([1500, 350], [1700, 310], [1880, 210]), 30)], ramp("#3a2a58", "#7a4a6a", "#d98a4a", "#ffcf6a", "#fff0b0"), 13, 40, [11, 19], 2, -0.3);

    // The one who asks, and what answers her
    s.name(2, "at her", {
      passing: true,
      from: [320, 0],
      live: rock(4, 3, 3, 0.03),
      then: [
        { cue: "asked", live: rock(0.9, 3, 5, 0.05) },
        { cue: "so was she", over: 1.7, turn: Math.PI * 2, live: rock(4, 3, 3, 0.03) },
      ],
    });
    set(2, falling, FALLING, 1560, 590, 1.2, 0.8, { step: 5, faces: [[96, 112, 90, 92]] });
    s.name(2, "Which way", { passing: true, from: [0, 260], live: rock(3, 0, 0, 0.02), then: [{ cue: "hardly", live: rock(0.7, 6, 0, 0.3) }, { cue: "mad", over: 2, turn: -Math.PI * 2 }, { cue: "Then it", over: 1.6, gone: 1 }] });
    set(2, signpost, SIGNPOST, 1170, 540, 0.9, 1, { step: 5.6 });

    // 3: tea. The three crowd together at the far end, and the table runs crookedly up to them
    s.name(3, "table");
    shade(s, 3, 1370, 940, 210, 14, -0.2, "#0c1420");
    const [sips, sits, dozes] = [rock(2.6, 3, 4, 0.05), rock(3.4, 5, 2, 0.045), rock(5, 1, 2, 0.02, 0.03)];
    s.name(3, "Hare", { from: [-180, 0], live: sips, then: [{ cue: "shouted", live: hop(20, 0.3, 0.05) }, { cue: "every place", live: sips }, { cue: "minute", live: tremble(2) }, { cue: "moved", over: 1.5, to: [66, 14], live: sips }] });
    set(3, hare, [HARE[0], 330], 1176, 442, 0, 0.74, { step: 4.7, faces: [[64, 142, 116, 118]] });
    s.name(3, "Hatter", { from: [220, 0], live: sits, then: [{ cue: "shouted", live: hop(24, 0.34, 0.04) }, { cue: "every place", live: sits }, { cue: "quarrelled", live: tremble(3.4) }, { cue: "watch", live: sits }, { cue: "moved", over: 1.5, to: [72, 18] }] });
    set(3, hatter, [HATTER[0], 396], 1312, 384, 0.1, 0.74, { step: 4.7, faces: [[96, 146, 92, 98], [232, 130, 84, 84]] });
    s.name(3, "table");
    set(3, chairs, TEA, 1120, 628, -0.05, 1, { step: 5.6 });
    letterize(s, table, { x: 1120, y: 628, w: TEA[0], h: TEA[1], part: 3, z: 0.3, step: 7.4, size: 15.4, sway: 0.05, outline: NIGHT });
    s.name(3, "cups", { live: rock(1.7, 1, 1.5, 0.004), then: [{ cue: "moved", live: rock(0.35, 3, 2, 0.006) }] });
    set(3, service, TEA, 1120, 628, 0.4, 1, { step: 4.4, sway: 0.05 });
    s.name(3, "Dormouse", { live: dozes, then: [{ cue: "shouted", over: 0.4, size: 1.2, live: hop(12, 0.3, 0.03) }, { cue: "every place", over: 1.4, size: 1, live: dozes }, { cue: "moved", over: 1.5, to: [62, 16] }] });
    set(3, dormouse, DORMOUSE, 1256, 582, 0.45, 0.8, { step: 4.6, faces: [[18, 78, 100, 52]] });
    s.name(3, "Time", {
      passing: true,
      from: [120, -420],
      live: rock(2.2, 14, 3, 0.16),
      then: [{ cue: "six", over: 0.8, size: 1.3 }, { cue: "and six", over: 0.5, size: 1.12, live: tremble(5) }, { cue: "minute", over: 1.4, to: [60, -120], gone: 1 }],
    });
    set(3, six, SIX, 1590, 330, 1, 1, { step: 5 });
    s.name(3, "for tea", { passing: true, from: [60, -160], live: rock(2, 3, 5, 0.04), then: [{ cue: "never", over: 0.8, turn: -0.5 }, { cue: "wash", over: 1, to: [40, -60], gone: 1 }] });
    set(3, teapot, [190, 150], 1420, 560, 1, 0.9, { step: 4.8 });
    s.rest(3);
    for (const [a, b] of [[0.62, 0.08], [0.26, 0.76]]) {
      const [x, y, k] = place(a, b);
      disc(s, 1120 + x, 628 + y - 82 * k, 95 * k, ramp("#fff2b0", "#f6a13a", "#a84a5a"), 3, 0.45, { size: 13, gap: 15, alpha: 0.2, glow: 0.8 });
      for (let i = 0; i < 26; i++) s.add({ x: 1120 + x + s.soft() * 9 * k, y: 628 + y - (74 + s.r() * 26) * k, z: 0.6, size: s.range(8, 14), rot: -1.57 + s.soft() * 0.4, color: ramp("#ff9a3c", "#ffe08a", "#fffbe0")(s.r()), part: 3, flow: [0, -26], speed: 0.6, glow: 0.9, sway: 0.6 });
    }
    strand(s, curve([1290, 740], [1260, 690], [1330, 660], [1300, 600]), { part: 3, c: ramp("#cbb8dc", "#fff6ff"), n: 30, size: [10, 18], z: 0.7, width: (t) => 4 + t * 12, flow: 46, speed: 0.2, alpha: 0.5 });

    // 4: the Queen, her roses, and the paint still wet
    s.rest(4);
    shade(s, 4, 1740, 938, 170, 13, 0.2, "#0c1420");
    const leaves = ramp("#17503f", "#3f8a4c", "#b4d468");
    for (let i = 0; i < 170; i++) s.add({ x: 1876 + s.soft() * 70, y: 600 + s.soft() * 150, z: 0.74, size: s.range(16, 25), rot: s.r() * 6, color: leaves(s.r()), part: 4, sway: 0.8 });
    s.name(4, "roses", { live: rock(5, 3, 2, 0.05) });
    for (const [x, y, p] of [[1862, 516, 0], [1906, 584, 1], [1846, 612, 0.4], [1890, 676, 0]]) set(4, (g) => put(g, 30, 30, 1, x, rose(p)), [60, 60], x - 45, y - 45, 0.78, 1.5, { step: 4.5, size: 9.4, sway: 0.3 });
    s.name(4, "red");
    for (let i = 0; i < 22; i++) s.add({ x: 1846 + s.soft() * 34, y: 690 + s.r() * 20, z: 0.8, size: s.range(9, 15), rot: s.soft() * 0.4, color: ramp("#a8122c", "#ff4a44")(s.r()), part: 4, flow: [0, 80], speed: 0.2 });
    s.name(4, "Queen", { guest: [5], from: [240, 0], live: rock(4, 3, 2, 0.015, 0.006), then: [{ cue: "hated", live: tremble(2.6) }, { cue: "played", over: 1.4, to: [-110, 0], live: rock(2, 6, 3, 0.04) }, { cue: "stamped", live: hop(24, 0.34, 0.03) }, { cue: "Off", over: 0.5, size: 1.14, live: tremble(4) }, { cue: "face", over: 1.4, to: [-90, -30], size: 1.26, live: tremble(2.4) }] });
    set(4, queen, QUEEN, 1536, 398, 0.7, 0.96, { step: 6.6, faces: [[158, 112, 130, 150], [0, 206, 70, 64]] });
    // Balls that roll wherever they like
    const [curls, far] = [hop(12, 0.42, 0.08), -Math.PI * 4];
    s.name(4, "balls", { passing: true, from: [420, 20], live: curls, then: [{ cue: "waited", over: 2.4, to: [-380, 20], turn: far }, { cue: "screamed", over: 0.8, gone: 1 }] });
    set(4, hedgehog, HEDGEHOG, 1240, 850, 1, 0.9, { step: 4.4 });
    s.name(4, "hedgehogs", { passing: true, from: [420, 20], live: curls, then: [{ cue: "waited", over: 2, to: [-240, -30], turn: far }, { cue: "screamed", over: 0.8, gone: 1 }] });
    set(4, hedgehog, HEDGEHOG, 1390, 900, 1.2, 1, { step: 4.4 });
    s.name(4, "flamingos", { from: [-160, 60], live: rock(2.2, 6, 5, 0.09), then: [{ cue: "waited", over: 0.5, turn: 0.7 }, { cue: "a turn", over: 0.6, turn: -0.3 }, { cue: "Every", over: 1, turn: 0 }, { cue: "screamed", live: tremble(3) }] });
    set(4, flamingo, FLAMINGO, 1516, 690, 0.8, 0.74, { step: 4.6, faces: [[20, 14, 78, 70]] });
    s.name(4, "gardeners", { from: [220, 0], live: rock(2.4, 3, 2, 0.04), then: [{ cue: "painting", live: rock(0.6, 4, 3, 0.07) }, { cue: "mistakes", live: tremble(3) }, { cue: "played", live: rock(2.4, 3, 2, 0.04) }, { cue: "heads", over: 1.3, to: [130, 10], live: tremble(4) }] });
    set(4, gardener, GARDENER, 1796, 716, 0.95, 0.76, { step: 4.8, faces: [[54, 20, 74, 68]] });

    room(s, 5, 0, { until: "woke", color: "#4a1430", bare: true }, court);
    // 5: the whole pack in the air, and Alice asleep under it on the river bank
    const arc = curve([1900, 600], [1990, 20], [1660, -170], [1240, -60], [900, -190], [690, 60], [800, 330]);
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const [x, y] = arc(t);
      const k = 1 - t * 0.52;
      const flat = 0.45 + Math.abs(Math.cos(i * 1.9)) * 0.55;
      // Two and two go together.
      if (i % 2 === 0) s.name(5, i < 4 ? "Cards" : i < 10 ? "flew" : "whirling", { from: [(960 - x) * 0.7, 500], live: rock(3 + (i % 4), 16, 20, 0.2), then: i < 4 ? [{ cue: "nothing", live: tremble(4) }, { cue: "flew", live: rock(3 + i, 16, 20, 0.2) }] : [] });
      set(5, (g) => put(g, 80, 80, 1, i * 2.4, (g) => (g.scale(flat, 1), g.translate(-50, -70), card(SUITS[i % 4], i % 7 === 3)(g))), [160, 160], x - 80 * k + (i % 3 - 1) * 34, y - 80 * k + ((i * 2) % 3 - 1) * 26, i % 2 ? 1 : -0.9, k, { step: 4.7 + k * 1.2, sway: 0.25 });
    }
    s.name(5, "whirling");
    strand(s, arc, { part: 5, c: ramp("#d9a93f", "#ffe9b0", "#fffaf0"), n: 240, size: [8, 16], z: 0.4, width: (t) => 70 - t * 40, flow: 90, speed: 0.22, alpha: 0.8 });
    s.rest(5);
    // Stolen before anybody has had a good look at them, and Alice, who will not be small any longer
    s.name(5, "somebody", { passing: true, from: [0, 120], live: rock(2.6, 3, 4, 0.03), then: [{ cue: "tarts", over: 2, to: [820, -30], turn: 0.3 }, { cue: "growing", over: 0.5, gone: 1 }] });
    set(5, tarts, TARTS, 1180, 640, 1.3, 1, { step: 4.8 });
    s.name(5, "Alice", {
      passing: true,
      live: rock(4, 3, 3, 0.02),
      then: [
        { cue: "Alice", over: 0.01, to: [0, 190], size: 0.34 },
        { cue: "taller", over: 1, to: [0, 120], size: 0.58 },
        { cue: "and taller", over: 1, to: [0, 50], size: 0.84 },
        { cue: "own size", over: 1.2, to: [0, 0], size: 1.08 },
        { cue: "nothing", live: hop(10, 0.5, 0.03) },
        { cue: "air", live: tremble(4) },
        { cue: "woke", over: 1.2, gone: 1 },
      ],
    });
    set(5, falling, FALLING, 1180, 420, 1.1, 1.15, { step: 5.4, faces: [[96, 112, 90, 92]] });
    // The bank, where the grass is long
    s.rest(5);
    for (let x = 1236; x < 1960; x += 6)
      for (let r = 0; r < 5; r++) {
        const y = 1014 + r * 17 - Math.sin((x - 1236) * 0.0046) * 26;
        s.add({ x: x + s.soft() * 5, y, z: 1.3, size: s.range(15, 23), rot: r ? s.soft() * 0.4 : -1.4 + s.soft() * 0.5, color: ramp("#a4c45c", "#4f8a4c", "#1f5a48", "#143a40")(r / 5 + s.soft() * 0.14), part: 5, sway: 0.5 });
      }
    s.name(5, "woke", { live: rock(6, 0, 1, 0.006, 0.01) });
    set(5, asleep, ASLEEP, 1290, 872, 1.6, 0.95, { step: 6.2, faces: [[96, 70, 116, 112]] });
    s.name(5, "leaves");
    for (let i = 0; i < 80; i++) s.add({ x: s.range(1260, 1700), y: s.range(810, 960), z: 1.9, size: s.range(11, 20), rot: s.r() * 6, color: hex(s.pick(["#e2572e", "#f0a83c", "#c23a3a", "#ffd98a"])), part: 5, flow: [-60, 90], speed: 0.09, sway: 1.4 });
    return s;
  },
  emblem(s, part) {
    const line = "#3a4f97";
    letterize(s, (g) => put(g, 340, 350, 1.56, 0, (g) => {
      both(g, (g) => trace(g, line, 7, "M0 -112 C28 -112 50 -108 70 -100 C84 -128 108 -150 140 -164 C152 -126 154 -92 148 -64 C168 -38 178 -14 180 6"));
    }), { x: 620, y: 110, w: 680, h: 720, part, z: -0.8, step: 6, size: 13, sway: 0.2 });
    letterize(s, (g) => put(g, 340, 350, 1.62, 0, (g) => {
      both(g, (g, d) => {
        fill(g, down(g, -80, -10, "#ffe9a6", "#d9a93f"), "M22 -22 C38 -70 94 -84 124 -62 C116 -18 62 0 22 -22Z");
        oval(g, 76 - 3 * d, -42, 8, 26, "#101a4a");
      });
      put(g, 0, 8, 1, 0, smile("#fffaf0", "#d9ddf0", "#17225a"));
    }), { x: 620, y: 110, w: 680, h: 720, part, z: -0.3, step: 5.3, size: 13, sway: 0.2, fine: true });
    dust(s, part, 230, 390);
  },
};
