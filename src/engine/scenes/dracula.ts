import { hex, letterize, ramp, SCENERY, Sheet, type Deed, type Draw, type Live } from "../paint";
import { chamber, chapel, corridor, harbour, hold } from "./rooms/castle";
import { room } from "./rooms/tools";
import { across, bone, breathe, curve, disc, down, dust, fill, gold, hop, limb, oval, rock, shade, skyLetters, strand, trace, tremble, type G, type P, type Scene } from "./tools";

/** A crease of light or shadow in cloth or rock: a curve that swells in the middle and ends in points. */
const fold = (g: G, [a, b, c, d]: [P, P, P, P], w: number, color: string) => {
  g.beginPath();
  g.moveTo(...a);
  g.bezierCurveTo(...b, ...c, ...d);
  g.bezierCurveTo(c[0] + w, c[1], b[0] + w, b[1], ...a);
  g.fillStyle = color;
  g.fill();
};

/** His antique silver lamp, around (335, 190): foot, bowl, spout, ring, and a bare flame. */
const lamp = (g: G) => {
  g.lineWidth = 7;
  g.strokeStyle = "#aab4d2";
  g.beginPath();
  g.arc(286, 204, 14, 0, 7);
  g.stroke();
  fill(g, down(g, 188, 246, "#ffffff", "#bcc5de", "#555d84"), "M310 246 H352 L340 228 H322Z", "M296 204 C304 192 352 192 362 198 L390 188 L395 198 C378 218 362 234 332 234 C308 234 294 220 296 204Z");
  oval(g, 328, 193, 20, 8, "#e9eefa");
  oval(g, 328, 183, 6, 6, "#ffffff");
  fold(g, [[302, 210], [320, 224], [350, 222], [376, 204]], -8, "#4c5479");
  fill(g, down(g, 132, 194, "#fff3b8", "#ffc04a", "#f07a28"), "M388 196 C366 186 368 162 382 130 C390 152 400 162 399 180 C398 190 396 196 388 196Z");
  oval(g, 385, 178, 6, 11, "#fffdf0");
};
/** The Count's head, about 150 x 230 around (150, 130), facing right. At rest his eyes are closed and his brow is smooth. */
const head = (g: G, rest = false) => {
  // Hair: thin at the temples, wild behind
  fill(g, down(g, 22, 226, "#e6e3f2", "#aeabcd", "#625d88"), "M178 32 C156 14 118 18 102 44 C78 48 66 72 76 96 C56 112 58 138 72 148 C54 166 62 194 80 200 C84 220 112 230 142 214 L150 100Z");
  for (const [a, b, c, d, w] of [[[164, 28], [124, 22], [98, 60], [104, 108], 9], [[116, 50], [82, 62], [72, 84], [84, 104], 8], [[98, 104], [70, 118], [66, 140], [78, 152], 8], [[92, 150], [70, 168], [74, 190], [86, 202], 8], [[120, 140], [94, 170], [100, 204], [122, 218], 9]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#ffffff");
  for (const [a, b, c, d, w] of [[[126, 40], [98, 62], [92, 92], [98, 128], 6], [[106, 96], [84, 126], [82, 150], [90, 178], 6], [[118, 150], [98, 176], [104, 200], [114, 212], 6]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#534d78");
  // Neck and face, all pallor, with the light coming from the right
  fill(g, "#83708a", "M136 180 L132 226 H200 L194 190Z");
  fill(g, across(g, 112, 216, "#94849f", "#d6c4bb", "#fde8c6"), "M122 116 C118 74 134 36 172 32 C202 32 216 58 214 90 C218 98 219 106 215 114 C217 130 214 150 206 162 C204 184 196 202 176 206 C152 206 134 188 128 162Z");
  fill(g, "#c8b6b6", "M126 142 C110 140 102 116 94 72 C114 82 128 98 133 118Z");
  fold(g, [[104, 90], [108, 108], [114, 122], [124, 134]], 8, "#7a6783");
  fill(g, "#98859a", "M133 142 C146 150 155 164 157 190 C142 184 132 168 130 150Z");
  if (!rest) for (const y of [64, 77]) limb(g, [[142, y + 3], [170, y - 5], [200, y + 2]], 2.6, "#b7a3a6");
  // Eyes, deep in their hollows
  oval(g, 159, 117, 18, 13, "#59455f", 0.08);
  oval(g, 201, 115, 13, 12, "#7f606a", -0.08);
  for (const [x, r] of [[160, 11], [201, 8.6]]) {
    if (rest) {
      oval(g, x, 114, r + 2, 7, "#e3cfc2");
      limb(g, [[x - r - 1, 117], [x, 125], [x + r + 1, 117]], 4, "#2c2036");
      continue;
    }
    oval(g, x, 118, r, 7, "#fff6e6");
    oval(g, x + 2, 117.6, 6.2, 6.8, "#c4141c");
    oval(g, x + 2, 117.6, 2.8, 5, "#14060c");
    oval(g, x + 4.4, 114.6, 2, 2, "#ffffff");
    limb(g, [[x - r - 2, 114], [x, 108], [x + r + 2, 115]], 4.4, "#241a30");
  }
  // Eyebrows that almost meet
  const brow = rest ? "#8d86a8" : "#332b48";
  fill(g, brow, rest ? "M133 111 C143 98 164 92 182 96 L181 104 C164 101 148 106 136 117Z" : "M128 100 L136 98 L134 88 L144 93 L146 83 L155 91 L160 83 L166 94 L173 89 L174 100 L183 107 L182 117 C164 106 150 104 131 111Z");
  fill(g, brow, rest ? "M188 104 L188 96 C198 92 211 96 219 105 L216 112 C208 104 198 101 188 104Z" : "M186 117 L186 106 L193 101 L192 92 L200 96 L204 87 L210 94 L218 88 L217 96 L225 97 L219 108 C206 104 198 108 186 117Z");
  // The high thin nose
  fill(g, "#fff3d8", "M184 104 C197 112 208 128 215 147 C208 156 194 155 184 150 C186 134 182 118 184 104Z");
  fill(g, "#a0828e", "M183 106 C184 124 184 138 176 150 C181 157 191 157 195 152 C186 146 188 124 183 106Z");
  oval(g, 198, 151.6, 4.4, 2.6, "#4e3040");
  // Very red lips, under a long white moustache
  fill(g, "#cc1626", "M170 176 C181 168 193 167 202 174 C197 187 177 189 170 176Z");
  if (!rest) limb(g, [[171, 177], [186, 174.5], [201, 174.5]], 2.6, "#560a16");
  fill(g, down(g, 150, 262, "#ffffff", "#e9e5f4", "#a29dc4"), "M190 158 C170 153 152 162 146 184 C142 210 142 236 128 262 C152 254 164 226 166 200 C168 183 178 172 190 170Z", "M190 158 C206 153 217 164 218 184 C219 208 216 230 226 254 C206 246 201 220 201 198 C201 182 199 172 190 170Z");
  fold(g, [[182, 163], [158, 168], [152, 200], [138, 250]], 7, "#8983ab");
  fold(g, [[199, 163], [212, 172], [208, 210], [218, 242]], 5, "#8983ab");
};

/** 400 x 750, facing right. The master of the castle at his own door: tall, old, in black, with an antique silver lamp. */
const COUNT: P = [400, 750];
export const count: Draw = (g) => {
  // The cloak, lifted by the wind behind him, and the long coat inside it
  fill(g, across(g, 0, 300, "#332c58", "#191430", "#0b0816"), "M128 214 C84 224 62 262 54 330 C46 430 44 548 0 690 C-2 706 2 722 10 730 C28 716 40 720 48 740 C62 722 80 724 90 744 L250 738 C268 742 288 740 300 732 C286 620 280 500 268 400 C262 320 258 250 222 218Z");
  fill(g, down(g, 220, 730, "#171329", "#0c0918", "#05040b"), "M136 226 C120 330 112 520 104 712 C140 724 206 724 246 710 C244 540 240 350 216 226Z");
  // Moonlight in the folds on his left, lamplight on his right
  for (const [a, b, c, d, w] of [[[104, 236], [60, 320], [70, 520], [18, 716], 15], [[112, 250], [82, 380], [86, 560], [52, 726], 11], [[120, 262], [108, 400], [104, 580], [88, 730], 8]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#5a548f");
  for (const [a, b, c, d, w] of [[[226, 246], [264, 380], [262, 560], [290, 730], 12], [[222, 262], [240, 400], [244, 560], [264, 728], 8]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#94643a");
  fold(g, [[152, 270], [146, 420], [150, 560], [132, 706]], 8, "#38325f");
  fold(g, [[196, 270], [204, 420], [204, 560], [224, 704]], 8, "#4f3a3c");
  for (let i = 0; i < 7; i++) oval(g, 178, 286 + i * 36, 4, 4, "#4d4676");
  fill(g, "#040309", "M112 746 C112 722 134 712 160 714 L166 746Z", "M182 746 L184 714 C214 712 240 724 248 746Z");
  limb(g, [[122, 726], [140, 718], [156, 718]], 3.4, "#4d4676");
  limb(g, [[196, 718], [214, 718], [232, 726]], 3.4, "#94643a");
  // The arm that lifts the lamp, with the cloak hanging from it
  fill(g, across(g, 206, 330, "#17122a", "#241d3c", "#3a2436"), "M206 226 C240 236 262 280 290 296 L318 268 L336 288 C328 330 308 352 290 358 C296 410 284 452 290 500 C262 470 250 440 246 400 C232 350 214 290 206 226Z");
  fold(g, [[222, 240], [252, 300], [290, 320], [330, 290]], -13, "#cf9250");
  fold(g, [[262, 316], [258, 390], [268, 440], [284, 488]], 9, "#7f5a3e");
  // A hand under the lamp, broad, with long pointed nails
  limb(g, [[314, 288], [326, 264]], 25, "#c9a894");
  oval(g, 332, 256, 20, 14, "#f0d6b6");
  for (let i = 0; i < 4; i++) limb(g, [[318 + i * 10, 258], [314 + i * 12, 238 - (i % 3 ? 4 : 0)]], 8, i % 2 ? "#dcbfa4" : "#f7dfbe");
  lamp(g);
  // His other hand, with the only keys
  limb(g, [[96, 300], [78, 360], [92, 420]], 32, "#1d1833");
  fold(g, [[86, 290], [56, 340], [58, 390], [80, 430]], 10, "#7a74b4");
  oval(g, 98, 436, 14, 17, "#d3bab8");
  for (let i = 0; i < 4; i++) limb(g, [[89 + i * 6.4, 442], [88 + i * 7.4, 464 + (i % 2) * 3]], 7, i % 2 ? "#b89ea6" : "#dcc6c2");
  g.lineWidth = 7;
  g.strokeStyle = "#c3cce4";
  g.beginPath();
  g.arc(103, 480, 19, 0, 7);
  g.stroke();
  for (const [x, a] of [[89, -8], [104, 0], [118, 9]]) {
    limb(g, [[x, 498], [x + a, 552]], 8, "#d3dbee");
    limb(g, [[x + a, 547], [x + a + 12, 545]], 8, "#c3cce4");
  }
  head(g);
  // A plain black collar, folded down
  fill(g, "#0a0815", "M124 214 L142 208 L176 254 L158 276 C138 260 126 240 124 214Z", "M212 214 L204 212 L180 254 L190 276 C206 260 214 238 212 214Z");
  limb(g, [[127, 220], [140, 250], [158, 272]], 4, "#7a74b4");
  limb(g, [[211, 220], [206, 248], [191, 272]], 4, "#cf9250");
};

/** 170 x 270, facing right. His face alone: awake, or at the very end, asleep and at peace. */
const FACE: P = [170, 270];
const face =
  (rest: boolean): Draw =>
  (g) => {
    g.translate(-58, -6);
    head(g, rest);
  };

/** 230 x 250. The Count, head down on a castle wall, his cloak spread like wings. */
const CLIMBER: P = [230, 250];
const climber: Draw = (g) => {
  // Boots that find the cracks between the stones
  limb(g, [[104, 104], [66, 74], [84, 22]], 17, "#0b0816");
  limb(g, [[126, 104], [160, 66], [140, 14]], 17, "#0b0816");
  limb(g, [[85, 24], [88, 6]], 13, "#1d1833");
  limb(g, [[140, 16], [136, 4]], 13, "#1d1833");
  // The cloak: two wings, with folds that run from the shoulders to the points
  fill(g, down(g, 30, 200, "#1f1938", "#0b0816", "#05040b"), "M114 206 C86 204 60 190 40 160 C28 142 16 128 2 122 C22 112 34 96 34 72 C46 88 58 88 68 72 C78 60 84 48 88 34 C96 54 108 58 116 42 C124 60 138 58 146 38 C150 56 158 66 168 76 C178 88 190 84 200 66 C200 94 210 108 228 116 C212 126 202 140 192 158 C172 190 144 206 114 206Z");
  for (const [x, y, w] of [[10, 122, 6], [40, 84, 7], [88, 46, 6]] as const) fold(g, [[104, 192], [80, 170], [54, 140], [x, y]], w, "#544d86");
  for (const [x, y, w] of [[220, 116, -5], [194, 82, -6], [146, 52, -6]] as const) fold(g, [[126, 192], [150, 170], [178, 140], [x, y]], w, "#37315c");
  fold(g, [[116, 60], [104, 100], [106, 150], [116, 196]], 12, "#2c2549");
  // Arms, and pale hands with their long nails
  for (const [pts, x, y, d] of [[[[92, 188], [54, 182], [50, 218]], 48, 226, -1], [[[138, 188], [180, 178], [184, 206]], 186, 214, 1]] as [P[], number, number, number][]) {
    limb(g, pts, 20, "#120e22");
    limb(g, [[pts[0][0], pts[0][1] - 5], [pts[1][0], pts[1][1] - 6], [pts[2][0] - 6 * d, pts[2][1] - 6]], 4, "#544d86");
    oval(g, x, y, 11, 10, "#d8c8cc");
    for (let i = 0; i < 4; i++) limb(g, [[x - 9 + i * 6, y + 4], [x - 11 + i * 7, y + 18 - Math.abs(i - 1.5) * 3]], 5, "#e8dad6");
  }
  // As in the book, he does not see the face: only white hair, hanging down, and the pointed ears
  for (const d of [-1, 1]) fill(g, "#c8b6b6", `M${115 + d * 18} 198 L${115 + d * 38} 224 L${115 + d * 22} 216Z`);
  fill(g, down(g, 178, 250, "#8f8bb4", "#e6e3f2", "#ffffff"), "M92 198 C92 184 104 176 115 176 C127 176 138 184 138 198 C144 212 142 224 148 240 C140 238 136 234 132 230 C132 238 130 244 124 250 C122 242 120 238 116 234 C112 240 108 244 104 249 C102 242 100 236 98 230 C94 234 90 238 82 240 C88 224 86 212 92 198Z");
  for (const [a, b, c, d, w] of [[[106, 182], [98, 200], [100, 214], [92, 232], 5], [[114, 180], [112, 204], [112, 218], [106, 242], 5], [[124, 182], [130, 200], [124, 218], [126, 242], 5], [[132, 188], [138, 204], [136, 218], [142, 234], 4]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#7a74a0");
};

/** A tower that leans a little, lit from the left, with a steep crooked roof and blind windows. */
const tower = (g: G, x: number, w: number, top: number, base: number, roof: number, lean = 0, slits = 3) => {
  const at = (y: number) => x + (lean * (base - y)) / (base - top);
  const [l, r] = [at(top), at(top) + w];
  fill(g, across(g, x, x + w, "#75689f", "#463a69", "#1d1632"), `M${x - 4} ${base} L${l} ${top} H${r} L${x + w + 4} ${base}Z`);
  fill(g, across(g, l - 6, r + 6, "#8b7eb5", "#3f345f", "#181128"), `M${l} ${top + 22} L${l - 7} ${top + 8} V${top - 4} H${r + 7} V${top + 8} L${r} ${top + 22}Z`);
  if (roof) {
    const [tip, y] = [l + w / 2 + lean * 1.4, top - roof];
    fill(g, across(g, l - 10, r + 10, "#4a3d6c", "#1d1531", "#0a0713"), `M${l - 13} ${top - 1} Q${l + w * 0.3} ${top - roof * 0.3} ${tip} ${y} Q${l + w * 0.72} ${top - roof * 0.34} ${r + 13} ${top - 1}Z`);
    limb(g, [[tip, y + 8], [tip + lean * 0.2, y - 16]], 3.4, "#0a0713");
  } else fill(g, across(g, l - 6, r + 6, "#8b7eb5", "#3f345f", "#181128"), `M${l - 7} ${top} V${top - 20} L${l + w * 0.2} ${top - 34} L${l + w * 0.3} ${top - 10} L${l + w * 0.55} ${top - 16} L${l + w * 0.7} ${top - 46} L${r + 7} ${top - 40} V${top}Z`);
  for (let i = 0; i < slits; i++) fill(g, "#08050f", `M${at(top + 60 + i * 62) + w * 0.38} ${top + 62 + i * 62} v-20 q${w * 0.13} -14 ${w * 0.26} 0 v20Z`);
};
/** The one lit window of the castle, 40 x 66. */
const lit: Draw = (g) => {
  fill(g, "#2a1a2c", "M0 66 V22 Q20 -20 40 22 V66Z");
  fill(g, down(g, 4, 62, "#fff0b8", "#ffc25a", "#f08a34"), "M5 61 V24 Q20 -8 35 24 V61Z");
  limb(g, [[20, 8], [20, 61]], 3.4, "#3a2030");
  limb(g, [[5, 38], [35, 38]], 3.4, "#3a2030");
};
/** 620 x 900. A ruin on its crag, with broken battlements, one lit window, and a pass that winds up to its door. */
export const CASTLE: P = [620, 900];
export const castle: Draw = (g) => {
  tower(g, 188, 40, 176, 460, 150, -6, 1);
  tower(g, 338, 62, 168, 560, 152, 5, 3);
  tower(g, 446, 42, 300, 600, 0, 6, 2);
  tower(g, 272, 26, 206, 420, 92, 3, 0);
  // A wing long fallen, and the last arch of a bridge that leads nowhere
  fill(g, across(g, 490, 556, "#54477a", "#1d1632"), "M488 410 L502 398 L506 430 L522 424 L526 466 L540 460 L542 510 L552 526 L558 604 H486Z");
  fill(g, "#0f0a1c", "M504 510 v-22 q9 -16 18 0 v22Z");
  fill(g, across(g, 10, 120, "#75689f", "#31274c"), "M14 610 L20 456 L28 422 L36 460 L48 440 L54 476 L112 468 V504 C78 508 60 536 60 580 V610Z");
  tower(g, 96, 44, 322, 606, 128, -7, 2);
  // The great wall over the abyss, pale where the moon finds it
  fill(g, down(g, 230, 606, "#8d80b8", "#8175ac", "#40345f"), "M140 606 L148 268 L160 262 V242 H178 V266 H192 V250 L208 244 V268 L218 288 L230 280 V252 H248 V268 H262 V240 L280 236 V262 H296 V244 H314 V268 H326 V252 L346 258 V606Z");
  for (let r = 0; r < 21; r++) for (let i = 0; i < 6; i++) if ((r * 7 + i * 5) % 4 === 0) fill(g, (r + i) % 3 ? "#5f5388" : "#a397cb", `M${152 + i * 33 + (r % 2) * 14} ${292 + r * 15} h22 v3.6 h-22Z`);
  for (const x of [166, 298]) fill(g, "#08050f", `M${x} 340 v-30 q9 -16 18 0 v30Z`);
  fill(g, "#1a1330", "M328 262 L346 258 V606 H314Z");
  g.save();
  g.translate(220, 284);
  lit(g);
  g.restore();
  // The gatehouse and its door
  fill(g, across(g, 346, 456, "#6f6299", "#453a68", "#1d1632"), "M346 606 V446 H352 V430 H368 V446 H380 V428 H396 V446 H410 L414 460 L426 454 V436 H440 V446 H456 V606Z");
  fill(g, "#8e82b4", "M372 606 V546 C372 508 430 508 430 546 V606Z");
  fill(g, "#08050f", "M381 606 V550 C381 520 421 520 421 550 V606Z");
  // The crag
  fill(g, down(g, 580, 900, "#574a7c", "#372c59", "#231a40"), "M0 900 L16 840 L4 786 L30 750 L20 692 L50 660 L44 606 L78 574 L92 586 L150 594 L346 598 L470 596 L536 584 L562 602 L548 650 L574 694 L556 744 L580 800 L570 850 L586 900Z");
  fill(g, "#75689f", "M50 660 L44 606 L78 574 L104 590 L92 676 L70 770Z", "M150 594 L200 597 L172 676 L160 780 L138 676Z", "M4 786 L30 750 L60 784 L44 870 L16 840Z", "M262 598 L300 598 L286 660 L262 700Z", "M480 596 L520 590 L500 680 L470 730 L464 660Z", "M200 830 L236 800 L256 850 L230 896Z");
  fill(g, "#1a1230", "M104 590 L150 594 L138 676 L160 780 L118 750 L92 676Z", "M200 597 L262 598 L262 690 L214 700 L196 670Z", "M300 598 L376 606 L350 660 L296 664Z", "M520 590 L536 584 L562 602 L548 650 L574 694 L556 744 L520 740 L500 680Z", "M490 830 L530 770 L580 800 L570 850 L530 880Z", "M290 850 L350 820 L380 890 L320 900Z");
  // Snow on the ledges, and the white shoulder of the hill that the pass crosses
  fill(g, down(g, 650, 790, "#e9e3f2", "#b3a8d0"), "M150 716 C200 650 330 668 420 640 L476 680 L532 770 L496 800 C430 776 300 766 170 736Z");
  fill(g, "#ddd6ec", "M44 606 L78 574 L92 586 L150 594 L124 604 L90 598 L62 622Z", "M20 692 L50 660 L62 676 L34 702Z", "M4 786 L30 750 L46 766 L22 792Z", "M548 650 L574 694 L560 686Z", "M470 596 L536 584 L562 602 L530 604 L500 608Z", "M556 744 L580 800 L560 778Z", "M200 830 L236 800 L242 818 L214 838Z");
  // The pass, narrower and narrower towards the door
  const pass = [curve([0, 878], [180, 880], [460, 862], [512, 804]), curve([512, 804], [530, 762], [300, 764], [170, 728]), curve([170, 728], [90, 700], [250, 676], [360, 660]), curve([360, 660], [440, 646], [420, 626], [401, 606])];
  for (const [dy, color, k] of [[9, "#140d26", 1], [0, "#b8aed2", 1], [-3, "#f4eff8", 0.6]] as const)
    pass.forEach((at, i) => {
      for (let t = 0; t <= 1; t += 0.012) oval(g, at(t)[0], at(t)[1] + dy, (20 - (i + t) * 3) * k, (13 - (i + t) * 2.1) * k, color);
    });
};

/** A flying gallop, forelegs and hind legs flung apart, so that each horse is one clear shape. */
const horse = (g: G, x: number, y: number, c: string, shine: string) => {
  g.save();
  g.translate(x, y);
  for (const [pts, w] of [[[[92, 46], [112, 50], [134, 70]], 8], [[[86, 52], [108, 66], [126, 88]], 8], [[[28, 48], [6, 58], [-16, 74]], 9], [[[30, 54], [16, 76], [-6, 92]], 9]] as [P[], number][]) limb(g, pts, w, c);
  fill(g, c, "M20 36 C6 26 -6 30 -22 46 C-10 42 2 44 18 48Z", "M14 42 C24 24 60 28 82 30 C94 24 100 10 106 0 L110 -12 L117 0 C128 4 138 16 142 24 C140 33 130 34 121 26 C117 38 110 50 98 56 C82 62 52 54 36 60 C20 62 8 54 14 42Z", "M108 -4 C92 0 82 14 72 18 C80 20 78 26 70 30 C82 32 92 30 100 20Z");
  limb(g, [[24, 36], [54, 32], [84, 35]], 4, shine);
  limb(g, [[96, 28], [108, 10], [122, 12]], 3.4, shine);
  g.restore();
};
/** A wheel that stands at y = 144. */
const wheel = (g: G, x: number, r: number) => {
  g.lineWidth = 6;
  g.strokeStyle = "#0a0714";
  g.beginPath();
  g.arc(x, 144 - r, r - 3, 0, 7);
  g.stroke();
  for (let i = 0; i < 4; i++) limb(g, [[x - Math.cos(i * 0.785) * (r - 5), 144 - r - Math.sin(i * 0.785) * (r - 5)], [x + Math.cos(i * 0.785) * (r - 5), 144 - r + Math.sin(i * 0.785) * (r - 5)]], 2.4, "#4d4676");
  oval(g, x, 144 - r, 4, 4, "#7a72a8");
};
/** The two black horses that every carriage of the Count's has before it, and their reins. */
const team = (g: G) => {
  horse(g, 200, 30, "#574d7e", "#8d84b0");
  horse(g, 174, 46, "#0a0714", "#6a628f");
  limb(g, [[118, 60], [200, 62], [286, 62]], 2.6, "#c9a06a");
};

/** 340 x 150, facing right. A black coach behind two black horses, with its lamps lit. */
const COACH: P = [340, 150];
export const coach: Draw = (g) => {
  team(g);
  // The body, hung high between its wheels, with its hood up
  fill(g, "#0a0714", "M14 60 C6 26 40 8 82 12 C92 34 96 50 98 66 L134 70 L140 96 C110 112 50 112 26 100 C16 90 14 74 14 60Z");
  fill(g, "#2d264b", "M22 58 C18 34 44 18 76 20 L82 40 C60 40 40 46 30 62Z");
  fill(g, "#3f2a48", "M50 66 C50 48 80 48 80 66 V80 H50Z");
  limb(g, [[18, 88], [70, 104], [136, 92]], 4, "#7a72a8");
  // The driver, all hat, beard and whip
  fill(g, "#120e22", "M104 70 C104 40 112 30 124 30 C136 32 140 48 142 70Z");
  oval(g, 125, 24, 8, 9, "#c9a894");
  fill(g, "#5a3a2a", "M117 26 H134 L128 44Z");
  limb(g, [[108, 17], [142, 17]], 5, "#0a0714");
  g.fillStyle = "#0a0714";
  g.fillRect(116, 2, 18, 14);
  limb(g, [[128, 46], [146, 52]], 7, "#120e22");
  limb(g, [[146, 52], [160, 16], [196, 6]], 2.4, "#c9a06a");
  wheel(g, 44, 27);
  wheel(g, 122, 21);
  for (const [x, y] of [[100, 56], [144, 78]]) {
    oval(g, x, y, 11, 12, "#ff9a3c");
    oval(g, x, y, 7, 8, "#fff3c4");
  }
};

/** 340 x 150, facing right. The last box on an open cart, behind the same two horses. */
const cart: Draw = (g) => {
  team(g);
  fill(g, "#241a30", "M2 98 H142 V108 H2Z");
  fill(g, down(g, 52, 100, "#a8704e", "#6b4038", "#3a2030"), "M8 62 H134 V100 H8Z");
  fill(g, down(g, 38, 66, "#dba06a", "#8f5f46"), "M2 64 L16 42 H126 L140 64Z");
  for (const x of [30, 104]) fill(g, "#4a2a30", `M${x} 42 h12 v58 h-12Z`);
  limb(g, [[4, 65], [138, 65]], 4, "#3a2030");
  wheel(g, 32, 26);
  wheel(g, 112, 26);
};
/** 230 x 190, facing right. A friend on horseback, with his coat flying behind him. */
const RIDER: P = [230, 190];
const rider =
  (light: string, coat: string, dark: string, hair: string): Draw =>
  (g) => {
    horse(g, 40, 90, "#6a4a56", "#b89492");
    fill(g, across(g, 10, 124, dark, coat, light), "M98 56 C70 58 40 74 4 72 C18 92 40 96 58 104 C66 120 78 128 92 130 L122 128 C128 100 122 66 98 56Z");
    limb(g, [[104, 122], [126, 132], [116, 166]], 14, dark);
    limb(g, [[106, 74], [126, 94], [150, 92]], 13, light);
    oval(g, 152, 92, 6, 6, "#eebf92");
    oval(g, 106, 40, 17, 19, "#ffdcb0");
    fill(g, hair, "M124 34 C122 12 88 10 84 34 C80 46 84 58 92 62 C94 50 98 40 124 34Z");
    oval(g, 115, 41, 2.6, 3.4, "#1c1424");
  };

/** 220 x 130, facing right, in full leap. A wolf of the mountains, or a huge black dog. */
export const WOLF: P = [220, 130];
export const wolf =
  (coat = "#5d5478", dark = "#241c38", shine = "#a79dca", eye = "#ffc04a"): Draw =>
  (g) => {
    for (const p of [[[150, 74], [176, 80], [204, 72]], [[60, 72], [36, 84], [8, 84]]] as P[][]) limb(g, p, 11, dark);
    fill(g, dark, "M42 56 C26 44 12 38 0 20 C-2 40 10 62 34 72Z");
    fill(g, down(g, 14, 92, shine, coat, dark), "M34 62 C46 42 84 42 112 46 C130 42 144 32 156 24 L156 2 L170 16 L180 6 L182 24 C194 28 206 36 216 44 C214 50 206 52 198 52 L206 62 C194 66 184 64 176 60 C168 72 156 82 140 84 C112 90 82 78 60 84 C44 88 28 80 34 62Z");
    limb(g, [[136, 80], [160, 100], [190, 106]], 12, coat);
    limb(g, [[50, 76], [44, 102], [18, 116]], 13, coat);
    fill(g, "#8c1f2c", "M196 51 L206 62 L190 60Z");
    fill(g, "#ffffff", "M200 50 l3 7 l3 -8Z", "M192 61 l3 -6 l3 6Z");
    for (let i = 0; i < 5; i++) limb(g, [[56 + i * 22, 50], [48 + i * 22, 58]], 4, shine);
    limb(g, [[150, 40], [140, 56], [146, 72]], 5, dark);
    oval(g, 184, 34, 5.4, 4.6, eye);
    oval(g, 185, 34, 2, 3.6, "#14060c");
    oval(g, 214, 44, 4.4, 3.6, "#0a0714");
  };

/** 310 x 270, facing left. A schooner in a storm, her sails in rags, and a dead man tied to the wheel. */
export const SHIP: P = [310, 270];
export const ship: Draw = (g) => {
  g.translate(150, 150);
  g.rotate(0.13);
  g.translate(-150, -150);
  for (const [x, y] of [[104, 34], [186, 14]]) limb(g, [[x, y], [x, 190]], 6, "#1d1430");
  limb(g, [[40, 184], [0, 160]], 5, "#1d1430");
  for (const [a, b] of [[104, 0], [104, 262], [186, 104], [186, 274]]) limb(g, [[a, a === 104 ? 36 : 16], [b, b === 0 ? 160 : b === 104 ? 184 : 172]], 1.8, "#4d3a58");
  const sail = down(g, 20, 176, "#fbeed6", "#dcbfae", "#94677a");
  fill(g, sail, "M96 48 L12 158 C40 152 62 160 78 172 L84 150 L76 138 L92 126Z", "M110 52 L160 74 C170 104 170 128 166 160 L152 150 L142 166 L128 154 L110 168Z", "M192 32 L242 62 C250 84 252 100 250 120 L236 112 L230 132 L214 124 L208 146 L192 140Z");
  fill(g, "#5a2338", "M126 84 l16 8 l-6 22 l-10 -6Z", "M206 64 l14 10 l-8 16Z", "M52 132 l12 -6 l-2 16Z");
  for (const [a, b, c, d, w] of [[[112, 56], [122, 90], [120, 130], [114, 164], 9], [[194, 36], [204, 70], [202, 110], [196, 138], 8], [[90, 58], [70, 100], [46, 136], [24, 154], -9]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#a87c86");
  // The hull, with its rail, and the high deck where the wheel is
  fill(g, down(g, 160, 244, "#5a3444", "#2b1830", "#120a1c"), "M28 180 C70 196 160 200 212 190 L216 172 H276 L268 216 C240 240 120 246 84 232 C60 220 42 204 28 180Z");
  limb(g, [[30, 180], [110, 200], [212, 190]], 5, "#c98a62");
  limb(g, [[216, 173], [276, 172]], 5, "#c98a62");
  limb(g, [[64, 206], [150, 222], [262, 204]], 3, "#7a4a4c");
  // The captain, his head on his breast, his hands tied to the spokes
  fill(g, "#120a1c", "M246 172 C244 150 246 134 256 130 C268 132 272 152 270 172Z");
  oval(g, 250, 126, 8.6, 9.6, "#e6cdb8", -0.5);
  fill(g, "#120a1c", "M242 118 C246 108 262 110 262 124 L256 128Z");
  limb(g, [[256, 140], [242, 142], [232, 146]], 6, "#33203a");
  g.lineWidth = 4;
  g.strokeStyle = "#f0b46a";
  g.beginPath();
  g.arc(230, 152, 15, 0, 7);
  g.stroke();
  for (let i = 0; i < 4; i++) limb(g, [[230 - Math.cos(i * 0.785) * 20, 152 - Math.sin(i * 0.785) * 20], [230 + Math.cos(i * 0.785) * 20, 152 + Math.sin(i * 0.785) * 20]], 2.6, "#f0b46a");
};

/** An eye for a small face. */
const eye = (g: G, x: number, y: number, r: number, iris: string) => {
  oval(g, x, y, r, r * 0.74, "#fff8ec");
  oval(g, x - r * 0.22, y, r * 0.58, r * 0.78, iris);
  oval(g, x - r * 0.42, y - r * 0.3, r * 0.2, r * 0.22, "#ffffff");
  limb(g, [[x - r - 1, y - r * 0.5], [x, y - r * 1.15], [x + r + 1, y - r * 0.4]], r * 0.26, "#9a6250");
};
/** Draws something smaller or larger around one point. */
const around = (g: G, x: number, y: number, k: number, draw: () => void) => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.translate(-x, -y);
  draw();
  g.restore();
};

/** 320 x 130. Three storm waves, breaking to the left. */
const WAVES: P = [320, 130];
const waves: Draw = (g) => {
  for (const [x, y, k, light, dark] of [[176, 0, 0.8, "#7a5a94", "#3a2560"], [30, 8, 0.86, "#7a5a94", "#33205a"], [86, 26, 1.05, "#9478b4", "#2a1c50"], [-70, 34, 0.98, "#8468a6", "#2a1c50"], [214, 38, 1, "#8468a6", "#241846"]] as const) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    fill(g, down(g, 0, 100, light, dark), "M-60 130 C-20 110 -6 60 24 30 C40 14 66 2 92 10 C74 14 70 26 78 38 C86 60 120 92 200 104 V130Z");
    for (const [a, b, c, d, w] of [[[40, 34], [20, 66], [0, 96], [-34, 122], 8], [[62, 34], [52, 70], [48, 96], [30, 126], 8], [[76, 48], [82, 76], [96, 100], [120, 124], 8]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#b79ac8");
    fill(g, "#fff2e6", "M20 34 C38 10 70 -4 98 8 C108 12 108 24 98 22 C100 32 90 34 86 26 C84 38 72 36 74 24 C62 24 60 34 50 32 C44 30 40 38 32 40 C26 42 20 40 20 34Z");
    for (const [u, v, r] of [[112, 26, 4], [104, 38, 3.4], [122, 12, 3]]) oval(g, u, v, r, r, "#fff2e6");
    g.restore();
  }
};

/** 150 x 380, facing left. Jonathan in his long coat. */
const JONATHAN: P = [150, 380];
const jonathan: Draw = (g) => {
  // Jonathan's coat, with its short cape
  fill(g, across(g, 40, 160, "#a8683f", "#6b3f36", "#2c1a2a"), "M96 88 C70 94 58 120 56 160 C50 230 48 310 40 368 H140 V88Z");
  for (const [a, b, c, d, w] of [[[80, 160], [68, 230], [72, 300], [58, 366], 10], [[106, 170], [98, 240], [104, 310], [92, 366], 9]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#43262c");
  fill(g, across(g, 40, 150, "#d08a50", "#7d4a3c", "#3a2230"), "M96 84 C66 90 46 120 42 166 C62 178 92 182 128 174 V84Z");
  limb(g, [[60, 140], [38, 180], [26, 200]], 20, "#9a5f44");
  fold(g, [[52, 128], [40, 156], [30, 180], [18, 196]], 7, "#e0a468");
  oval(g, 24, 206, 10, 10, "#eebf92");
  fill(g, "#120b1c", "M42 378 C42 362 60 358 86 362 V378Z", "M92 378 V362 C114 358 128 364 130 378Z");
  around(g, 96, 100, 0.86, () => {
    fill(g, "#e9dcc6", "M66 92 C82 104 108 104 124 90 L132 112 C108 124 80 122 62 112Z");
    oval(g, 106, 58, 30, 38, "#3b2430");
    fill(g, across(g, 58, 126, "#ffd9ac", "#eebf92", "#a8745f"), "M62 46 C64 24 84 16 100 20 C118 24 124 46 122 66 C120 88 106 104 88 104 C72 104 60 88 60 70Z");
    fill(g, "#4a2a2e", "M60 46 C54 32 66 16 80 16 C90 2 112 2 124 14 C140 22 142 50 134 66 L128 92 C122 90 120 84 120 76 L112 88 C108 80 112 64 114 54 C104 46 96 36 94 28 C86 38 74 46 60 46Z");
    for (const [a, b, c, d, w] of [[[94, 28], [84, 12], [70, 24], [62, 40], 6], [[96, 26], [114, 14], [130, 34], [128, 60], 7]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#b0704e");
    eye(g, 72, 64, 7, "#2a1620");
    eye(g, 95, 63, 8, "#2a1620");
    limb(g, [[64, 54], [71, 51], [79, 55]], 4.4, "#3b2430");
    limb(g, [[86, 54], [95, 49], [106, 53]], 4.4, "#3b2430");
    fill(g, "#ffecc8", "M80 60 L64 80 C68 84 76 84 82 82Z");
    limb(g, [[72, 91], [80, 92], [90, 88]], 4, "#8f3a38");
  });
};
/** 230 x 380, facing left. Mina in a pale cloak and Jonathan, holding on to each other behind a lantern. */
const HARKERS: P = [230, 380];
const harkers: Draw = (g) => {
  jonathan(g);
  // Mina, in her hood, with both hands on his arm
  const hood = () => fill(g, across(g, 100, 200, "#fff2dc", "#d3bccb", "#7f6c9a"), "M150 72 C120 74 112 108 120 136 L186 140 C194 106 182 72 150 72Z");
  fill(g, across(g, 90, 214, "#fff2dc", "#d3bccb", "#7f6c9a"), "M136 128 C108 150 98 210 94 270 C92 310 88 340 82 368 C124 382 176 382 222 366 C214 290 208 190 176 128Z");
  for (const [a, b, c, d, w] of [[[126, 190], [114, 250], [120, 310], [104, 368], 11], [[152, 196], [150, 250], [156, 310], [146, 372], 10], [[176, 180], [186, 240], [186, 310], [198, 366], 11]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#a38fb4");
  around(g, 148, 134, 0.84, () => {
    hood();
    fill(g, across(g, 112, 172, "#ffe2bc", "#f7cda4", "#c48f86"), "M118 104 C118 84 132 78 146 80 C162 82 168 98 166 114 C164 134 150 146 138 144 C124 142 116 126 118 104Z");
    fill(g, "#6a3a30", "M115 108 C110 84 130 72 148 78 C166 80 174 98 168 122 C164 106 156 94 142 92 C132 90 122 98 115 108Z");
    eye(g, 127, 112, 6, "#2a1c38");
    eye(g, 147, 112, 7, "#2a1c38");
    limb(g, [[120, 103], [126, 100], [133, 103]], 3.4, "#6a3a30");
    limb(g, [[139, 103], [147, 99], [156, 103]], 3.4, "#6a3a30");
    limb(g, [[127, 131], [134, 132.6], [140, 130]], 3.6, "#b8444a");
    fill(g, "#fff4dc", "M134 110 L124 122 C128 125 133 125 137 123Z");
  });
  fill(g, "#ffffff", "M112 134 l8 -7 l3 6 l9 0 l3 7 l9 -4 l5 6 l9 -5 l4 4 l9 -8 l5 3 l8 -5 l4 14 l-9 6 l-2 7 l-10 -2 l-5 6 l-9 -4 l-6 5 l-8 -6 l-9 2 l-5 -7 l-9 1Z");
  limb(g, [[122, 143], [148, 150], [182, 139]], 4, "#c5b2d2");
  limb(g, [[142, 160], [116, 168], [94, 162]], 19, "#e9d3d0");
  oval(g, 88, 161, 11, 9, "#f7cda4");
  // The lantern
  limb(g, [[24, 210], [24, 222]], 4, "#1d1430");
  fill(g, "#1d1430", "M6 236 C6 220 42 220 42 236 L46 240 H2Z", "M2 284 H46 V292 H2Z");
  fill(g, down(g, 236, 286, "#ffd873", "#fff6cf", "#ffb547"), "M7 240 H41 V284 H7Z");
  for (const x of [7, 41]) limb(g, [[x, 240], [x, 284]], 4, "#1d1430");
  oval(g, 24, 266, 5, 11, "#ffffff");
};

/** 260 x 400, facing left. Doctor Van Helsing, with holy bread in his lifted hand. */
const DOCTOR: P = [260, 400];
const doctor: Draw = (g) => {
  fill(g, "#120b1c", "M92 396 C92 378 112 374 140 378 V396Z", "M150 396 V378 C176 374 196 380 200 396Z");
  fill(g, across(g, 60, 236, "#5a9585", "#265855", "#102434"), "M112 122 C78 132 70 170 76 214 C74 280 70 330 62 382 C110 394 184 394 232 380 C226 320 226 180 196 126Z");
  for (const [a, b, c, d, w] of [[[94, 210], [86, 270], [94, 330], [82, 380], 10], [[190, 200], [204, 270], [198, 330], [212, 380], 12]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#143040");
  // Fur down the front, at the hem, and round the neck
  const fur = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9);
    for (const [k, color] of [[1, "#7d4a38"], [0.68, "#c98f62"], [0.3, "#f0c48e"]] as const)
      for (let i = 0; i <= n; i++) oval(g, x0 + ((x1 - x0) * i) / n - (1 - k) * 4, y0 + ((y1 - y0) * i) / n - (1 - k) * 4, w * k, w * k * (0.8 + (i % 2) * 0.3), color, i);
  };
  fur(138, 160, 126, 368, 11);
  fur(68, 378, 228, 378, 10);
  // The lifted arm, and the bread
  limb(g, [[108, 152], [62, 164], [47, 116]], 34, "#3f7f78");
  fold(g, [[106, 140], [76, 154], [54, 140], [40, 108]], 9, "#b4e0c4");
  fur(34, 104, 60, 102, 11);
  oval(g, 44, 82, 14, 15, "#eebf92");
  for (let i = 0; i < 3; i++) limb(g, [[36 + i * 8, 78], [36 + i * 8, 58]], 7, i % 2 ? "#eebf92" : "#ffd9ac");
  oval(g, 44, 34, 29, 29, "#ffd98a");
  oval(g, 44, 34, 23, 23, "#fffdf0");
  limb(g, [[44, 19], [44, 49]], 5, "#d9953f");
  limb(g, [[30, 32], [58, 32]], 5, "#d9953f");
  // The other arm, folded over his heart
  limb(g, [[202, 164], [226, 232], [172, 240]], 32, "#1d434d");
  fold(g, [[208, 156], [232, 200], [226, 230], [196, 244]], 7, "#3f7f78");
  fur(170, 228, 172, 250, 9);
  oval(g, 154, 238, 14, 11, "#d9a47c");
  for (let i = 0; i < 3; i++) limb(g, [[150, 232 + i * 6], [138, 231 + i * 6]], 6, i % 2 ? "#c48f6c" : "#e6b48a");
  fur(112, 134, 196, 130, 19);
  // Head: red hair thrown back, grey at the temple, a broad forehead, a strong bare chin
  around(g, 150, 130, 0.84, () => {
    oval(g, 162, 66, 42, 48, "#7d3422");
    fill(g, across(g, 104, 192, "#ffdcb0", "#eebf92", "#a06a5a"), "M106 62 C102 28 126 14 152 16 C180 18 192 46 188 78 C186 110 172 138 140 140 C116 138 104 104 106 62Z");
    fill(g, across(g, 110, 210, "#d9784a", "#a04a30", "#542226"), "M106 38 L116 20 L114 6 L132 10 L140 -2 L152 5 L168 -2 L178 10 C208 20 220 58 202 104 L194 98 L190 112 C182 106 180 98 182 88 C186 62 178 44 162 36 C146 28 126 26 106 38Z");
    for (const [a, b, c, d, w] of [[[118, 28], [138, 10], [172, 14], [196, 48], -7], [[146, 28], [176, 28], [198, 56], [196, 92], -7]] as [P, P, P, P, number][]) fold(g, [a, b, c, d], w, "#eeb088");
    fold(g, [[182, 58], [192, 72], [192, 92], [188, 110]], 8, "#d8c4c0");
    oval(g, 184, 88, 7, 11, "#c98a68");
    eye(g, 121, 76, 9, "#1c3050");
    eye(g, 150, 75, 10, "#1c3050");
    limb(g, [[110, 65], [119, 57], [132, 65]], 8, "#8f3f24");
    limb(g, [[138, 65], [150, 55], [166, 63]], 8, "#8f3f24");
    limb(g, [[116, 42], [134, 38], [158, 43]], 3, "#d9a888");
    fill(g, "#fff0d0", "M131 70 L108 97 C114 105 128 105 136 100Z");
    limb(g, [[118, 118], [130, 121], [146, 115]], 5, "#8f3f3a");
    limb(g, [[158, 96], [162, 108], [156, 122]], 4, "#b98068");
  });
};
/** The garland of garlic flowers round his neck. */
const garland: Draw = (g) => {
  for (let i = 0; i < 13; i++) {
    const a = -0.26 + (i / 12) * 3.66;
    const [x, y] = [152 + Math.cos(a) * 50, 150 + Math.sin(a) * 62];
    if (i % 2) limb(g, [[x, y], [x + 8, y + 15]], 6, "#8fc07a");
    for (let k = 0; k < 5; k++) oval(g, x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 6.4, 6.4, "#fffdf4");
    oval(g, x, y, 4, 4, "#e9c35a");
  }
};

/** 240 x 240. A shaving glass in a silver frame. It shows a room, and a lamp that nobody holds. */
const MIRROR: P = [240, 240];
export const mirror: Draw = (g) => {
  g.translate(120, 120);
  g.rotate(-0.2);
  oval(g, 0, 0, 116, 108, down(g, -108, 108, "#ffffff", "#aab4d2", "#4c5479"));
  oval(g, 0, 0, 105, 97, "#3c426a");
  for (let i = 0; i < 28; i++) oval(g, Math.cos(i * 0.2244) * 110, Math.sin(i * 0.2244) * 102, 5, 5, i % 2 ? "#ffffff" : "#8790b4");
  const glass = new Path2D();
  glass.ellipse(0, 0, 97, 89, 0, 0, 7);
  g.save();
  g.clip(glass);
  // An empty room at first light
  fill(g, down(g, -90, 40, "#1d2450", "#3a4680", "#5f6ea6"), "M-100 -92 H100 V40 H-100Z");
  fill(g, down(g, 36, 92, "#39437a", "#171b40"), "M-100 40 H100 V92 H-100Z");
  fill(g, "#7886b8", "M-78 42 V-30 C-78 -66 -28 -66 -28 -30 V42Z");
  fill(g, "#141632", "M-70 42 V-28 C-70 -56 -36 -56 -36 -28 V42Z");
  const light = g.createRadialGradient(-42, -36, 4, -42, -36, 84);
  light.addColorStop(0, "#fff0b8");
  light.addColorStop(0.3, "#ffb65a99");
  light.addColorStop(1, "#ffcf7a00");
  oval(g, -42, -36, 84, 84, light);
  g.rotate(0.2);
  g.scale(-1.12, 1.12);
  g.translate(-344, -188);
  lamp(g);
  g.restore();
  for (const p of [[[-20, -88], [-8, -40], [-60, 0], [-90, 30]], [[-8, -40], [40, -56], [92, -40]], [[-60, 0], [-52, 40], [-30, 88]]] as P[][]) for (let i = 1; i < p.length; i++) limb(g, [p[i - 1], p[i]], 3, "#f4f7ff");
};

/** 330 x 150. The last box, open in the snow, with nothing in it but earth. */
const BOX: P = [330, 150];
export const box: Draw = (g) => {
  // The lid, thrown off
  fill(g, "#3a2030", "M8 128 L62 34 L82 40 L30 142Z");
  fill(g, "#8f5f46", "M2 122 L58 28 L74 34 L20 134Z");
  limb(g, [[14, 116], [62, 40]], 3, "#4a2a30");
  fill(g, "#1c0f1c", "M66 62 L282 42 L318 74 L96 98Z");
  fill(g, "#4a3040", "M82 66 L276 49 L302 72 L104 92Z");
  for (let i = 0; i < 13; i++) oval(g, 104 + i * 15, 77 - i * 1.5 + (i % 3) * 3, 13, 7, i % 2 ? "#6a4650" : "#38222e");
  fill(g, down(g, 74, 148, "#a8704e", "#6b4038", "#3a2030"), "M92 96 L320 72 V116 L94 146Z");
  fill(g, "#55303a", "M62 60 L94 96 L95 146 L66 104Z");
  for (const k of [0.36, 0.68]) limb(g, [[94, 96 + k * 50], [319, 72 + k * 44]], 3, "#3a2030");
  for (const [x, y] of [[126, 94], [292, 77]]) fill(g, "#4a2a30", `M${x} ${y} l14 -1.6 l1 47 l-14 2Z`);
  limb(g, [[92, 96], [320, 72]], 5, "#dba06a");
  limb(g, [[64, 60], [92, 94]], 5, "#c98a62");
};

/** 130 x 240. One of the many doors of the castle: oak and iron in a stone arch. */
const DOOR: P = [130, 240];
const door: Draw = (g) => {
  fill(g, across(g, 0, 130, "#8d80b8", "#5f5388", "#31274c"), "M2 240 V76 C2 -22 128 -22 128 76 V240Z");
  fill(g, across(g, 16, 114, "#7a4a3c", "#4a2a30", "#241420"), "M16 240 V80 C16 0 114 0 114 80 V240Z");
  for (const x of [40, 65, 90]) limb(g, [[x, 30], [x, 238]], 3, "#1d1020");
  for (const y of [84, 190]) limb(g, [[18, y], [112, y]], 9, "#120b1c");
  g.lineWidth = 6;
  g.strokeStyle = "#c3cce4";
  g.beginPath();
  g.arc(96, 142, 11, 0, 7);
  g.stroke();
};

/** 200 x 100. A bat with its wings spread. */
export const BAT: P = [200, 100];
export const bat =
  (dark = "#0a0714", bones = "#4d4676"): Draw =>
  (g) => {
    fill(g, dark, "M100 34 C110 34 114 40 116 46 C132 30 158 14 198 8 C184 26 180 42 182 60 C170 50 158 52 150 68 C140 58 128 62 120 76 C114 80 108 90 100 98 C92 90 86 80 80 76 C72 62 60 58 50 68 C42 52 30 50 18 60 C20 42 16 26 2 8 C42 14 68 30 84 46 C86 40 90 34 100 34Z", "M86 42 L84 14 L98 32Z", "M114 42 L116 14 L102 32Z");
    for (const d of [-1, 1]) for (const [x, y] of [[94, 10], [80, 56], [50, 64]]) limb(g, [[100 + d * 14, 48], [100 + d * x * 0.6, 26], [100 + d * x, y]], 2.6, bones);
  };

const night = "#0a0614";
const flame = ramp("#fffbe0", "#ffd45a", "#f08a34");
const amber = ramp("#ffe0a0", "#e88a3c", "#8a2f34");
const snow = ramp("#cfc8e4", "#8d82b6", "#544a80", "#2c2450", "#191230");
const ash = ramp("#6d4238", "#b87c50", "#ecc68a", "#fff3d6");

/** Light around a flame: letters that drift outwards and grow faint. */
const halo = (s: Sheet, part: number, x: number, y: number, r: number, n: number, z: number, c = amber) => {
  for (let i = 0; i < n; i++) {
    const [a, d] = [s.r() * 6.283, Math.pow(s.r(), 0.8)];
    s.add({ x: x + Math.cos(a) * d * r, y: y + Math.sin(a) * d * r, z, size: s.range(10, 17), rot: a + 1.57, color: c(d + s.soft() * 0.1), alpha: 0.42 * (1 - d) + 0.05, part, flow: [Math.cos(a) * 26, Math.sin(a) * 26], speed: 0.14, sway: 0.3, glow: 0.8 });
  }
};

/** Horses, wolves and their riders all gallop in step. */
const gallop = hop(9, 0.34, 0.03);
/** As a lizard goes down a wall: a hand, a foot, and a rest. */
const creep: Live = (t) => {
  const a = (t * Math.PI) / 0.85;
  return [Math.sin(a) * 6, -Math.max(0, Math.sin(a * 2)) * 8, Math.sin(a) * 0.06, 1];
};
/** What somebody holds goes where they go. `dx` and `dy` tell where it is, from the middle of who holds it. */
const held = (dx: number, dy: number, deeds: Deed[]): Deed[] =>
  deeds.map((d) => {
    if (!d.to) return d;
    const { to: [x, y], size = 1, turn = 0 } = d;
    return { ...d, to: [x + (dx * Math.cos(turn) - dy * Math.sin(turn)) * size - dx, y + (dx * Math.sin(turn) + dy * Math.cos(turn)) * size - dy] };
  });
/** The great dark door, seen from the foot of the crag. */
const GATE: P = [1501, 486];
/** Goes to that door from a place in the picture, and gets smaller on the way. */
const toGate = (x: number, y: number, size: number) => ({ to: [GATE[0] - x, GATE[1] - y] as P, size });

export const draculaScene: Scene = {
  paint() {
    const s = new Sheet(31);
    /** Paints a figure at a size. With a `piece`, only that much of it, so that a face can have finer letters than a coat. */
    const set = (draw: Draw, [w, h]: P, x: number, y: number, k: number, part: number, z: number, step: number, { piece: [u, v, bw, bh] = [0, 0, w, h], ...o }: Partial<Parameters<typeof letterize>[2]> & { piece?: [number, number, number, number] } = {}) =>
      letterize(s, (g) => (g.scale(k, k), g.translate(-u, -v), draw(g)), { x: x + (o.flip ? w - u - bw : u) * k, y: y + v * k, w: bw * k, h: bh * k, part, z, step, size: 3 + step * 1.6, sway: 0.08, outline: night, ...o });

    skyLetters(s, "crimson", -150, 830);
    // A low, enormous moon, with its seas
    halo(s, SCENERY, 1440, 170, 470, 280, -5.7);
    const seas = [[1350, 60, 70], [1550, 120, 86], [1320, 270, 80], [1580, 300, 60], [1460, 20, 44]];
    disc(s, 1440, 170, 262, ramp("#f4eae0", "#dcc3b8"), SCENERY, -5.45, { size: 25, gap: 11 });
    disc(s, 1440, 170, 270, ramp("#fffdf6", "#f8efe4", "#e6cfc6"), SCENERY, -5.4, { size: 18, gap: 14 });
    for (let i = 0; i < 400; i++) {
      const [x, y, r] = s.pick(seas);
      const [a, d] = [s.r() * 7, Math.sqrt(s.r()) * r];
      s.add({ x: x + Math.cos(a) * d * 1.2, y: y + Math.sin(a) * d * 0.8, z: -5.3, size: s.range(13, 22), rot: s.soft() * 0.4, color: ramp("#c2a9ac", "#d8c4bf")(s.r()), alpha: 0.5, part: SCENERY, sway: 0.05 });
    }
    // Crags beyond crags
    const ranges: [string, string, number, number[][]][] = [
      ["#9c4258", "#64284c", -4.9, [[-40, 600], [120, 480], [290, 560], [430, 440], [600, 580], [724, 540], [846, 440], [960, 570], [1064, 500], [1190, 590], [1330, 540], [1500, 620]]],
      ["#573563", "#2a1a3e", -4.5, [[20, 640], [200, 690], [360, 610], [520, 700], [690, 640], [780, 700], [910, 610], [1010, 690], [1120, 640], [1260, 700], [1420, 690], [1590, 590]]],
    ];
    for (const [bright, dark, z, peaks] of ranges)
      for (let x = -60; x < 1680; x += 13) {
        const far = ([p, y]: number[]) => y + Math.abs(x - p) * 1.1;
        const near = peaks.reduce((a, b) => (far(a) < far(b) ? a : b));
        const h = far(near) + Math.abs(((x + 40) % 62) - 31) * 0.7 + Math.abs((x % 26) - 13) * 0.9 - 14 + s.soft() * 6;
        for (let y = h; y < (z < -4.6 ? 720 : 836); y += 18) {
          const left = x < near[0] + 12 * Math.sin(y * 0.05);
          s.add({ x: x + s.soft() * 4, y, z, size: 35, rot: (left ? -0.8 : 0.8) + s.soft() * 0.2, color: left && y < near[1] + 40 + s.soft() * 16 ? hex("#b87584") : ramp(left ? bright : dark, dark)((y - h) / 220 + s.soft() * 0.1), alpha: z < -4.6 ? 0.62 : 0.5, part: SCENERY, sway: 0.02 });
        }
      }
    // The sea, with the last light lying on it
    for (let r = 0; r < 17; r++) {
      const t = r / 16;
      for (let x = 1690 - t * 120 + s.soft() * 16; x < 1990; x += 11 + t * 7) s.add({ x: x + s.soft() * 5, y: 520 + Math.pow(t, 1.2) * 290 + Math.sin(x * 0.03 + r) * (1 + t * 5), z: -3.9, size: r < 2 ? 15 : 24 + t * 14, rot: s.soft() * 0.12, color: r < 2 ? hex("#ffc27a") : ramp("#b8444a", "#6d2c56", "#3a2558", "#241a46")(t * 1.2 + s.soft() * 0.14), alpha: Math.min(0.95, 0.55 + t * 0.7), part: SCENERY, flow: [-40, 0], speed: s.r() < 0.3 ? 0.06 : 0, sway: 0.2 });
    }
    // Snow, blue in the shadow, and the fir woods behind it
    const land = (x: number) => 806 + Math.sin(x * 0.006 + 1) * 16 + Math.sin(x * 0.017) * 6;
    for (let r = 0; r < 20; r++) {
      const t = r / 19;
      for (let x = -80; x < 2000; x += 13 + t * 13) {
        const y = land(x) + Math.pow(t, 1.15) * 290;
        // Above the painted ground the snow must hide the sky; below it, it can be thin and calm.
        s.add({ x: x + s.soft() * 7, y, z: -2.7 + t * 4, size: 22 + t * 16, rot: Math.cos(x * 0.006 + 1) * 0.1 + s.soft() * 0.14, color: snow(0.12 + t * 0.66 + Math.sin(x * 0.009 + r * 0.5) * 0.08 + s.soft() * 0.07), alpha: y < 858 ? 0.95 : 0.52, part: SCENERY, sway: 0.05 });
      }
    }
    for (let i = 0; i < 52; i++) {
      const x = i < 26 ? i * 26 + s.soft() * 12 : 640 + (i - 26) * 24 + s.soft() * 10;
      const [h, foot] = [s.range(52, i < 26 ? 150 : 90), land(x) + s.range(2, 16)];
      for (let k = 0; k < 9; k++) for (const d of [-1, 0, 1]) s.add({ x: x + d * k * h * 0.022, y: foot - h + (k * h) / 9 + Math.abs(d) * 4, z: -2.64, size: h * 0.12 + k * 1.1, rot: d * 0.6, color: ramp("#1b1430", "#0d0918", "#2c2348")(s.r()), alpha: 0.56, part: SCENERY, sway: 0.05 });
    }
    // Eyes in the wood
    for (const [x, y] of [[96, 806], [262, 790], [318, 812], [474, 796], [590, 808]]) for (const d of [-7, 7]) s.add({ x: x + d, y: y + d * 0.12, z: -2.6, size: 9, rot: d * 0.03, color: hex("#ffc04a"), part: SCENERY, sway: 0.02, glow: 0.6 });
    // Falling snow, and mist that creeps along the ground
    for (let i = 0; i < 330; i++) s.add({ x: s.range(0, 1980), y: s.range(-150, 1080), z: s.range(-2, 2.4), size: s.range(5, 11), rot: s.r() * 6, color: hex("#f4effa"), alpha: s.range(0.35, 0.85), part: SCENERY, flow: [36, 190], speed: s.range(0.05, 0.12), sway: 1 });
    for (let i = 0; i < 380; i++) s.add({ x: s.range(0, 1960), y: 800 + s.soft() * 64, z: s.range(-2.5, -0.5), size: s.range(24, 42), rot: s.soft() * 0.2, color: hex("#c3b8e6"), alpha: s.range(0.1, 0.28), part: SCENERY, flow: [160, 0], speed: 0.035, sway: 0.6 });

    // 0: the castle on its crag, the coach on the pass, and the wolves behind it
    s.name(0, "crag", { from: [0, 160] });
    set(castle, CASTLE, 1100, -92, 1, 0, -2.5, 7, { sway: 0.03, piece: [0, 590, 620, 310] });
    s.name(0, "castle", { from: [0, 120] });
    set(castle, CASTLE, 1100, -92, 1, 0, -2.5, 7, { sway: 0.03, piece: [0, 0, 620, 590] });
    s.rest(0);
    halo(s, 0, 1340, 226, 90, 110, -2.35);
    s.name(0, "window", { live: rock(1.7, 0, 0, 0, 0.05), then: [{ cue: "lit", over: 0.6, size: 1.5 }, { cue: "coach", size: 1 }] });
    set(lit, [40, 66], 1320, 192, 1, 0, -2.3, 3.4, { fine: true });
    // First it goes by close to us, with Jonathan inside
    const ride: Deed[] = [
      { cue: "black coach", over: 0, to: [-340, 40], size: 0.7 },
      { cue: "climbed", over: 3.4, to: [-60, 30], size: 0.85 },
      { cue: "Inside", over: 1.4, to: [0, 0], size: 1.1 },
      { cue: "sell", over: 2, to: [70, -20], size: 0.95 },
      { cue: "nobleman", over: 2.6, to: [190, -170], size: 0.5 },
      { cue: "village", over: 0.9, gone: 1 },
    ];
    s.name(0, "Jonathan", { passing: true, live: gallop, then: held(-166, -14, [{ cue: "Jonathan", over: 0, to: [0, 0], size: 1.1 }, ...ride.slice(3)]) });
    set(jonathan, JONATHAN, 1202, 872, 0.68, 0, -1, 2.6, { piece: [50, 4, 84, 100], fine: true });
    s.name(0, "black coach", { passing: true, live: gallop, then: ride });
    set(coach, COACH, 1160, 800, 1.7, 0, -1.1, 4.4, { outline: undefined });
    s.name(0, "wolves", { live: gallop, then: [{ cue: "wolves", over: 0, to: [-130, 40], size: 1.7 }, { cue: "running", over: 2.4, to: [-90, 60] }, { cue: "sell", over: 2.4, to: [90, 60], size: 1.5 }, { cue: "village", over: 2, to: [0, 0], size: 1 }, { cue: "was gone", over: 3, to: [330, -90], gone: 1 }] });
    set(wolf("#6a628f", "#2c2348", "#b3a8d0"), WOLF, 1118, 736, 0.5, 0, -1.25, 3.1, { fine: true });
    s.name(0, "wolves", { live: gallop, then: [{ cue: "wolves", over: 0, to: [-140, 150], size: 1.3 }, { cue: "running", over: 2.4, to: [-110, 130] }, { cue: "sell", over: 2.4, to: [110, 80], size: 1.3 }, { cue: "village", over: 2, to: [0, 0], size: 1 }, { cue: "was gone", over: 3, to: [380, -90], gone: 1 }] });
    set(wolf("#8d84b0", "#3a3158", "#e4def0"), WOLF, 1006, 772, 0.78, 0, -1.2, 3.8, { fine: true });
    // His name alone raises a shadow over the castle
    s.name(0, "Count Dracula", { passing: true, from: [0, 220], live: rock(6, 6, 5, 0.01, 0.01), fades: [0, 1], then: [{ cue: "crossed", over: 2, to: [20, -20], size: 1.08 }, { cue: "that name", over: 3, gone: 1 }] });
    const shadow = s.marks.length;
    set(count, COUNT, 740, -140, 1.9, 0, -3, 8, { piece: [40, 0, 230, 300], outline: undefined, color: (c) => (c[0] > 0.6 && c[1] < 0.2 ? [1, 0.25, 0.16] : [c[0] * 0.2 + 0.07, c[1] * 0.12 + 0.01, c[2] * 0.2 + 0.08]) });
    for (const m of s.marks.slice(shadow)) m.alpha = 0.85 * Math.min(1, Math.max(0, (400 - m.y) / 260));
    s.name(0, "village", { live: gallop, then: [{ cue: "village", over: 0, to: [150, 80], size: 1.1 }, { cue: "crossed", over: 2.6, to: [0, 0], size: 1 }, { cue: "was gone", over: 2.6, to: [-170, 50], gone: 1 }] });
    set(coach, COACH, 1272, 552, 0.82, 0, -1.8, 3.2, { flip: true, outline: undefined, fine: true });
    s.name(0, "left him", { passing: true, live: breathe, then: [{ cue: "door", over: 1, size: 1.3 }, { cue: "was gone", over: 7, gone: 1 }] });
    set(jonathan, JONATHAN, 1476, 424, 0.27, 0, -1.7, 2.6, { fine: true });

    // 1: the Count at his door, and the glass in which he is not
    s.rest(1);
    shade(s, 1, 870, 1040, 190, 16, 0.7, "#0d0918");
    room(s, 1, "polite", { color: "#2a1830" }, chamber);
    s.name(1, "opened the door", { passing: true, live: rock(1.7, 0, 0, 0, 0.04), then: [{ cue: "polite", over: 2, gone: 1 }] });
    halo(s, 1, GATE[0], GATE[1] - 14, 80, 120, -1.7);
    set(lit, [40, 66], 1479, 434, 1.1, 1, -1.75, 3.2);
    // He comes out of that door, and grows until he stands before us
    const host: Deed[] = [
      { cue: "old man", over: 0, ...toGate(865, 628, 0.12) },
      { cue: "opened", over: 2.8, to: [0, 0], size: 1 },
      { cue: "moustache", over: 1.6, to: [130, 90], size: 1.32 },
      { cue: "polite", over: 1, to: [150, 130], size: 1.32, turn: 0.09 },
      { cue: "servants", over: 1.6, to: [0, 0], size: 1, turn: 0 },
      { cue: "he stood", over: 1.6, to: [300, 0], size: 1, turn: 0 },
      { cue: "threw", over: 0.5, to: [360, 0], size: 1.06, turn: 0.12 },
      { cue: "out into", over: 1, to: [300, 0], size: 1, turn: 0 },
      { cue: "the snow", over: 6, gone: 1 },
    ];
    s.name(1, "old man", { live: breathe, then: host });
    set(count, COUNT, 688, 298, 1, 1, 0.8, 4.2, { piece: [0, 0, 400, 270], fine: true });
    set(count, COUNT, 688, 298, 1, 1, 0.8, 5.6, { piece: [0, 270, 400, 480] });
    s.name(1, "lamp", { live: rock(1.7, 1, 1, 0, 0.03), then: held(214, -167, host.slice(2)) });
    halo(s, 1, 1072, 460, 190, 380, 0.6);
    disc(s, 1074, 464, 14, flame, 1, 0.95, { size: 9, glow: 0.7 });
    s.name(1, "behind Jonathan", { passing: true, from: [200, 0], live: rock(1.1, 2, 2, 0.025), then: [{ cue: "nobody", live: tremble(2) }, { cue: "threw", over: 0.6, to: [70, 20], turn: 0.1 }, { cue: "the snow", over: 5, gone: 1 }] });
    set(jonathan, JONATHAN, 1244, 690, 0.88, 1, 1.4, 4, { flip: true, fine: true });
    // Thrown out, it sinks into the snow
    s.name(1, "The mirror", {
      live: rock(4, 2, 2, 0.02),
      fades: [0, 1],
      then: [
        { cue: "The mirror", over: 0, to: [390, -260], size: 1.1 },
        { cue: "nobody", over: 1.6, to: [400, -290], size: 1.45 },
        { cue: "The Count", over: 1, to: [330, -520], size: 1, turn: 1.5 },
        { cue: "glass", over: 0.9, to: [470, -590], size: 0.4, turn: 5 },
        { cue: "into the", over: 0.7, to: [500, -520], size: 0.12, gone: 1 },
      ],
    });
    set(mirror, MIRROR, 1022, 862, 0.86, 1, 1.6, 4.5, { fine: true });

    // 2: head down on the wall, over the abyss, while the bats leave the towers
    room(s, 2, "Then", { until: "only way", color: "#241832" }, corridor);
    s.name(2, "dark shape", {
      outside: true,
      live: creep,
      after: (t) => [Math.sin(t * 1.2) * 2.5, 6 + Math.sin(t * 0.15) * 16 + Math.sin(t * 1.2) * 1.5],
      then: [
        { cue: "dark shape", over: 0, to: [0, -190], size: 0.5 },
        { cue: "came out", over: 1.8, to: [0, -160], size: 0.75 },
        { cue: "It was", over: 1.2, to: [0, -130], size: 0.95 },
        { cue: "crept", over: 3, to: [0, -20], size: 1 },
        { cue: "lizard", over: 1.6, to: [0, 60] },
        { cue: "cloak spread", over: 1.6, to: [0, 90], size: 1.4 },
        { cue: "Then", over: 4.4, to: [-20, 330], size: 0.9 },
        { cue: "prisoner", over: 2, gone: 1 },
      ],
    });
    set(climber, CLIMBER, 1238, 266, 0.94, 2, -1.9, 4, { fine: true });
    s.name(2, "Jonathan", { passing: true, live: rock(1.7, 0, 0, 0, 0.01), then: [{ cue: "tried", over: 1.6, gone: 1 }] });
    set(lit, [40, 66], 806, 694, 5, 2, 1.2, 6);
    s.name(2, "Jonathan", {
      passing: true,
      live: breathe,
      then: [
        { cue: "It was", live: tremble(2) },
        { cue: "tried", over: 0.9, to: [330, 10], live: hop(16, 0.3, 0.06) },
        { cue: "every door was", over: 0.8, to: [530, 10] },
        { cue: "locked", over: 0.7, to: [730, 10], live: tremble(3) },
        { cue: "prisoner", over: 1.4, to: [560, 40], live: breathe },
        { cue: "only way", over: 1.6, gone: 1 },
      ],
    });
    set(jonathan, JONATHAN, 846, 722, 0.8, 2, 1.9, 4, { flip: true, fine: true });
    s.name(2, "tried", { passing: true, from: [0, 160], then: [{ cue: "locked", live: tremble(2) }, { cue: "only way", over: 2, gone: 1 }] });
    for (const x of [1240, 1440, 1640]) set(door, DOOR, x, 770, 1, 2, 1.4, 5);
    s.name(2, "only way", { passing: true, live: breathe, then: [{ cue: "was down", over: 1.8, to: [0, 170], live: creep }, { cue: "wall and", over: 2.2, to: [-10, 340] }, { cue: "took it", over: 5, to: [-20, 520], gone: 1 }] });
    set(jonathan, JONATHAN, 1312, 150, 0.4, 2, -1.7, 2.8, { fine: true });
    const flock = [[1262, 110, 0.24], [1206, 30, 0.34], [1110, 96, 0.44], [1040, -20, 0.52], [900, 110, 0.62], [796, -30, 0.84]];
    flock.forEach(([x, y, k], i) => {
      if (i === 0) s.name(2, "towers", { outside: true, live: rock(1.3, 6, 9, 0.06, 0.05), then: [{ cue: "towers", over: 0, to: [90, 50], size: 0.4 }, { cue: "towers", over: 3.4, to: [0, 0], size: 1 }] });
      if (i === 3) s.name(2, "Bats", { outside: true, live: rock(1.1, 7, 12, 0.05, 0.06), then: [{ cue: "Bats", over: 0, to: [350, 60], size: 0.3 }, { cue: "Bats", over: 2.8, to: [0, 0], size: 1 }] });
      set(bat(), BAT, x, y, k, 2, -1.5 + k, 3.4, { outline: undefined });
    });

    // 3: the ship, the storm and the dog
    room(s, 3, 0, { until: "Below", color: "#1c2340", open: true }, harbour);
    // Down there the lantern swings, and the whole ship groans
    room(s, 3, "Below", { color: "#24140f", bare: true, live: rock(5, 14, 7, 0.022) }, hold);
    s.name(3, "ship", {
      outside: true,
      from: [260, 0],
      live: rock(3.4, 10, 12, 0.09),
      after: rock(15.7, 9, 6, 0.01),
      then: [
        { cue: "ship", over: 0, to: [30, 60], size: 1.1 },
        { cue: "ran", over: 4, to: [-330, 200], size: 1.5 },
        { cue: "people", over: 2, to: [-360, 190] },
        { cue: "captain", over: 1.8, to: [-350, 160], size: 2.1 },
        { cue: "tied", over: 2, to: [-390, 140], size: 2.4 },
        { cue: "struck", over: 0.6, to: [-340, 240], size: 1.5, turn: -0.18, live: rock(6, 2, 2, 0.012) },
        { cue: "Below", over: 3, to: [0, 0], size: 1, turn: 0 },
      ],
    });
    set(ship, SHIP, 1650, 372, 0.88, 3, -1.9, 4.2, { fine: true });
    s.name(3, "storm", { outside: true, live: rock(7, 9, 5, 0.012) });
    set(waves, WAVES, 1626, 574, 1.02, 3, -1.8, 5, { outline: undefined });
    s.rest(3);
    for (let i = 0; i < 90; i++) s.add({ x: s.range(1640, 1930), y: 596 + s.soft() * 44, z: -1.7, size: s.range(6, 13), rot: s.r() * 6, color: hex("#fff2e6"), alpha: 0.8, part: 3, flow: [-60, -26], speed: 0.3, sway: 0.5 });
    // While the storm lasts, the sea is all round us, and lightning stands in the sky
    s.name(3, "ran", { passing: true, outside: true, from: [300, 160], live: rock(3.4, 26, 14, 0.02), then: [{ cue: "the sand", over: 2.4, to: [0, 110] }, { cue: "Below", over: 2.4, to: [0, 330], gone: 1 }] });
    set(waves, WAVES, 1290, 730, 2.2, 3, 0.95, 9, { outline: undefined });
    s.name(3, "storm", { passing: true, outside: true, live: (t) => [0, 0, 0, 1, t % 2.4 < 0.3 ? 0 : 1], then: [{ cue: "struck", over: 0.5, gone: 1 }] });
    set((g) => trace(g, "#fff3d0", 9, "M120 6 L66 128 L124 146 L44 306 L88 318 L8 462", "M124 146 L168 236 L150 244 L176 330"), [190, 470], 960, -120, 1, 3, -3.6, 4, { outline: undefined, glow: 0.9 });
    s.name(3, "storm", { passing: true, outside: true, from: [-60, 200], live: rock(2.9, 30, 16, 0.025), then: [{ cue: "the sand", over: 2.4, to: [0, 110] }, { cue: "Below", over: 2, to: [0, 330], gone: 1 }] });
    set(waves, WAVES, 850, 780, 2.3, 3, 1, 9, { outline: undefined });
    s.name(3, "huge", {
      outside: true,
      live: rock(1.7, 2, 2, 0.02),
      after: rock(15.7, 9, 6, 0.01),
      then: [
        { cue: "huge", over: 0, to: [-300, 40], size: 1.2 },
        { cue: "leapt", over: 0.7, to: [-430, -50], size: 1.5, turn: 0.25 },
        { cue: "off", over: 0.8, to: [-540, 170], size: 1.9, turn: -0.12 },
        { cue: "vanished", over: 2.2, to: [-650, 190], turn: 0, gone: 1, live: gallop },
      ],
    });
    set(wolf("#1d1830", "#07050f", "#6a628f", "#ff5a3c"), WOLF, 1642, 604, 0.72, 3, 1.1, 3.4, { flip: true });
    s.name(3, "fifty boxes", { passing: true, from: [0, 260], then: [{ cue: "earth", over: 1.4, to: [0, -12], size: 1.05 }, { cue: "arrived", over: 9, gone: 1 }] });
    for (const [y, k, z] of [[800, 0.62, 1.77], [905, 0.8, 1.8]]) for (let i = 0; i < 4; i++) set(box, BOX, 850 + i * 330 * k * 1.02 + (k < 0.7 ? 60 : 0), y, k, 3, z, 5.6);
    // He lies in one of them, and opens his eyes
    const lying = (rest: boolean) => set((g) => (g.translate(0, FACE[0]), g.rotate(-Math.PI / 2), face(rest)(g)), [FACE[1], FACE[0]], 1190, 896, 0.46, 3, 1.84, 2.8);
    s.name(3, "slept", { passing: true, from: [0, 60], live: rock(3.4, 0, 1, 0, 0.01), then: [{ cue: "arrived", over: 3, gone: 1 }] });
    lying(true);
    s.name(3, "He had", { passing: true, live: rock(3.4, 0, 1, 0, 0.01), then: [{ cue: "arrived", over: 9, gone: 1 }] });
    lying(false);

    // 4: Mina and Jonathan with their lantern, and Van Helsing with the bread and the garlic
    // When he flees, they all go after him.
    const after = (x: number, y: number): Deed => ({ cue: "home", over: 5, ...toGate(x, y, 0) });
    const stands = rock(5, 1, 1, 0.005, 0.003);
    s.rest(4);
    shade(s, 4, 1430, 1024, 210, 12, 0.9, "#0d0918");
    room(s, 4, "Old Doctor", { until: "he fled", color: "#3a2c54" }, chapel);
    s.name(4, "lantern", { live: rock(1.7, 1, 1, 0, 0.05), then: [after(1453, 923)] });
    halo(s, 4, 1449, 922, 90, 120, 1.05);
    s.name(4, "Jonathan", { from: [280, 0], live: stands, then: [{ cue: "lantern", live: breathe }, { cue: "hunted", over: 1, to: [-20, 0], live: hop(8, 0.34, 0.015) }, { cue: "daylight", over: 1, to: [0, 0], live: stands }, after(1528, 830)] });
    set(harkers, HARKERS, 1428, 690, 0.88, 4, 1, 5.3);
    set(harkers, HARKERS, 1428, 690, 0.88, 4, 1.02, 3, { piece: [52, 8, 134, 132], fine: true });
    const lifts: Deed[] = [{ cue: "held up", over: 1.4, to: [-30, -110], size: 1.3 }, { cue: "he wore", over: 1.2, to: [0, 0], size: 1 }];
    s.name(4, "Old Doctor", { from: [300, 0], live: stands, then: [...lifts, after(1327, 796)] });
    set(doctor, DOCTOR, 1220, 678, 0.88, 4, 1.1, 5.3);
    set(doctor, DOCTOR, 1220, 678, 0.88, 4, 1.12, 3, { piece: [10, 0, 200, 122], fine: true });
    s.name(4, "garlic", { live: stands, then: [after(1355, 834)] });
    set(garland, DOCTOR, 1220, 678, 0.88, 4, 1.11, 5.3, { piece: [84, 116, 140, 120], outline: undefined });
    // The light of the bread puts an end to one box after another
    s.name(4, "holy bread", { live: rock(1.7, 0, 0, 0, 0.06), then: [...held(-66, -90, [{ cue: "holy bread", over: 0, to: [-30, -110], size: 1.3 }, lifts[1]]), { cue: "living", over: 0.8, to: [-30, 0], size: 1.7 }, { cue: "Jonathan", size: 1 }, { cue: "to him", over: 0.9, to: [510, 10], size: 1.4 }, { cue: "one by one", over: 0.8, to: [510, 130] }, { cue: "last", over: 1, to: [0, 0], size: 1 }, after(1261, 706)] });
    halo(s, 4, 1259, 708, 84, 130, 1.05, ramp("#fffdf0", "#ffe6a8", "#e8a04a"));
    for (const [i, end] of (["to him", "one by one", "fled"] as const).entries()) {
      s.name(4, "his boxes", { passing: true, from: [0, 140], fades: [0, -1], then: i < 2 ? [{ cue: end, over: 2, gone: 1, live: tremble(3) }] : [{ cue: end, over: 3, ...toGate(1769, 965, 0) }] });
      set(box, BOX, 1640, 650 + i * 122, 0.78, 4, 1.2 + i * 0.03, 4.4);
    }
    s.name(4, "what the Count", {
      passing: true,
      from: [0, 160],
      live: breathe,
      then: [
        { cue: "vampire", over: 1.4, to: [10, -20], size: 1.12 },
        { cue: "living", over: 0.7, to: [80, -10], size: 1.16, turn: 0.08, live: tremble(2) },
        { cue: "beside", over: 1.4, to: [130, -40], size: 0.85, turn: 0 },
        { cue: "hunted", over: 1.8, to: [170, -70], size: 0.72 },
        { cue: "daylight", over: 1.6, to: [380, -110], size: 0.42, live: tremble(3) },
        { cue: "fled", over: 2.2, ...toGate(959, 644, 0) },
      ],
    });
    set(count, COUNT, 800, 350, 0.9, 4, 0.8, 4.2, { piece: [0, 0, 400, 270], fine: true });
    set(count, COUNT, 800, 350, 0.9, 4, 0.8, 6.4, { piece: [0, 270, 400, 480] });

    // 5: the last box, and dust on the wind, with one look of peace
    s.rest(5);
    shade(s, 5, 1750, 1044, 160, 12, 1.2, "#0d0918");
    // The race: the cart in front, the friends behind it, and the sun going down
    s.name(5, "last box", {
      passing: true,
      live: gallop,
      then: [
        { cue: "last box", over: 0, to: [-470, -50], size: 0.85 },
        { cue: "raced", over: 3.6, to: [-280, -30] },
        { cue: "After dark", over: 3.6, to: [-110, -10], size: 1 },
        { cue: "fought", over: 1.6, to: [0, 0], live: hop(16, 0.34, 0.07) },
        { cue: "tore", over: 1.4, gone: 1 },
      ],
    });
    set(cart, COACH, 1420, 850, 1.3, 5, 1.32, 4.2, { outline: undefined });
    s.name(5, "sun", { passing: true, from: [0, -120], then: [{ cue: "down", over: 4, to: [0, 50] }, { cue: "dying", over: 5, to: [0, 190], gone: 1 }] });
    disc(s, 1846, 330, 80, ramp("#fff6d8", "#ffcf7a", "#f0713a"), 5, -4.1, { size: 14, glow: 0.4 });
    s.name(5, "friends", { passing: true, live: gallop, then: [{ cue: "friends", over: 0, to: [-290, 20], size: 0.9 }, { cue: "after it", over: 1.4, to: [-120, 0], size: 1 }, { cue: "fought", over: 1.2, to: [60, -50], live: hop(18, 0.34, 0.08) }, { cue: "one moment", over: 1.4, to: [170, -60], size: 0.9, live: breathe }, { cue: "Mina", over: 1.6, gone: 1 }] });
    set(rider("#e0a468", "#a8683f", "#43262c", "#4a2a2e"), RIDER, 1210, 820, 1, 5, 1.24, 3.8);
    s.name(5, "friends", { passing: true, live: gallop, then: [{ cue: "friends", over: 0, to: [-240, 0], size: 0.85 }, { cue: "after it", over: 1.6, to: [-150, 20], size: 1 }, { cue: "fought", over: 1.4, to: [150, 70], live: hop(18, 0.34, 0.08) }, { cue: "one moment", over: 1.2, to: [250, 50], live: breathe }, { cue: "Mina", over: 1.6, gone: 1 }] });
    set(rider("#b4e0c4", "#3f7f78", "#143040", "#a04a30"), RIDER, 1090, 850, 1.1, 5, 1.4, 4);
    s.name(5, "tore", { from: [0, 40], live: rock(3.4, 0, 0, 0.004) });
    set(box, BOX, 1600, 918, 0.86, 5, 1.3, 4.2);
    s.name(5, "the light", { passing: true, from: [0, 170], live: tremble(2), then: [{ cue: "one moment", over: 2.4, gone: 1 }] });
    set(face(false), FACE, 1674, 690, 0.9, 5, 1.19, 3.7, { flip: true });
    s.name(5, "dust", { live: rock(6, 8, 6, 0.01), then: [{ cue: "blowing", over: 4, to: [-20, -30], size: 1.15 }] });
    strand(s, curve([1740, 980], [1590, 880], [1720, 780], [1910, 640]), { part: 5, c: ash, n: 480, size: [6, 13], z: 1.15, width: (t) => 14 + t * 80, flow: 90, speed: 0.12, glow: 0.3 });
    s.name(5, "there was peace", { live: rock(6, 1, 1, 0, 0.006), fades: [1, -0.6], then: [{ cue: "only dust", over: 5, to: [50, -40], gone: 1 }] });
    const from = s.marks.length;
    set(face(true), FACE, 1674, 690, 0.9, 5, 1.2, 3.7, { flip: true, outline: undefined, color: (c) => ash(c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2) });
    // The wind takes him from behind
    for (const m of s.marks.slice(from)) {
      const u = (m.x - 1674) / 153 + (720 - m.y) / 500;
      if (s.r() < u * 1.3 - 0.62) Object.assign(m, { flow: [90 * u, -60 * u], speed: 0.12, x: m.x + 30 * u, y: m.y - 20 * u, size: m.size * 0.9 });
    }
    s.name(5, "Mina", { passing: true, from: [160, 0], live: breathe });
    set(harkers, HARKERS, 1428, 690, 0.88, 5, 1, 5.3);
    set(harkers, HARKERS, 1428, 690, 0.88, 5, 1.02, 3, { piece: [52, 8, 134, 132], fine: true });
    return s;
  },
  emblem(s, part) {
    halo(s, part, 960, 470, 360, 420, -1.3, gold);
    disc(s, 960, 470, 292, ramp("#efe6cf", "#d9c08a"), part, -1.2, { size: 32, gap: 17 });
    disc(s, 960, 470, 298, (t) => (t > 0.94 ? gold(0.7) : bone(1.05 - t * 0.35)), part, -1.1, { size: 18, gap: 13 });
    const dark = { part, sway: 0.03, color: () => hex("#0d1238") };
    letterize(s, (g) => {
      g.beginPath();
      g.arc(100, 224, 352, 0, 7);
      g.clip();
      g.scale(0.7, 0.7);
      castle(g);
    }, { x: 860, y: 246, w: 440, h: 600, z: -0.6, step: 6.4, size: 14, ...dark });
    letterize(s, (g) => (g.rotate(-0.2), g.scale(1.2, 1.2), bat()(g)), { x: 664, y: 280, w: 250, h: 124, z: 0.2, step: 4.6, size: 10, ...dark });
    letterize(s, (g) => (g.scale(1.3, 1.3), lit(g)), { x: 1008, y: 444, w: 52, h: 86, part, z: -0.4, step: 4.6, sway: 0.03 });
    dust(s, part, 200, 390);
  },
};
