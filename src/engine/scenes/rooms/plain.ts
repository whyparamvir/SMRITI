import { across, down, fill, limb, oval, trace, within } from "../tools";
import { boards, box, FLOOR, glow, stones, type Walls } from "./tools";

/** Mother Wolf's cave, seen from the back of it. The way out is on the right, and the moon stands in it. */
export const den: Walls = [
  (g) => {
    fill(g, across(g, 640, 2200, "#141c1c", "#2c3a34", "#5a5c40", "#2c3a34", "#10181a"), "M640 -190 H2200 V1140 H640Z");
    for (let i = 0; i < 70; i++) oval(g, 640 + ((i * 211) % 1560), -170 + ((i * 149) % 980), 60 + (i % 5) * 16, 30 + (i % 4) * 12, i % 3 ? "#1c2826" : "#4c5a48", ((i % 7) - 3) * 0.2);
    fill(g, down(g, 780, 1140, "#6a6448", "#1c2422"), "M640 812 C900 786 1200 800 1500 792 C1800 786 2000 806 2200 800 V1140 H640Z");
    const mouth = "M1110 800 C1080 640 1130 470 1240 380 C1350 290 1560 280 1680 390 C1790 490 1810 660 1786 796 C1560 780 1330 790 1110 800Z";
    glow(g, 1450, 600, 620, "#ffd59260");
    within(g, mouth, () => {
      fill(g, down(g, 300, 800, "#143a44", "#2f7a6a", "#d9b45a"), "M1060 260 H1840 V820 H1060Z");
      oval(g, 1560, 440, 92, 92, "#fff0c0");
      for (const [x, h] of [[1180, 250], [1300, 190], [1420, 220], [1650, 260], [1760, 210]]) fill(g, "#1c4a40", `M${x - 90} 800 C${x - 70} ${800 - h * 0.7} ${x - 30} ${800 - h} ${x} ${800 - h} C${x + 30} ${800 - h} ${x + 70} ${800 - h * 0.7} ${x + 90} 800Z`);
      fill(g, "#0f2c2a", "M1060 800 V740 C1200 710 1400 740 1560 720 C1700 706 1780 730 1840 720 V820 H1060Z");
    });
  },
  (g) => {
    // The edge of the rock, with light on it, and creepers that hang over the way out
    trace(g, "#c8b078", 16, "M1104 800 C1074 640 1124 466 1236 374 C1350 282 1564 272 1686 384 C1798 486 1818 660 1794 796");
    trace(g, "#2c3a34", 22, "M1086 804 C1052 640 1104 450 1224 354 C1350 258 1576 250 1702 368 C1820 474 1840 660 1816 800");
    for (const [x, y, n] of [[1250, 372, 5], [1320, 326, 7], [1400, 300, 4], [1500, 292, 8], [1610, 324, 5], [1700, 400, 6]]) for (let i = 0; i < n; i++) {
      limb(g, [[x, y + i * 24], [x + Math.sin(i) * 7, y + i * 24 + 24]], 5, "#2f6a4c");
      oval(g, x + (i % 2 ? 11 : -11), y + 14 + i * 24, 11, 6, i % 2 ? "#7fae5c" : "#4f8a4c", i % 2 ? 0.6 : -0.6);
    }
    // Teeth of stone, above and below
    for (const [x, h] of [[700, 190], [790, 130], [900, 230], [1010, 150], [1880, 220], [1990, 150], [2090, 240]]) {
      fill(g, down(g, -60, h + 120, "#1c2826", "#8a8a68"), `M${x - 40} -190 H${x + 44} C${x + 26} ${h * 0.5} ${x + 10} ${h} ${x} ${h + 110} C${x - 12} ${h} ${x - 26} ${h * 0.5} ${x - 40} -190Z`);
    }
    for (const [x, h] of [[1920, 130], [2010, 190], [2120, 120]]) fill(g, down(g, 860 - h, 880, "#8a8a68", "#1c2826"), `M${x - 46} 880 C${x - 20} ${880 - h * 0.4} ${x - 8} ${880 - h} ${x} ${880 - h} C${x + 10} ${880 - h} ${x + 24} ${880 - h * 0.4} ${x + 50} 880Z`);
    // Dry leaves to lie on, and old bones
    for (let i = 0; i < 90; i++) oval(g, 670 + ((i * 97) % 420), 836 + ((i * 53) % 90), 17, 7, ["#8a6a3c", "#b8924e", "#5c4a2c", "#d9b45a"][i % 4], i);
    for (const [x, y, a] of [[1180, 900, 0.3], [1260, 960, -0.4], [1900, 940, 0.2]]) {
      const [u, v] = [Math.cos(a) * 40, Math.sin(a) * 40];
      limb(g, [[x - u, y - v], [x + u, y + v]], 11, "#e8dcc0");
      for (const k of [-1, 1]) for (const d of [-7, 7]) oval(g, x + u * k, y + v * k + d, 9, 8, "#e8dcc0");
    }
  },
];

/** The yard of a prison: walls without end, one ray of sun that comes down once a day, and somebody who counts the years. */
export const prison: Walls = [
  (g) => {
    box(g, { l: 800, r: 1960, t: -120, b: 880, wall: ["#4a2c28", "#8a5a40"], side: ["#5a3830", "#1c1014"], roof: ["#140a0e", "#2c1a1c"], floor: ["#a87850", "#3c2422"] });
    stones(g, 800, -120, 1960, 880, "#a87450", "#2c1a1c", 66);
    boards(g, "#4a2c24", 800, 1960, 9, 880);
    g.globalAlpha = 0.4;
    fill(g, "#ffe0a0", "M1150 130 H1250 L1700 1130 H1330Z");
    g.globalAlpha = 1;
  },
  (g) => {
    // One small window, much too high
    fill(g, "#2c1a1c", "M1134 100 H1266 V206 H1134Z");
    fill(g, "#fff0c0", "M1150 116 H1250 V190 H1150Z");
    for (const x of [1175, 1200, 1225]) limb(g, [[x, 116], [x, 190]], 8, "#2c1a1c");
    // Other doors, and other people behind them
    for (const x of [960, 1850]) {
      fill(g, "#6a4a3c", `M${x - 92} 880 V560 C${x - 92} 440 ${x + 92} 440 ${x + 92} 560 V880Z`);
      fill(g, "#140a0e", `M${x - 70} 880 V566 C${x - 70} 470 ${x + 70} 470 ${x + 70} 566 V880Z`);
      for (let i = -2; i < 3; i++) limb(g, [[x + i * 28, 494 + i * i * 7], [x + i * 28, 880]], 9, "#55647f");
      limb(g, [[x - 70, 690], [x + 70, 690]], 9, "#55647f");
    }
    for (const x of [945, 975]) oval(g, x, 640, 6, 5, "#ffe0a0");
    // Year after year, scratched into the stone
    for (let i = 0; i < 8; i++) limb(g, [[1136 + i * 22 + (i > 4 ? 26 : 0), 560], [1132 + i * 22 + (i > 4 ? 26 : 0), 622]], 7, "#f0d0a0");
    limb(g, [[1122, 612], [1246, 570]], 7, "#f0d0a0");
    // A bowl and a jug
    fill(g, "#c87a3c", "M1180 930 H1270 C1264 962 1246 972 1225 972 C1204 972 1186 962 1180 930Z");
    fill(g, down(g, 860, 970, "#e0a060", "#8a4a28"), "M1310 880 H1350 L1346 900 C1376 920 1376 960 1352 974 H1308 C1284 960 1284 920 1314 900Z");
    oval(g, 1330, FLOOR + 68, 22, 6, "#3c2422");
  },
];
