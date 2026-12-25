import type { Draw } from "../../paint";
import { across, down, fill, limb, oval, trace, within } from "../tools";
import { boards, box, candle, chequers, FLOOR, glow, stones, type Walls } from "./tools";

/** The farmhouse from inside, while the storm carries it: one room, a stove, a bed, and nothing outside but wind. */
export const farm: Walls = [
  (g) => {
    box(g, { l: 860, r: 1800, t: 60, wall: ["#8a7a6a", "#a8917a"], side: ["#6d5f58", "#2c2830"], roof: ["#241f28", "#5a4e4c"], floor: ["#8a6a4c", "#3c2c28"] });
    for (let y = 96; y < FLOOR; y += 46) trace(g, "#6a5a50", 6, `M860 ${y} H1800`);
    boards(g, "#4a382e", 860, 1800, 11);
    for (const x of [860, 1330, 1800]) fill(g, "#5a4a44", `M${x - 14} 60 h28 V${FLOOR} h-28Z`);
    glow(g, 1080, 250, 330, "#ffc45a80");
  },
  (g) => {
    // The window, and the cyclone going round and round behind it
    fill(g, "#e8dcc4", "M1180 170 H1500 V500 H1180Z");
    within(g, "M1202 192 H1478 V478 H1202Z", () => {
      fill(g, down(g, 190, 480, "#2c3a48", "#5a6a74", "#a0a890"), "M1200 190 H1480 V480 H1200Z");
      for (let i = 0; i < 9; i++) trace(g, i % 2 ? "#dfe3d8" : "#46525e", 13, `M1190 ${220 + i * 34} C1270 ${186 + i * 34} 1400 ${256 + i * 34} 1490 ${204 + i * 34}`);
      limb(g, [[1270, 300], [1310, 270], [1350, 306]], 8, "#241f28");
      limb(g, [[1390, 390], [1420, 410]], 9, "#7a4a2c");
    });
    trace(g, "#e8dcc4", 12, "M1340 190 V480", "M1200 335 H1480");
    for (const [a, b] of [[1150, 1214], [1466, 1530]]) fill(g, across(g, a, b, "#c8586a", "#f0a0a4", "#c8586a"), `M${a} 156 H${b} V500 Q${(a + b) / 2} 530 ${a} 500Z`);
    // A stove, whose pipe has come loose
    fill(g, "#2c2a34", "M900 600 H1050 V800 H900Z", "M884 584 H1066 V610 H884Z", "M950 584 V150 L990 120 V584Z");
    fill(g, "#f08a34", "M930 664 H1020 V740 H930Z");
    fill(g, "#ffe08a", "M948 740 C940 700 966 700 970 676 C986 704 1002 710 998 740Z");
    // Her bed, with a quilt of many colours
    fill(g, "#7a4a2c", "M1420 610 H1446 V884 H1420Z", "M1822 520 H1850 V884 H1822Z", "M1420 800 H1850 V836 H1420Z");
    fill(g, "#fbf6ea", "M1700 660 C1740 636 1820 640 1826 676 V740 H1690Z");
    for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) fill(g, ["#7fa8dc", "#f0c84a", "#d8604a", "#8fbf6a", "#fbf6ea"][(i * 2 + r * 3) % 5], `M${1440 + i * 30} ${716 + r * 34} h30 v34 h-30Z`);
    // A lamp that hangs crooked, and a picture that does not hang straight either
    limb(g, [[1080, 60], [1108, 190]], 5, "#3c2c28");
    fill(g, "#d9a93f", "M1066 226 L1092 188 L1128 194 L1146 238Z");
    oval(g, 1106, 244, 22, 19, "#fff6cc", 0.2);
    fill(g, "#7a4a2c", "M1590 250 L1716 226 L1734 330 L1610 354Z");
    fill(g, "#d9cfae", "M1606 264 L1704 244 L1718 318 L1622 338Z");
    fill(g, "#8f9a6a", "M1614 306 L1712 290 L1718 318 L1622 338Z");
  },
];

/** The throne room of the Wizard, all of green marble. In the corner, on a step, a screen can stand. */
export const throne: Walls = [
  (g) => {
    box(g, { l: 820, r: 1960, t: -60, wall: ["#0f4a3e", "#2a8a66"], side: ["#1f6a52", "#08201e"], roof: ["#061a18", "#14463a"], floor: ["#8fd0a0", "#14463a"] });
    chequers(g, "#bfe8b8", "#1f6e54");
    // Light goes out from where the head is
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const [x, y, w] = [Math.cos(a), Math.sin(a), 0.055];
      g.globalAlpha = 0.5;
      fill(g, i % 2 ? "#8fe0a0" : "#f7e08a", `M${1440 + x * 150} ${190 + y * 150} L${1440 + Math.cos(a - w) * 640} ${190 + Math.sin(a - w) * 640} L${1440 + Math.cos(a + w) * 640} ${190 + Math.sin(a + w) * 640}Z`);
    }
    g.globalAlpha = 1;
    glow(g, 1440, 190, 520, "#e8f8a0b0");
  },
  (g) => {
    for (const x of [860, 1090, 1790, 1960]) {
      const w = x > 1000 && x < 1900 ? 34 : 46;
      fill(g, across(g, x - w, x + w, "#0f4a3e", "#8fe0b0", "#3fa87c", "#0f4a3e"), `M${x - w} ${FLOOR + 24} V-60 H${x + w} V${FLOOR + 24}Z`);
      fill(g, "#e8c45a", `M${x - w - 16} -20 L${x - w} -70 H${x + w} L${x + w + 16} -20Z`, `M${x - w - 14} ${FLOOR + 40} V${FLOOR} H${x + w + 14} V${FLOOR + 40}Z`);
      for (let y = 90; y < 760; y += 150) fill(g, "#d8fcc8", `M${x} ${y - 30} L${x + 16} ${y} L${x} ${y + 30} L${x - 16} ${y}Z`);
    }
    for (const [i, c] of ["#e8f8c8", "#8fd0a0", "#4fa880"].entries()) fill(g, c, `M${1250 - i * 36} ${786 + i * 26} H${1630 + i * 36} V${814 + i * 26} H${1250 - i * 36}Z`);
    // The great throne, blazing with emeralds. Nobody sits on it.
    fill(g, across(g, 1300, 1580, "#1f7a5a", "#7fd8a4", "#1f7a5a"), "M1306 786 V470 C1306 400 1360 430 1380 386 L1440 340 L1500 386 C1520 430 1574 400 1574 470 V786Z");
    fill(g, down(g, 440, 700, "#0d4438", "#14604a"), "M1344 700 V500 C1350 452 1530 452 1536 500 V700Z");
    fill(g, "#e8c45a", "M1286 620 H1344 V786 H1286Z", "M1536 620 H1594 V786 H1536Z", "M1344 700 H1536 V722 H1344Z");
    for (const [x, y] of [[1315, 660], [1565, 660], [1440, 384], [1360, 440], [1520, 440]]) oval(g, x, y, 15, 18, "#d8fcc8");
    // The step in the corner
    fill(g, "#bfe8b8", "M1590 664 H2200 V690 H1590Z");
    fill(g, down(g, 690, 1000, "#2a8a66", "#0d3a30"), "M1606 690 H2200 V1000 L1606 880Z");
    for (let x = 1650; x < 2200; x += 88) trace(g, "#8fd0a0", 6, `M${x} 706 V${890 + (x - 1650) * 0.18}`);
  },
];

/** The kitchen of the Wicked Witch of the West. */
export const scullery: Walls = [
  (g) => {
    box(g, { wall: ["#4a3a4c", "#6a5648"], side: ["#3c2c42", "#1a1020"], roof: ["#140c1a", "#33243a"], floor: ["#7a6a5c", "#33262e"] });
    stones(g, 860, 40, 1800, FLOOR, "#8a7058", "#2a1c2c");
    for (let i = 0; i < 6; i++) trace(g, "#33262e", 5, `M${860 - i * 40} ${FLOOR + i * i * 9 + 12} H${1800 + i * 74}`);
    boards(g, "#33262e", 860, 1800, 8);
    glow(g, 1080, 660, 400, "#8fe05a90");
    for (const x of [1000, 1660]) limb(g, [[x, -190], [x, 40]], 38, "#140c1a");
    fill(g, "#140c1a", "M800 18 H1860 V64 H800Z");
  },
  (g) => {
    // The hearth, and what is cooking
    fill(g, "#7a6458", "M900 420 L940 330 H1220 L1260 420Z");
    fill(g, "#120a16", "M930 420 H1230 V812 H930Z");
    fill(g, "#e8642a", "M980 812 C970 756 1010 750 1020 716 C1046 746 1060 740 1074 700 C1100 744 1130 744 1140 716 C1166 750 1184 770 1176 812Z");
    fill(g, "#ffc45a", "M1020 812 C1016 780 1040 772 1046 752 C1066 776 1078 770 1086 746 C1106 776 1136 780 1130 812Z");
    fill(g, across(g, 970, 1190, "#3c3a48", "#1a1822"), "M972 600 H1188 C1204 700 1160 768 1080 768 C1000 768 956 700 972 600Z");
    fill(g, "#9af06a", "M966 604 C1000 576 1160 576 1194 604 C1160 626 1000 626 966 604Z");
    for (const [x, y, r] of [[1020, 560, 15], [1090, 530, 22], [1140, 566, 12], [1060, 480, 12], [1120, 460, 17]]) oval(g, x, y, r, r, "#c8ff9a");
    // A barred window over a yellow country
    fill(g, "#8a7058", "M1390 150 H1590 V400 H1390Z");
    fill(g, down(g, 170, 380, "#2c2040", "#c87a3a", "#f0c84a"), "M1412 172 H1568 V378 H1412Z");
    fill(g, "#4a2c3c", "M1412 378 V340 L1460 300 L1500 344 L1568 310 V378Z");
    for (const x of [1450, 1490, 1530]) limb(g, [[x, 172], [x, 378]], 9, "#1a1020");
    // Shelves with jars that nobody ought to open
    for (const [r, y] of [[0, 500], [1, 640]]) {
      fill(g, "#2a1a20", `M1330 ${y} H1790 V${y + 16} H1330Z`);
      for (let i = 0; i < 8; i++) {
        const [x, c] = [1346 + i * 56, ["#9af06a", "#c86ae0", "#f0a03c", "#6ac8e0"][(i + r) % 4]];
        const h = 46 + ((i * 7 + r * 3) % 4) * 11;
        fill(g, down(g, y - h, y, "#e8dcc4", c, "#33243a"), `M${x} ${y} V${y - h + 16} L${x + 10} ${y - h} H${x + 28} L${x + 38} ${y - h + 16} V${y}Z`);
      }
    }
    // Her broom, and bundles that hang from the beam
    limb(g, [[1840, 330], [1800, 720]], 12, "#a86a34");
    fill(g, "#d9a94e", "M1786 700 L1816 704 L1840 890 L1740 880Z");
    for (const [x, c] of [[1300, "#7a8f4a"], [1350, "#a8584a"], [1700, "#7a8f4a"]] as const) {
      limb(g, [[x, 60], [x, 120]], 4, "#d9cfae");
      fill(g, c, `M${x} 110 C${x - 30} 160 ${x - 26} 210 ${x} 232 C${x + 26} 210 ${x + 30} 160 ${x} 110Z`);
    }
    candle(g, 1770, 500, 44);
  },
];

/** 430 x 200. Dorothy asleep under the quilt, and Toto asleep on it. */
export const asleep: Draw = (g) => {
  oval(g, 344, 92, 46, 42, "#5a3020");
  oval(g, 336, 100, 33, 34, "#f3c49a");
  trace(g, "#1a0d0c", 5, "M314 100 Q322 108 330 100", "M340 98 Q348 106 356 98");
  trace(g, "#c8586a", 4, "M330 120 Q337 125 344 119");
  oval(g, 318, 114, 7, 5, "#f49a8a");
  fill(g, "#5a3020", "M300 76 C320 48 372 52 386 92 C362 72 330 72 300 90Z");
  const quilt = "M22 176 C24 116 90 98 150 112 C210 84 270 104 316 128 L322 176Z";
  fill(g, "#7fa8dc", quilt);
  within(g, quilt, () => {
    for (let i = 0; i < 11; i++) for (let r = 0; r < 3; r++) fill(g, ["#7fa8dc", "#f0c84a", "#d8604a", "#8fbf6a", "#fbf6ea"][(i * 2 + r * 3) % 5], `M${22 + i * 30} ${86 + r * 32} h30 v32 h-30Z`);
  });
  oval(g, 126, 92, 48, 27, "#17171f");
  oval(g, 170, 98, 23, 18, "#22222e");
  fill(g, "#17171f", "M160 84 L156 62 L174 80Z", "M178 84 L186 64 L190 90Z");
  trace(g, "#8a8aa0", 3, "M166 100 Q171 104 176 100");
};
