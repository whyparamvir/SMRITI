import { across, down, fill, limb, oval, trace } from "../tools";
import { boards, box, candle, FLOOR, glow, pointed, snowfall, stones, type Walls } from "./tools";

/** The Count's guest room: cold stone, a fire that warms nobody, and a window over the snow. */
export const chamber: Walls = [
  (g) => {
    box(g, { wall: ["#3a2342", "#50304a"], side: ["#2e1b38", "#160d20"], roof: ["#120a1a", "#24152c"], floor: ["#4a2c34", "#24141f"] });
    stones(g, 860, 40, 1800, FLOOR, "#6d4660", "#24152c");
    boards(g, "#20111b");
    glow(g, 1010, 700, 420, "#ff8a3ca0");
    for (const x of [980, 1330, 1680]) limb(g, [[x, -190], [1330 + (x - 1330) * 1.0, 40]], 34, "#1a0f22");
    fill(g, "#1a0f22", "M800 22 H1860 V66 H800Z");
  },
  (g) => {
    pointed(g, 1590, 190, 230, 400, "#7a6480", () => {
      fill(g, down(g, 120, 590, "#86203a", "#d63c3a", "#ee8a6e"), "M1400 100 H1800 V640 H1400Z");
      oval(g, 1640, 260, 52, 52, "#f8efe4");
      fill(g, "#573563", "M1440 600 L1500 470 L1550 540 L1610 440 L1680 560 L1740 600Z");
      fill(g, "#e9e3f2", "M1440 640 V570 C1520 540 1640 580 1740 550 V640Z");
      snowfall(g, 1470, 150, 1710, 590);
    });
    // The hearth, with a stone hood, and his arms above it
    fill(g, "#6a4d62", "M872 470 L910 380 H1120 L1158 470Z");
    fill(g, "#4a3148", "M880 470 H1150 V812 H880Z");
    fill(g, "#120810", "M924 560 C940 510 1090 510 1106 560 V812 H924Z");
    fill(g, "#d8552a", "M944 812 C930 730 980 720 976 650 C1012 690 1004 716 1026 690 C1030 650 1046 640 1042 610 C1086 670 1100 750 1084 812Z");
    fill(g, "#ffb347", "M968 812 C960 760 996 750 1000 700 C1030 740 1050 720 1052 690 C1074 740 1070 780 1062 812Z");
    fill(g, "#fff0b8", "M992 812 C990 780 1012 770 1018 744 C1036 772 1044 790 1038 812Z");
    fill(g, "#8d2b3b", "M980 200 H1050 V280 C1050 310 1030 326 1015 334 C1000 326 980 310 980 280Z");
    trace(g, "#d9a93f", 6, "M992 292 L1038 214 M992 214 L1038 292");
    // A table with a basin to shave at, and two candles
    fill(g, down(g, 770, 800, "#8a5a42", "#4a2a2e"), "M1280 770 H1800 V800 H1280Z");
    for (const x of [1300, 1770]) fill(g, "#4a2a2e", `M${x - 10} 800 h22 v140 h-22Z`);
    fill(g, "#cfc8e4", "M1690 742 H1786 C1782 768 1764 772 1738 772 C1712 772 1694 768 1690 742Z");
    for (const x of [1320, 1370]) candle(g, x, 770, x === 1320 ? 54 : 34);
  },
];

/** Door after door after door. */
export const corridor: Walls = [
  (g) => {
    box(g, { l: 900, r: 1760, t: 90, wall: ["#332440", "#46304c"], side: ["#2a1c36", "#120b1c"], roof: ["#0f0818", "#21142c"], floor: ["#5a4664", "#2a1c36"] });
    stones(g, 900, 90, 1760, FLOOR, "#655070", "#1f142a");
    for (const x of [1000, 1330, 1660]) glow(g, x, 360, 260, "#ff9a3c90");
    for (let i = 0; i < 6; i++) trace(g, "#1f142a", 5, `M${900 - i * 44} ${FLOOR + i * i * 9 + 12} H${1760 + i * 74}`);
    boards(g, "#1f142a", 900, 1760, 8);
  },
  (g) => {
    // Vaults, one behind the other
    for (const [d, c] of [[0, "#7d6688"], [46, "#4c3a58"]] as const) trace(g, c, 26, `M${930 - d} ${FLOOR + d} V300 C${930 - d} ${120 - d} ${1120} ${70 - d} 1330 ${70 - d} C1540 ${70 - d} ${1730 + d} ${120 - d} ${1730 + d} 300 V${FLOOR + d}`);
    for (const x of [1000, 1330, 1660]) {
      limb(g, [[x, 470], [x, 400]], 12, "#2a1c36");
      oval(g, x, 384, 26, 12, "#8a6a4a");
      fill(g, "#f08a34", `M${x - 24} 384 C${x - 30} 340 ${x - 6} 330 ${x} 290 C${x + 12} 330 ${x + 32} 340 ${x + 24} 384Z`);
      fill(g, "#ffe08a", `M${x - 12} 384 C${x - 14} 356 ${x} 350 ${x + 2} 326 C${x + 12} 354 ${x + 16} 362 ${x + 12} 384Z`);
    }
  },
];

/** Under the deck: ribs of oak, one swinging lantern, and the sea on the other side of the boards. */
export const hold: Walls = [
  (g) => {
    box(g, { l: 900, r: 1760, t: 120, wall: ["#4a2f2a", "#2c1a1e"], side: ["#3a231f", "#170d10"], roof: ["#24140f", "#4a2f24"], floor: ["#5c3b2c", "#2a1814"] });
    for (let y = 150; y < FLOOR; y += 52) trace(g, "#1c100f", 7, `M900 ${y} C1100 ${y + 26} 1560 ${y + 26} 1760 ${y}`);
    boards(g, "#1c100f", 900, 1760, 12);
    glow(g, 1330, 330, 480, "#ffb34790");
  },
  (g) => {
    for (const x of [780, 960, 1160, 1500, 1700, 1880]) {
      const k = (x - 1330) / 550;
      trace(g, "#7a4c34", 30, `M${x} -60 C${x + k * 150} 260 ${x + k * 150} 620 ${x - k * 40} ${FLOOR + 90}`);
      trace(g, "#a8704a", 8, `M${x - 8} -60 C${x + k * 150 - 8} 260 ${x + k * 150 - 8} 620 ${x - k * 40 - 8} ${FLOOR + 90}`);
    }
    fill(g, "#6a4330", `M640 -40 H2200 V30 H640Z`);
    limb(g, [[1330, 30], [1330, 210]], 6, "#2a1814");
    fill(g, "#2a1814", "M1286 210 H1374 L1390 238 H1270Z", "M1280 350 H1380 V372 H1280Z");
    fill(g, "#ffc45a", "M1288 238 H1372 V350 H1288Z");
    oval(g, 1330, 300, 22, 38, "#fff6d0");
    // Water that has found its way in
    for (const [x, y] of [[1010, 420], [1610, 520], [1200, 640]]) limb(g, [[x, y], [x + 6, y + 50], [x - 4, y + 110]], 6, "#8fc6d8");
  },
];

/** The old chapel where he had his boxes put: broken, holy once, and full of morning. */
export const chapel: Walls = [
  (g) => {
    box(g, { l: 880, r: 1780, t: 20, wall: ["#5a4a78", "#6d5a80"], side: ["#463862", "#241a38"], roof: ["#1d1430", "#3a2c54"], floor: ["#7a6a86", "#3a2c54"] });
    stones(g, 880, 20, 1780, FLOOR, "#8d7a9c", "#3a2c54", 64);
    for (let i = 0; i < 6; i++) trace(g, "#3a2c54", 5, `M${880 - i * 40} ${FLOOR + i * i * 9 + 12} H${1780 + i * 74}`);
    boards(g, "#3a2c54", 880, 1780, 8);
    // Daylight falls through the windows, and lies on the floor
    g.globalAlpha = 0.34;
    for (const x of [1060, 1330, 1600]) fill(g, "#fff2c8", `M${x - 60} 240 H${x + 60} L${x + 10} 1080 H${x - 250}Z`);
    g.globalAlpha = 1;
  },
  (g) => {
    for (const [x, c] of [[1060, "#e0688a"], [1330, "#5fa0d8"], [1600, "#e0a04a"]] as const)
      pointed(g, x, 150, x === 1330 ? 170 : 140, x === 1330 ? 400 : 330, "#a694b4", () => {
        fill(g, "#fff6dc", `M${x - 120} 40 H${x + 120} V640 H${x - 120}Z`);
        for (let i = 0; i < 7; i++) for (let k = -1; k < 2; k++) if ((i + k) % 2) fill(g, i % 3 ? c : "#fff0b0", `M${x + k * 50} ${120 + i * 66} l25 33 l-25 33 l-25 -33Z`);
      });
    for (const x of [905, 1195, 1465, 1755]) {
      fill(g, across(g, x - 26, x + 26, "#a694b4", "#6d5a80"), `M${x - 24} ${FLOOR + 14} V200 H${x + 24} V${FLOOR + 14}Z`);
      fill(g, "#bcaac8", `M${x - 38} 200 L${x - 24} 166 H${x + 24} L${x + 38} 200Z`, `M${x - 36} ${FLOOR + 30} V${FLOOR - 6} H${x + 36} V${FLOOR + 30}Z`);
    }
    // Ivy that has come in through the roof
    for (const [x, n] of [[905, 9], [1755, 12], [1465, 5]]) for (let i = 0; i < n; i++) oval(g, x + Math.sin(i * 1.7) * 26, 60 + i * 34, 15, 11, i % 2 ? "#3f7a4a" : "#2c5a3a", i);
  },
];

/** A harbour in the north of England, on a night when no ship should be at sea: red roofs under a cliff, and an abbey without a roof. */
export const harbour: Walls = [
  (g) => {
    fill(g, down(g, -190, 640, "#141a30", "#2c3558", "#56567c", "#8a7a94"), "M640 -190 H2200 V640 H640Z");
    for (let i = 0; i < 16; i++) oval(g, 700 + ((i * 263) % 1480), -150 + ((i * 97) % 480), 190 + (i % 4) * 40, 34 + (i % 3) * 12, i % 3 ? "#1c2340" : "#454a70", -0.12);
    fill(g, down(g, 330, 660, "#4c4a66", "#2a2a44"), "M640 660 V300 C760 300 900 330 1010 372 C1090 402 1130 470 1190 540 C1240 590 1330 610 1420 660Z");
    fill(g, "#6f8a6a", "M640 312 V296 C760 294 900 322 1014 364 C1080 392 1110 430 1140 470 C1080 420 1000 390 900 356 C800 330 720 316 640 312Z");
    fill(g, down(g, 636, 1140, "#4f6a8a", "#2c4a70", "#12203c"), "M640 636 H2200 V1140 H640Z");
    for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) {
      const [x, y, w] = [640 + ((i * 187 + r * 91) % 1560), 652 + r * r * 5.4 + r * 6, 40 + r * 12];
      trace(g, i % 3 ? "#7f9cc0" : "#dfe9f5", 5 + r * 0.9, `M${x} ${y} Q${x + w * 0.3} ${y - 10 - r * 2} ${x + w * 0.6} ${y - 2} T${x + w * 1.2} ${y}`);
    }
  },
  (g) => {
    // What is left of the abbey, against the storm
    const stone = "#8a84a4";
    fill(g, stone, "M790 316 V150 L812 120 L834 150 V206 L880 176 L930 210 V160 L948 130 L966 160 V346 L930 334 V262 C930 236 884 236 884 262 V326 L834 318 V258 H812 V318Z");
    for (const [x, y] of [[822, 176], [906, 226], [948, 196]]) fill(g, "#2c3558", `M${x - 8} ${y + 26} V${y} Q${x} ${y - 18} ${x + 8} ${y} V${y + 26}Z`);
    // The town, huddled together at its foot, and somebody still awake in every second house
    for (let i = 0; i < 16; i++) {
      const row = i % 3;
      const [x, y] = [1040 + i * 37, 590 + row * 26 - Math.max(0, 5 - i) * 24];
      fill(g, ["#d8cdbf", "#a99cae", "#c0a894"][row], `M${x} ${y + 58} V${y + 14} H${x + 52} V${y + 58}Z`);
      fill(g, ["#b04a3a", "#8c3440", "#c25e40"][row], `M${x - 6} ${y + 18} L${x + 26} ${y - 14} L${x + 58} ${y + 18}Z`);
      fill(g, i % 2 ? "#ffd873" : "#3a3450", `M${x + 12} ${y + 26} h12 v14 h-12Z`, `M${x + 32} ${y + 26} h12 v14 h-12Z`);
    }
    // The pier, and the light at its end
    fill(g, "#5a5670", "M1560 640 H2010 V672 H1560Z");
    for (let x = 1580; x < 2010; x += 48) fill(g, "#3a3854", `M${x} 672 h16 v44 h-16Z`);
    fill(g, "#ffeeb0a0", "M1934 440 L640 250 V400Z");
    fill(g, across(g, 1900, 1970, "#f4efe6", "#a9a2b4"), "M1914 640 L1922 460 H1950 L1958 640Z");
    fill(g, "#b8324a", "M1917 590 L1919 540 H1953 L1955 590Z", "M1916 460 L1936 424 L1956 460Z");
    oval(g, 1936, 448, 17, 14, "#fff6c8");
  },
];
