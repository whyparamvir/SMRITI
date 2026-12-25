import type { Place } from "@/lib/types";
import { across, down, fill, limb, oval, put, trace, within, type G } from "../tools";
import { den, prison } from "./plain";
import { boards, box, chequers, curtain, FLOOR, glow, snowfall, stones, type Walls } from "./tools";

/** A piece of evening, seen through a window. */
const evening = (g: G, x: number, y: number, w: number, h: number) => {
  fill(g, down(g, y, y + h, "#2c3a74", "#a8587c", "#f0a060"), `M${x} ${y} h${w} v${h} h${-w}Z`);
  oval(g, x + w * 0.7, y + h * 0.36, w * 0.13, w * 0.13, "#fff0c8");
  fill(g, "#3c2a50", `M${x} ${y + h} V${y + h * 0.8} Q${x + w * 0.25} ${y + h * 0.6} ${x + w * 0.5} ${y + h * 0.8} T${x + w} ${y + h * 0.74} V${y + h}Z`);
};

/** A room where somebody lives. */
const home: Walls = [
  (g) => {
    box(g, { wall: ["#8a4a38", "#d08a54"], side: ["#a05a40", "#3c1c22"], roof: ["#2a141a", "#6a3830"], floor: ["#a86a48", "#4a2426"] });
    boards(g, "#6a3a2c");
    fill(g, "#7a3a30", `M860 ${FLOOR - 150} H1800 V${FLOOR - 136} H860Z`);
    glow(g, 1240, 250, 420, "#ffd98a90");
    for (const x of [980, 1330, 1680]) limb(g, [[x, -190], [x, 40]], 30, "#2a141a");
  },
  (g) => {
    // A window with curtains, and the evening behind it
    fill(g, "#f0d8a8", "M1396 170 H1684 V500 H1396Z");
    evening(g, 1418, 192, 244, 286);
    trace(g, "#f0d8a8", 10, "M1540 192 V478", "M1418 335 H1662");
    curtain(g, 1366, 1436, 150, 540, "#e0785a", "#8a2c3c");
    curtain(g, 1644, 1714, 150, 540, "#e0785a", "#8a2c3c");
    // A lamp, and pots of brass on a shelf
    limb(g, [[1240, 40], [1240, 170]], 5, "#2a141a");
    fill(g, "#d9a03c", "M1186 226 L1214 170 H1266 L1294 226Z");
    oval(g, 1240, 234, 26, 17, "#fff6cc");
    fill(g, "#5a2c26", "M884 420 H1150 V436 H884Z", "M884 560 H1150 V576 H884Z");
    for (const [i, x] of [912, 966, 1024, 1080, 1130].entries()) for (const [r, y] of [420, 560].entries()) {
      const k = 17 + ((i + r) % 3) * 5;
      fill(g, down(g, y - k * 2.4, y, "#ffe9a6", "#d9a03c", "#8a4a20"), `M${x - k * 0.5} ${y - k * 2.6} h${k} l${-k * 0.1} ${k * 0.6} C${x + k * 1.3} ${y - k * 1.6} ${x + k * 1.1} ${y} ${x + k * 0.5} ${y} h${-k} C${x - k * 1.1} ${y} ${x - k * 1.3} ${y - k * 1.6} ${x - k * 0.4} ${y - k * 2}Z`);
    }
    // Two pictures, a low bed, and a rug
    for (const [x, y, c] of [[1200, 330, "#6a9aa8"], [1290, 370, "#a8b86a"]] as const) {
      fill(g, "#5a2c26", `M${x - 36} ${y} h72 v88 h-72Z`);
      fill(g, c, `M${x - 26} ${y + 10} h52 v68 h-52Z`);
      oval(g, x, y + 38, 12, 15, "#f3c49a");
    }
    fill(g, "#6a3428", "M1450 690 H1800 V712 H1450Z", "M1456 712 h20 v90 h-20Z", "M1774 660 h22 v142 h-22Z");
    fill(g, across(g, 1450, 1790, "#e8c45a", "#d8604a", "#8a2c4c"), "M1454 664 C1540 640 1700 640 1780 660 V694 H1454Z");
    fill(g, "#fbf0dc", "M1690 630 C1720 610 1770 614 1778 636 V666 H1684Z");
    fill(g, "#a83a44", "M1010 900 H1640 L1720 1010 H920Z");
    trace(g, "#f0c84a", 8, "M1034 916 H1616 L1680 994 H966Z");
    for (let i = 0; i < 7; i++) fill(g, "#f0d8a8", `M${1080 + i * 82} 936 l24 20 l-24 20 l-24 -20Z`);
  },
];

/** A hall where somebody rules. */
const palace: Walls = [
  (g) => {
    box(g, { l: 820, r: 1840, t: -20, wall: ["#7a2c48", "#d0785a"], side: ["#8a3a4c", "#2c1028"], roof: ["#200c20", "#5a1f3c"], floor: ["#e0a878", "#6a2c3c"] });
    chequers(g, "#f4d8ac", "#a8505a");
    glow(g, 1330, 300, 560, "#ffcf6a80");
  },
  (g) => {
    // Arches with scalloped edges, and the night garden behind them
    for (const x of [1000, 1330, 1660]) {
      const arch = (d: number) => `M${x - 122 - d} ${FLOOR - 40} V420 C${x - 122 - d} 360 ${x - 96 - d} 330 ${x - 70} ${316 - d} C${x - 60} ${276 - d} ${x - 30} ${256 - d} ${x} ${214 - d * 1.4} C${x + 30} ${256 - d} ${x + 60} ${276 - d} ${x + 70} ${316 - d} C${x + 96 + d} 330 ${x + 122 + d} 360 ${x + 122 + d} 420 V${FLOOR - 40}Z`;
      fill(g, "#f4d8ac", arch(20));
      within(g, arch(0), () => {
        fill(g, down(g, 200, FLOOR, "#141a44", "#3a4a8a", "#a8688c"), `M${x - 160} 180 h320 V${FLOOR} h-320Z`);
        if (x === 1660) oval(g, x - 10, 360, 44, 44, "#fff0c8");
        for (let i = 0; i < 9; i++) oval(g, x - 100 + ((i * 67) % 200), 290 + ((i * 41) % 200), 4, 4, "#ffe9b0");
        for (const k of [-70, 0, 74]) fill(g, "#1f3a4a", `M${x + k - 26} ${FLOOR} C${x + k - 34} 640 ${x + k - 6} 560 ${x + k} 520 C${x + k + 8} 560 ${x + k + 34} 640 ${x + k + 26} ${FLOOR}Z`);
      });
      fill(g, "#f4d8ac", `M${x - 142} ${FLOOR - 50} h284 v50 h-284Z`);
      for (let i = 0; i < 6; i++) fill(g, "#8a2c4c", `M${x - 128 + i * 45} ${FLOOR - 40} h26 v30 h-26Z`);
    }
    for (const x of [835, 1165, 1495, 1825]) {
      fill(g, across(g, x - 26, x + 26, "#fff0d0", "#c8785c"), `M${x - 24} ${FLOOR + 14} V130 H${x + 24} V${FLOOR + 14}Z`);
      fill(g, "#e8b84a", `M${x - 42} 130 L${x - 26} 84 H${x + 26} L${x + 42} 130Z`, `M${x - 38} ${FLOOR + 30} V${FLOOR} H${x + 38} V${FLOOR + 30}Z`);
      for (const y of [260, 420, 580]) oval(g, x, y, 11, 17, "#d8405a");
    }
    // Lamps of glass, and a carpet that everybody has to walk down
    for (const x of [1165, 1495]) {
      limb(g, [[x, -110], [x, 10]], 5, "#e8b84a");
      for (let i = -2; i < 3; i++) oval(g, x + i * 26, 40 + Math.abs(i) * -12, 11, 17, "#fff6cc");
      trace(g, "#e8b84a", 6, `M${x - 62} 24 Q${x} 74 ${x + 62} 24`);
    }
    fill(g, down(g, FLOOR, 1140, "#a82c44", "#d8485a"), `M1250 ${FLOOR} H1410 L1540 1140 H1120Z`);
    trace(g, "#ffd873", 9, `M1262 ${FLOOR + 6} L1142 1136`, `M1398 ${FLOOR + 6} L1518 1136`);
  },
];

/** A room to learn in. */
const school: Walls = [
  (g) => {
    box(g, { wall: ["#5a8a8a", "#a8c8a8"], side: ["#6a9a94", "#22404a"], roof: ["#1a2c38", "#4a7478"], floor: ["#b08458", "#54342c"] });
    fill(g, down(g, 560, FLOOR, "#3f7470", "#2c5458"), `M860 560 H1800 V${FLOOR} H860Z`);
    boards(g, "#7a5438");
    glow(g, 1700, 330, 330, "#fff0b880");
  },
  (g) => {
    fill(g, "#8a5a34", "M930 170 H1450 V520 H930Z");
    fill(g, down(g, 190, 500, "#24483f", "#1c3a36"), "M950 190 H1430 V500 H950Z");
    // What was on the blackboard that day
    trace(g, "#f4f0dc", 6, "M1010 250 h34 M1026 250 v64 M1026 280 q-26 -4 -24 18 q4 20 24 4", "M1090 314 l22 -64 l22 64 M1098 292 h28", "M1170 262 h30 M1185 248 v30 M1226 256 h28 M1226 272 h28");
    oval(g, 1330, 280, 26, 26, "#ffd873");
    for (let i = 0; i < 8; i++) trace(g, "#ffd873", 5, `M${1330 + Math.cos(i * 0.785) * 36} ${280 + Math.sin(i * 0.785) * 36} L${1330 + Math.cos(i * 0.785) * 52} ${280 + Math.sin(i * 0.785) * 52}`);
    trace(g, "#9ad0e8", 6, "M990 440 q30 -30 60 0 t60 0 t60 0", "M1230 460 l50 -90 l50 90Z", "M1350 460 h50 v-60 h-50Z");
    fill(g, "#f4f0dc", "M1180 508 h60 v10 h-60Z");
    // Windows, a globe, glasses for experiments
    for (const x of [1530, 1680]) {
      fill(g, "#f4ead0", `M${x - 10} 180 h120 v260 h-120Z`);
      fill(g, down(g, 190, 430, "#8fd0ec", "#dff0dc"), `M${x} 190 h100 v240 h-100Z`);
      oval(g, x + 40, 380, 46, 40, "#7ab86a");
      trace(g, "#f4ead0", 8, `M${x + 50} 190 v240`, `M${x} 310 h100`);
    }
    fill(g, "#8a5a34", "M1500 640 H1800 V660 H1500Z", "M1520 660 h18 v150 h-18Z", "M1770 660 h18 v150 h-18Z");
    oval(g, 1560, 590, 38, 38, "#3f8ac8");
    fill(g, "#7ab86a", "M1536 572 C1550 556 1574 566 1566 584 C1560 598 1540 596 1536 572Z", "M1572 600 l18 -8 l-4 22Z");
    trace(g, "#d9a03c", 6, "M1532 556 C1500 590 1520 632 1560 636", "M1560 628 V640");
    for (const [x, c] of [[1640, "#d8604a"], [1694, "#9af06a"], [1748, "#6ac8e0"]] as const) {
      fill(g, "#e8f4f0", `M${x - 8} 560 h16 v30 l18 50 h-52 l18 -50Z`);
      fill(g, c, `M${x - 17} 612 h34 l9 28 h-52Z`);
    }
    // Benches
    for (const x of [1000, 1240]) fill(g, "#a86c3c", `M${x - 90} 700 h180 v20 h-180Z`, `M${x - 76} 720 h16 v92 h-16Z`, `M${x + 60} 720 h16 v92 h-16Z`);
  },
];

/** Books from the floor to the ceiling, and a desk to read them at. */
const study: Walls = [
  (g) => {
    box(g, { wall: ["#3a2430", "#6a4238"], side: ["#4a2c30", "#1a0e18"], roof: ["#140a14", "#38202c"], floor: ["#8a5a3c", "#33191f"] });
    boards(g, "#4a2a24");
    glow(g, 1500, 560, 420, "#ffcf6a90");
  },
  (g) => {
    const C = ["#a83a44", "#3f7a7a", "#c88a34", "#4a5a9a", "#6a8a4a", "#7a4478", "#d8b878"];
    for (const [x0, x1] of [[870, 1240], [1580, 1800]]) {
      fill(g, "#2c161c", `M${x0} 60 H${x1} V${FLOOR} H${x0}Z`);
      for (let r = 0; r < 6; r++) {
        const y = 176 + r * 122;
        for (let x = x0 + 12, i = r * 3; x < x1 - 34; i++) {
          const [w, h] = [18 + ((i * 7) % 4) * 5, 72 + ((i * 11) % 5) * 7];
          fill(g, C[(i * 5 + r) % C.length], `M${x} ${y} v${-h} h${w} v${h}Z`);
          fill(g, "#ffe0a0", `M${x} ${y - h + 14} h${w} v6 h${-w}Z`);
          x += w + 3;
        }
        fill(g, "#7a4a30", `M${x0} ${y} H${x1} v14 H${x0}Z`);
      }
      fill(g, "#7a4a30", `M${x0} 50 h16 V${FLOOR} h-16Z`, `M${x1 - 16} 50 h16 V${FLOOR} h-16Z`);
    }
    // A ladder on wheels, a tall window, a desk with a lamp
    limb(g, [[1120, 120], [1190, 830]], 11, "#c88a4a");
    limb(g, [[1190, 110], [1264, 824]], 11, "#c88a4a");
    for (let i = 0; i < 9; i++) limb(g, [[1128 + i * 7.6, 190 + i * 74], [1200 + i * 7.6, 184 + i * 74]], 8, "#c88a4a");
    fill(g, "#7a4a30", "M1306 120 H1520 V500 H1306Z");
    evening(g, 1324, 138, 178, 344);
    trace(g, "#7a4a30", 9, "M1413 138 V482", "M1324 250 H1502", "M1324 366 H1502");
    fill(g, "#8a5432", "M1300 660 H1640 V690 H1300Z", "M1318 690 h90 v130 h-90Z", "M1532 690 h90 v130 h-90Z");
    fill(g, "#fff6e0", "M1360 654 L1400 634 L1440 650 L1480 634 L1520 654 V662 H1360Z");
    limb(g, [[1570, 660], [1570, 590]], 9, "#d9a03c");
    fill(g, "#3f8a6a", "M1520 594 C1526 548 1614 548 1620 594Z");
    oval(g, 1570, 602, 40, 9, "#fff6cc");
  },
];

/** A holy place: pillars, bells, and a flame for everyone who came. */
const temple: Walls = [
  (g) => {
    box(g, { l: 800, r: 1860, t: -40, wall: ["#4a3040", "#a87048"], side: ["#6a4444", "#20101c"], roof: ["#180c18", "#48283a"], floor: ["#c89868", "#4a2830"] });
    stones(g, 800, -40, 1860, FLOOR, "#c08a5c", "#3c2030", 74);
    glow(g, 1330, 560, 520, "#ffc45ac0");
  },
  (g) => {
    // The innermost door, with light in it
    for (const [d, c] of [[60, "#7a4a3c"], [30, "#d9a060"], [0, "#3c1c20"]] as const) fill(g, c, `M${1190 - d} ${FLOOR} V${430 - d} C${1190 - d} ${310 - d} ${1290 - d * 0.3} ${270 - d} 1330 ${220 - d} C${1370 + d * 0.3} ${270 - d} ${1470 + d} ${310 - d} ${1470 + d} ${430 - d} V${FLOOR}Z`);
    fill(g, down(g, 380, FLOOR, "#ff9a3c", "#ffe9b0"), `M1230 ${FLOOR} V470 C1236 380 1300 360 1330 320 C1360 360 1424 380 1430 470 V${FLOOR}Z`);
    for (const [k, c] of [[1, "#d8405a"], [0.72, "#ffb347"], [0.42, "#fff6cc"]] as const) for (let i = 0; i < 9; i++) put(g, 1330, 640, k, (i * Math.PI) / 4.5, (g) => fill(g, c, "M0 -20 C26 -54 22 -92 0 -118 C-22 -92 -26 -54 0 -20Z"));
    for (const x of [890, 1080, 1580, 1770]) {
      fill(g, across(g, x - 40, x + 40, "#e8b880", "#8a5040"), `M${x - 34} ${FLOOR + 20} V60 H${x + 34} V${FLOOR + 20}Z`);
      for (const y of [60, 250, 470, 700]) fill(g, "#f0cc90", `M${x - 48} ${y} h96 v20 h-96Z`, `M${x - 42} ${y + 26} h84 v10 h-84Z`);
      for (const y of [350, 580]) fill(g, "#7a3c3c", `M${x} ${y - 46} l24 46 l-24 46 l-24 -46Z`);
    }
    // Bells
    for (const [x, y] of [[1190, 150], [1330, 90], [1470, 150]]) {
      limb(g, [[x, -120], [x, y - 40]], 5, "#d9a03c");
      fill(g, across(g, x - 34, x + 34, "#ffe9a6", "#a86420"), `M${x - 34} ${y + 24} C${x - 24} ${y} ${x - 26} ${y - 44} ${x} ${y - 46} C${x + 26} ${y - 44} ${x + 24} ${y} ${x + 34} ${y + 24}Z`);
      oval(g, x, y + 30, 8, 9, "#8a4a20");
    }
    // Small lamps along the steps
    for (const [r, n] of [[0, 9], [1, 11]]) {
      const y = FLOOR + 22 + r * 50;
      fill(g, r ? "#e8b880" : "#c08a5c", `M${1040 - r * 60} ${y} H${1620 + r * 60} V${y + 26} H${1040 - r * 60}Z`);
      for (let i = 0; i < n; i++) {
        const x = 1060 - r * 60 + ((540 + r * 120) * i) / (n - 1);
        fill(g, "#a8502c", `M${x - 16} ${y - 12} h32 q-4 14 -16 14 q-12 0 -16 -14Z`);
        oval(g, x, y - 26, 7, 14, "#ffb347");
        oval(g, x, y - 23, 4, 8, "#fff6cc");
      }
    }
  },
];

/** Deep among the trees. */
const forest: Walls = [
  (g) => {
    fill(g, down(g, -190, FLOOR, "#16342c", "#3a6a44", "#a8c06a"), `M640 -190 H2200 V${FLOOR + 40} H640Z`);
    for (let i = 0; i < 15; i++) {
      const x = 660 + ((i * 239) % 1540);
      fill(g, i % 2 ? "#4a7a4c" : "#6a9450", `M${x - 13} -190 h26 L${x + 19} ${FLOOR + 10} h-38Z`);
    }
    g.globalAlpha = 0.4;
    for (const x of [900, 1240, 1640]) fill(g, "#fff6b8", `M${x} -190 H${x + 120} L${x - 140} ${FLOOR + 160} H${x - 380}Z`);
    g.globalAlpha = 1;
    fill(g, down(g, FLOOR - 20, 1140, "#5a8a48", "#1c3c2c"), `M640 ${FLOOR} C900 ${FLOOR - 40} 1200 ${FLOOR + 10} 1500 ${FLOOR - 24} C1800 ${FLOOR - 40} 2000 ${FLOOR} 2200 ${FLOOR - 10} V1140 H640Z`);
    for (let i = 0; i < 40; i++) oval(g, 660 + ((i * 173) % 1520), -160 + ((i * 59) % 230), 90, 46, ["#1c4430", "#2f6a40", "#4f8f4c"][i % 3], (i % 5) * 0.2 - 0.4);
  },
  (g) => {
    for (const [x, w, c] of [[760, 62, 0], [1010, 40, 1], [1500, 36, 1], [1790, 58, 0], [2060, 66, 0]]) {
      fill(g, across(g, x - w, x + w, ...(c ? ["#4a4a34", "#8a7a4c", "#33362c"] : ["#33261f", "#7a5a3c", "#201a1a"])), `M${x - w} -190 H${x + w} C${x + w - 10} 300 ${x + w - 4} 640 ${x + w + 50} ${FLOOR + 40} C${x + w} ${FLOOR + 20} ${x - w} ${FLOOR + 20} ${x - w - 50} ${FLOOR + 40} C${x - w + 4} 640 ${x - w + 10} 300 ${x - w} -190Z`);
      for (const y of [120, 330, 560]) trace(g, "#201a1a", 6, `M${x - w * 0.4} ${y} q${w * 0.5} 60 ${w * 0.1} 150`);
      oval(g, x + w * 0.5, FLOOR + 12, w * 0.7, 16, "#6aa04c");
    }
    // Ferns, toadstools, and creepers
    for (let i = 0; i < 17; i++) {
      const [x, y] = [690 + ((i * 263) % 1490), FLOOR + 20 + ((i * 47) % 70)];
      for (let k = -3; k < 4; k++) trace(g, k % 2 ? "#8fc05a" : "#4f8f4c", 7, `M${x} ${y} Q${x + k * 13} ${y - 60} ${x + k * 25} ${y - 46 + Math.abs(k) * 9}`);
    }
    for (const [x, y] of [[1180, 900], [1230, 924], [1650, 890]]) {
      fill(g, "#f4e4c8", `M${x - 8} ${y} v-30 h16 v30Z`);
      fill(g, "#d8482f", `M${x - 27} ${y - 28} C${x - 24} ${y - 62} ${x + 24} ${y - 62} ${x + 27} ${y - 28}Z`);
    }
    for (const x of [1130, 1370, 1640, 1920]) for (let i = 0; i < 8; i++) oval(g, x + Math.sin(i * 1.3) * 11, 40 + i * 30, 13, 8, i % 2 ? "#6aa04c" : "#2f6a40", i);
  },
];

/** A street in the evening, with stalls and lamps. */
const street: Walls = [
  (g) => {
    fill(g, down(g, -190, 560, "#1f2450", "#6a4080", "#e8806a", "#ffc890"), "M640 -190 H2200 V640 H640Z");
    for (let i = 0; i < 12; i++) {
      const [x, h] = [650 + i * 132, 230 + ((i * 7) % 5) * 60];
      fill(g, i % 2 ? "#5a3a6a" : "#7a4a70", `M${x} 700 V${700 - h} h126 V700Z`);
      if (i % 3 === 0) fill(g, "#7a4a70", `M${x + 20} ${700 - h} C${x + 24} ${640 - h} ${x + 102} ${640 - h} ${x + 106} ${700 - h}Z`);
    }
    fill(g, down(g, 680, 1140, "#b88468", "#4a2c40"), "M640 680 H2200 V1140 H640Z");
    for (let r = 0; r < 9; r++) for (let i = 0; i < 16; i++) oval(g, 640 + i * (92 + r * 5) + (r % 2) * 46, 706 + r * r * 5 + r * 9, 34 + r * 3, 9 + r * 1.6, (i + r) % 3 ? "#a87460" : "#d0a07c");
  },
  (g) => {
    // Houses on both sides, painted in every colour, with people at home
    for (const [x, w, top, c, d] of [[700, 230, 40, "#e8b05a", "#a85a3c"], [930, 200, 150, "#6ab0a0", "#2c6a70"], [1660, 210, 130, "#e88a7a", "#9a3c54"], [1870, 260, 20, "#8a9ad8", "#4a4a8c"]] as const) {
      fill(g, down(g, top, 760, c, d), `M${x} 760 V${top} h${w} V760Z`);
      fill(g, "#fff0d0", `M${x - 8} ${top - 14} h${w + 16} v22 h${-w - 16}Z`);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
        const [u, v] = [x + w * (0.27 + k * 0.46), top + 60 + r * 150];
        if (v > 560) continue;
        fill(g, "#fff0d0", `M${u - 32} ${v + 90} V${v + 14} Q${u} ${v - 26} ${u + 32} ${v + 14} V${v + 90}Z`);
        fill(g, (r + k) % 3 ? "#ffd873" : "#3c2c50", `M${u - 22} ${v + 82} V${v + 18} Q${u} ${v - 10} ${u + 22} ${v + 18} V${v + 82}Z`);
      }
    }
    // Stalls under striped cloth, with fruit, cloth and pots
    for (const [x, a, b] of [[800, "#d8485a", "#fff0d0"], [1070, "#3f8a8a", "#ffe9b0"], [1740, "#e8a03c", "#fff0d0"], [1990, "#7a5ab0", "#ffe9b0"]] as const) {
      for (let i = 0; i < 6; i++) fill(g, i % 2 ? b : a, `M${x - 110 + i * 37} 610 h37 l${(i - 2) * 4} 62 q-18 16 -37 0Z`);
      limb(g, [[x - 100, 660], [x - 100, 840]], 9, "#5a2c26");
      limb(g, [[x + 104, 660], [x + 104, 840]], 9, "#5a2c26");
      fill(g, "#8a5234", `M${x - 112} 768 h228 v70 h-228Z`);
      for (let i = 0; i < 9; i++) oval(g, x - 94 + i * 24, 758 - (i % 2) * 12, 15, 14, ["#f08a34", "#d8304a", "#8fc05a", "#ffd873"][(i + (x % 4)) % 4]);
    }
    // Strings of lamps from roof to roof
    for (const [y, sag] of [[120, 130], [250, 110]]) {
      trace(g, "#3c1c30", 4, `M930 ${y} Q1300 ${y + sag * 2} 1660 ${y}`);
      for (let i = 1; i < 11; i++) {
        const t = i / 11;
        oval(g, 930 + 730 * t, y + 4 * sag * t * (1 - t) + 14, 10, 13, ["#ffe08a", "#ff9a6a", "#9af0c0"][i % 3]);
      }
    }
  },
];

const waves = (g: G, from: number, to: number, light: string) => {
  for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) {
    const y = from + (to - from) * (r / 9) ** 1.4;
    const [x, w] = [640 + ((i * 187 + r * 91) % 1560), 34 + r * 11];
    trace(g, light, 4 + r * 0.8, `M${x} ${y} Q${x + w * 0.3} ${y - 8 - r * 2} ${x + w * 0.6} ${y - 2} T${x + w * 1.2} ${y}`);
  }
};
/** Where the land ends. */
const shore: Walls = [
  (g) => {
    fill(g, down(g, -190, 520, "#3a7ac0", "#8fd0e8", "#ffe9c0"), "M640 -190 H2200 V540 H640Z");
    fill(g, down(g, 520, 880, "#2c8aa8", "#4fc0c0", "#bff0e0"), "M640 520 H2200 V900 H640Z");
    fill(g, down(g, 820, 1140, "#ffe0a0", "#c8965c"), "M640 860 C900 820 1200 880 1500 846 C1800 816 2000 860 2200 836 V1140 H640Z");
    for (let i = 0; i < 10; i++) oval(g, 700 + ((i * 331) % 1460), -60 + ((i * 71) % 330), 130, 28, "#fffaf0");
  },
  (g) => {
    waves(g, 540, 820, "#e8fbff");
    trace(g, "#ffffff", 15, "M640 862 C900 822 1200 884 1500 848 C1800 818 2000 862 2200 838");
    fill(g, "#4a7a8a", "M640 520 V470 C720 430 800 440 860 490 L900 520Z", "M2200 520 V440 C2100 420 2020 460 1960 520Z");
    // Palms that lean over the water, shells, and a boat pulled up on the sand
    for (const [x, y, k] of [[1900, 880, 1], [2050, 900, 1.2], [800, 890, 0.9]]) put(g, x, y, k, 0, (g) => {
      trace(g, "#8a5a34", 28, "M0 0 C-10 -160 -60 -300 -120 -400");
      for (const [u, v] of [[-150, -30], [-120, 60], [60, -70], [120, 10], [90, 90], [-40, -110]]) trace(g, v % 20 ? "#3f8a4c" : "#6ab05a", 19, `M-120 -400 Q${-120 + u * 0.6} ${-440 + v * 0.4} ${-120 + u * 1.3} ${-400 + v * 1.1 + 40}`);
      for (const [u, v] of [[-128, -384], [-104, -380]]) oval(g, u, v, 14, 15, "#5a3420");
    });
    for (const [x, y, c] of [[1130, 1040, "#f0a0a4"], [1560, 1070, "#fff6e0"], [1330, 1010, "#e8785a"]] as const) fill(g, c, `M${x} ${y} C${x - 34} ${y - 30} ${x - 14} ${y - 46} ${x} ${y - 42} C${x + 14} ${y - 46} ${x + 34} ${y - 30} ${x} ${y}Z`);
  },
];

/** On the deck of a ship. */
const deck: Walls = [
  (g) => {
    fill(g, down(g, -190, 600, "#24407c", "#6a8ac0", "#f4c8a0"), "M640 -190 H2200 V620 H640Z");
    for (let i = 0; i < 11; i++) oval(g, 680 + ((i * 331) % 1500), -40 + ((i * 83) % 420), 150, 30, i % 2 ? "#dfe4f4" : "#f8dcc4");
    fill(g, down(g, 590, 860, "#2f6a94", "#1c3c68"), "M640 590 H2200 V880 H640Z");
    fill(g, down(g, 850, 1140, "#b07a4c", "#54302a"), "M640 850 H2200 V1140 H640Z");
    for (let i = 0; i <= 16; i++) trace(g, "#5a3428", 5, `M${640 + i * 98} 850 L${1420 + (640 + i * 98 - 1420) * 1.7} 1140`);
  },
  (g) => {
    waves(g, 606, 840, "#c8e4f4");
    // The mast, its shrouds, and a sail full of wind
    fill(g, down(g, -190, 420, "#fff6e0", "#d8bc98"), "M1016 -150 H1640 C1700 60 1690 240 1620 400 C1440 360 1220 360 1050 400 C1110 240 1090 40 1016 -150Z");
    for (const y of [-20, 130, 270]) trace(g, "#c0a07c", 5, `M1052 ${y} C1240 ${y - 24} 1460 ${y - 24} 1664 ${y}`);
    fill(g, across(g, 1310, 1360, "#a86c40", "#54302a"), "M1312 880 V-190 H1356 V880Z");
    limb(g, [[990, -150], [1680, -150]], 21, "#7a4a30");
    limb(g, [[1040, 408], [1640, 408]], 17, "#7a4a30");
    for (const [x, d] of [[820, 1], [1850, -1]]) {
      for (let i = 0; i < 4; i++) limb(g, [[x + i * 44 * d, 846], [1334 - d * 40, -190]], 5, "#3c2228");
      for (let i = 0; i < 7; i++) limb(g, [[x + i * 37 * d, 770 - i * 74], [x + (140 + i * 26) * d, 770 - i * 74]], 4, "#3c2228");
    }
    // The rail, a barrel, a coil of rope, and the wheel
    fill(g, "#8a5434", "M640 740 H2200 V764 H640Z", "M640 846 H2200 V872 H640Z");
    for (let x = 670; x < 2200; x += 62) fill(g, "#a86c40", `M${x} 764 h20 l6 40 l-6 44 h-20 l-6 -44Z`);
    fill(g, across(g, 1690, 1800, "#a86c40", "#54302a"), "M1700 770 H1790 C1806 820 1806 880 1790 930 H1700 C1684 880 1684 820 1700 770Z");
    trace(g, "#3c3a48", 9, "M1692 800 H1798", "M1692 900 H1798");
    for (let i = 0; i < 3; i++) trace(g, "#e0bc80", 11, `M${900 - i * 5} ${930 - i * 16} a${54 + i * 5} 17 0 1 0 1 0`);
  },
];

/** Under the water. */
const deep: Walls = [
  (g) => {
    fill(g, down(g, -190, 1140, "#8fe8e0", "#2fa0b8", "#1a5a90", "#0c2450"), "M640 -190 H2200 V1140 H640Z");
    g.globalAlpha = 0.34;
    for (const x of [760, 1060, 1400, 1780]) fill(g, "#e8fff4", `M${x} -190 H${x + 90} L${x + 10} 900 H${x - 240}Z`);
    g.globalAlpha = 1;
    fill(g, down(g, 860, 1140, "#c8b88a", "#4a5a6a"), "M640 900 C900 850 1100 910 1400 876 C1700 846 2000 900 2200 866 V1140 H640Z");
  },
  (g) => {
    fill(g, "#1a4a70", "M640 900 V560 C700 500 760 560 780 640 C840 620 880 700 900 890Z", "M2200 870 V460 C2120 420 2060 520 2040 620 C1960 600 1900 720 1880 880Z");
    for (const [i, x] of [820, 900, 1120, 1560, 1700, 1960, 2060].entries()) for (let k = 0; k < 3; k++) trace(g, ["#4fb07a", "#8fd06a", "#2f7a6a"][(i + k) % 3], 17, `M${x + k * 26} 900 C${x + k * 26 - 50} 780 ${x + k * 26 + 50} 700 ${x + k * 26} ${600 - ((i * 37 + k * 61) % 150)}`);
    for (const [x, c, k] of [[1010, "#f0788a", 1], [1450, "#f0a05a", 0.8], [1820, "#c87ae0", 1.1]] as const) put(g, x, 920, k, 0, (g) => trace(g, c, 21, "M0 0 V-80", "M0 -40 Q-60 -60 -60 -130", "M0 -60 Q50 -80 54 -150", "M0 -80 Q-14 -120 -10 -170", "M-60 -100 Q-90 -110 -92 -140"));
    for (let i = 0; i < 26; i++) {
      const [x, y, r] = [720 + ((i * 197) % 1420), -60 + ((i * 131) % 860), 7 + (i % 4) * 4];
      trace(g, "#e8fffa", 4, `M${x + r} ${y} a${r} ${r} 0 1 0 0.1 0.1`);
    }
    for (const [x, y, c, d] of [[1240, 260, "#ffd873", 1], [1330, 320, "#ffd873", 1], [1700, 430, "#f0786a", -1], [960, 470, "#8fe0f0", 1]] as const) {
      fill(g, c, `M${x - 40 * d} ${y} C${x - 16 * d} ${y - 26} ${x + 20 * d} ${y - 22} ${x + 36 * d} ${y} C${x + 20 * d} ${y + 22} ${x - 16 * d} ${y + 26} ${x - 40 * d} ${y}Z`, `M${x - 32 * d} ${y} l${-30 * d} -20 v40Z`);
      oval(g, x + 20 * d, y - 4, 4, 4, "#0c2450");
    }
  },
];

/** Ice, and mountains behind it. */
const snow: Walls = [
  (g) => {
    fill(g, down(g, -190, 640, "#1c3a6a", "#6a94c8", "#f0d0d8"), "M640 -190 H2200 V700 H640Z");
    for (const [x, h, c] of [[820, 470, "#6a84b0"], [1160, 640, "#54709c"], [1520, 520, "#6a84b0"], [1900, 680, "#4a6490"]] as const) {
      fill(g, c, `M${x - 300} 760 L${x} ${760 - h} L${x + 300} 760Z`);
      fill(g, "#f8fbff", `M${x} ${760 - h} L${x - 116} ${760 - h * 0.6} L${x - 60} ${760 - h * 0.66} L${x - 14} ${760 - h * 0.54} L${x + 44} ${760 - h * 0.68} L${x + 112} ${760 - h * 0.62}Z`);
    }
    fill(g, down(g, 730, 1140, "#f8fbff", "#9ab4d8"), "M640 780 C900 730 1200 790 1500 750 C1800 720 2000 780 2200 744 V1140 H640Z");
  },
  (g) => {
    for (const [x, y, k] of [[760, 850, 1], [900, 810, 0.7], [1780, 800, 0.8], [1930, 860, 1.2], [2080, 820, 0.9]]) put(g, x, y, k, 0, (g) => {
      fill(g, "#5a3a34", "M-10 0 h20 v-40 h-20Z");
      for (const [i, w] of [88, 68, 48].entries()) {
        fill(g, "#2f5a5a", `M${-w} ${-36 - i * 70} L0 ${-150 - i * 70} L${w} ${-36 - i * 70}Z`);
        fill(g, "#f8fbff", `M${-w * 0.62} ${-80 - i * 70} L0 ${-150 - i * 70} L${w * 0.62} ${-80 - i * 70} Q${w * 0.3} ${-92 - i * 70} 0 ${-78 - i * 70} T${-w * 0.62} ${-80 - i * 70}Z`);
      }
    });
    for (let i = 0; i < 9; i++) trace(g, "#b8cce8", 7, `M${680 + ((i * 317) % 1400)} ${860 + ((i * 53) % 230)} q90 -26 190 0`);
    snowfall(g, 700, -100, 2090, 1080, 90);
  },
];

/** Far away from everything. */
const space: Walls = [
  (g) => {
    fill(g, down(g, -190, 1140, "#0a0c2c", "#1c1a54", "#3c1f5c", "#0c0a26"), "M640 -190 H2200 V1140 H640Z");
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      oval(g, 640 + t * 1560, 760 - t * 720 + Math.sin(i * 2.3) * 60, 130, 60 + (i % 4) * 14, ["#4a2c7a", "#6a3c8c", "#2f3a8c", "#a8508c"][i % 4], -0.5);
    }
  },
  (g) => {
    // These two steps never fall into rows
    for (let i = 0; i < 170; i++) oval(g, 704 + ((i * 0.7549) % 1) * 1390, -106 + ((i * 0.5698) % 1) * 1000, 3 + (i % 4) * 1.5, 3 + (i % 4) * 1.5, ["#ffffff", "#ffe9b0", "#a8d0ff", "#ffc0d0"][i % 4]);
    // A planet with rings, a red one, and the blue one we come from
    put(g, 1660, 240, 1, -0.3, (g) => {
      trace(g, "#c8a878", 24, "M-210 0 A210 48 0 0 1 210 0");
      oval(g, 0, 0, 118, 118, across(g, -118, 118, "#ffe9b0", "#e8a05a", "#7a3c4c"));
      for (const y of [-54, -14, 34]) trace(g, "#c87a4a", 11, `M${-Math.sqrt(12600 - y * y)} ${y} Q0 ${y + 26} ${Math.sqrt(12600 - y * y)} ${y}`);
      trace(g, "#f4dcb0", 24, "M-210 0 A210 48 0 0 0 210 0");
    });
    oval(g, 1010, 200, 56, 56, across(g, 950, 1070, "#ff9a7a", "#7a2434"));
    for (const [x, y, r] of [[994, 180, 12], [1026, 218, 16], [986, 228, 8]]) oval(g, x, y, r, r * 0.8, "#a83a3c");
    // The ground of a moon, to stand on
    fill(g, down(g, 850, 1140, "#d8d4e0", "#5a5678"), "M640 930 C1000 850 1700 850 2200 930 V1140 H640Z");
    for (const [x, y, r] of [[960, 990, 60], [1290, 940, 34], [1560, 1040, 80], [1880, 960, 46]]) {
      oval(g, x, y, r, r * 0.3, "#8a86a4");
      oval(g, x + 4, y + 5, r * 0.8, r * 0.2, "#6a6688");
    }
    oval(g, 1300, 420, 84, 84, across(g, 1216, 1384, "#8fd0ff", "#2f70c8", "#14305c"));
    fill(g, "#7ac070", "M1250 380 C1280 350 1320 360 1316 396 C1310 430 1270 440 1256 420Z", "M1330 430 C1350 420 1372 432 1360 456 C1346 480 1326 466 1330 430Z");
    for (const [x, y] of [[1270, 366], [1340, 402]]) trace(g, "#ffffff", 8, `M${x - 30} ${y} q30 -12 64 4`);
  },
];

/** Any place that a page can be set in, the dark between its letters, whether it lies under the sky, and the signs that nobody needs to see there, because they are there already. */
export const PLACE: Record<Exclude<Place, "open">, { walls: Walls; color: string; open?: boolean; has?: string }> = {
  home: { walls: home, color: "#4a2426" },
  palace: { walls: palace, color: "#4a1a34" },
  school: { walls: school, color: "#2c5458" },
  study: { walls: study, color: "#2c161c" },
  temple: { walls: temple, color: "#3c2030" },
  prison: { walls: prison, color: "#2c1a1c" },
  cave: { walls: den, color: "#1c2826" },
  forest: { walls: forest, color: "#1c3c2c", open: true, has: "🌲🌳🌴" },
  street: { walls: street, color: "#4a2c50", open: true, has: "🏙🌆🏘🏠🏡🏢🏬🏪" },
  shore: { walls: shore, color: "#2c7a98", open: true, has: "🌊🏖🏝🌴" },
  ship: { walls: deck, color: "#24406c", open: true, has: "🌊🚢⛵🛳⛴🛶🚤" },
  underwater: { walls: deep, color: "#1a4a80", open: true, has: "🌊🌿🪸🏖🏝" },
  snow: { walls: snow, color: "#5a78a8", open: true, has: "❄🏔⛰🗻🌨" },
  space: { walls: space, color: "#14123c", open: true, has: "🌌🌠" },
};
