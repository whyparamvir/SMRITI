import type { Draw } from "../../paint";
import { across, down, fill, limb, oval, put, trace, type G } from "../tools";
import { box, chequers, curtain, glow, type Walls } from "./tools";

const heart = (g: G, x: number, y: number, k: number, color: string) => put(g, x, y, k, 0, (g) => fill(g, color, "M0 34 C-22 16 -36 2 -34 -14 C-32 -34 -8 -36 0 -16 C8 -36 32 -34 34 -14 C36 2 22 16 0 34Z"));

/** The height of a piece of the rabbit hole. It holds two shelves. */
export const DEEP = 340;
/** The wall of the rabbit hole: nothing but shelves, crammed with books, jars, maps and clocks. */
export const shelves: Draw = (g) => {
  fill(g, across(g, 640, 2200, "#1c0f26", "#4a2a44", "#7a4a4c", "#5a3448", "#1c0f26"), `M640 0 H2200 V${DEEP} H640Z`);
  // Whatever hangs over the edge of the piece is painted on its other side as well
  for (const up of [-DEEP, 0, DEEP])
    for (const [row, y0] of [[0, 120], [1, 290]]) {
      const lies = (x: number) => y0 + up + ((x - 640) * (2200 - x)) / 9000;
      for (let x = 660, i = 0; x < 2180; i++) {
        const [n, w] = [(i * 7 + row * 5) % 11, 22 + ((i * 13 + row * 7) % 5) * 6];
        const y = lies(x + w / 2);
        if (n === 3) {
          fill(g, "#fff0c8", `M${x} ${y - 84} h84 v60 h-84Z`);
          trace(g, "#b8564a", 4, `M${x + 10} ${y - 40} q18 -34 34 -14 t30 -16`);
          trace(g, "#3f8aa0", 4, `M${x + 12} ${y - 66} h30`);
          x += 96;
        } else if (n === 7) {
          fill(g, down(g, y - 76, y, "#ffe9b0", "#f09a3a", "#a84c1c"), `M${x + 4} ${y} V${y - 60} H${x + 54} V${y}Z`);
          fill(g, "#d81f3c", `M${x} ${y - 78} h58 v18 h-58Z`);
          x += 72;
        } else if (n === 9) {
          oval(g, x + 36, y - 40, 36, 38, "#d9a93f");
          oval(g, x + 36, y - 40, 27, 29, "#fffaf0");
          limb(g, [[x + 36, y - 40], [x + 36, y - 60]], 5, "#2b1b40");
          limb(g, [[x + 36, y - 40], [x + 50, y - 36]], 5, "#2b1b40");
          x += 86;
        } else {
          const h = 70 + ((i * 17 + row * 3) % 6) * 9;
          fill(g, ["#c8455a", "#3f8a8a", "#e0a03c", "#5a6ab8", "#7fae5c", "#a85a9c"][(i + row) % 6], `M${x} ${y} V${y - h} H${x + w} V${y}Z`);
          fill(g, "#ffe9b0", `M${x} ${y - h + 14} h${w} v7 h${-w}Z`);
          x += w + 4;
        }
      }
      trace(g, "#2a1430", 26, `M640 ${lies(640) + 12} Q1420 ${lies(1420) * 2 - lies(640) + 12} 2200 ${lies(2200) + 12}`);
      trace(g, "#d08a5c", 9, `M640 ${lies(640) + 5} Q1420 ${lies(1420) * 2 - lies(640) + 5} 2200 ${lies(2200) + 5}`);
    }
};

/** A long, low hall. It has doors all round, and every one of them is locked. */
export const hall: Walls = [
  (g) => {
    box(g, { l: 830, r: 1830, t: 190, b: 850, wall: ["#4a2c66", "#8a4a78"], side: ["#5a3468", "#20122e"], roof: ["#180e24", "#40264c"], floor: ["#c8a0a0", "#6a3a5c"] });
    chequers(g, "#f4dcc4", "#74406a", 850);
    for (let x = 850; x < 1830; x += 48) trace(g, "#6a3c74", 9, `M${x} 200 V850`);
    for (const x of [960, 1330, 1700]) glow(g, x, 300, 230, "#ffcf6ab0");
  },
  (g) => {
    fill(g, "#e0a860", "M822 184 H1838 V204 H822Z", "M822 832 H1838 V854 H822Z");
    for (const [i, x] of [880, 1060, 1240, 1420, 1600, 1760].entries()) {
      const c = ["#3f8a8a", "#d8604a", "#5a6ab8", "#e0a03c", "#6f9a54", "#a8487c"][i];
      const h = [330, 380, 300, 390, 340, 310][i];
      const y = 850 - h;
      fill(g, "#f0c884", `M${x - 60} 850 V${y + 40} C${x - 60} ${y - 22} ${x + 60} ${y - 22} ${x + 60} ${y + 40} V850Z`);
      fill(g, down(g, y, 850, c, "#2b1b40"), `M${x - 46} 850 V${y + 44} C${x - 46} ${y - 4} ${x + 46} ${y - 4} ${x + 46} ${y + 44} V850Z`);
      trace(g, "#ffe9b0", 4, `M${x - 28} ${y + 160} V${y + 64} Q${x} ${y + 30} ${x + 28} ${y + 64} V${y + 160}Z`, `M${x - 28} 830 V${y + 184} H${x + 28} V830`);
      oval(g, x + 32, y + h * 0.56, 7, 7, "#ffe08a");
    }
    // A row of lamps hangs from the ceiling
    for (const x of [960, 1330, 1700]) {
      limb(g, [[x, 40], [x, 246]], 5, "#2a1430");
      fill(g, "#e0a03c", `M${x - 44} 286 L${x - 22} 246 H${x + 22} L${x + 44} 286Z`);
      oval(g, x, 296, 24, 18, "#fff6cc");
    }
  },
];

/** The court of the King and Queen of Hearts. */
export const court: Walls = [
  (g) => {
    box(g, { l: 840, r: 1820, t: 30, wall: ["#7a1c38", "#b8404a"], side: ["#8a2440", "#2e0e24"], roof: ["#200c1c", "#5a1a34"], floor: ["#e8b8a0", "#6a2440"] });
    chequers(g, "#fff0dc", "#b8324a");
    for (let y = 80, r = 0; y < 780; y += 92, r++) for (let x = 890 + (r % 2) * 52; x < 1810; x += 104) heart(g, x, y, 0.62, "#d85a5a");
    glow(g, 1330, 250, 460, "#ffcf6a80");
  },
  (g) => {
    for (const [a, b, y] of [[640, 860, 1030], [1800, 2200, 1030]]) curtain(g, a, b, -190, y, "#d8364a", "#6a1230");
    for (let i = 0; i < 8; i++) fill(g, down(g, -190, 40, "#8a1a34", "#e04a54"), `M${640 + i * 200} -190 H${840 + i * 200} C${830 + i * 200} 70 ${650 + i * 200} 70 ${640 + i * 200} -190Z`);
    trace(g, "#ffd873", 10, ...Array.from({ length: 8 }, (_, i) => `M${642 + i * 200} -100 C${670 + i * 200} 62 ${810 + i * 200} 62 ${838 + i * 200} -100`));
    // Two pillars, two thrones on three steps, and one very large heart
    for (const x of [930, 1730]) {
      fill(g, across(g, x - 34, x + 34, "#fff6e0", "#c89a8c"), `M${x - 32} 830 V120 H${x + 32} V830Z`);
      fill(g, "#ffd873", `M${x - 48} 120 L${x - 34} 82 H${x + 34} L${x + 48} 120Z`, `M${x - 46} 856 V824 H${x + 46} V856Z`);
      for (let y = 180; y < 800; y += 130) heart(g, x, y, 0.5, "#d81f3c");
    }
    heart(g, 1330, 250, 3, "#ffd873");
    heart(g, 1330, 252, 2.5, "#d81f3c");
    for (const [i, c] of ["#fff0dc", "#e8b8a0", "#c87a74"].entries()) fill(g, c, `M${1090 - i * 30} ${780 + i * 24} H${1570 + i * 30} V${806 + i * 24} H${1090 - i * 30}Z`);
    for (const x of [1210, 1450]) {
      fill(g, "#ffd873", `M${x - 78} 780 V500 C${x - 78} 420 ${x - 30} 450 ${x} 400 C${x + 30} 450 ${x + 78} 420 ${x + 78} 500 V780Z`);
      fill(g, down(g, 460, 780, "#c8284a", "#7a1434"), `M${x - 56} 780 V520 C${x - 50} 480 ${x + 50} 480 ${x + 56} 520 V780Z`);
      fill(g, "#ffe9b0", `M${x - 88} 690 h32 v90 h-32Z`, `M${x + 56} 690 h32 v90 h-32Z`);
    }
  },
];
