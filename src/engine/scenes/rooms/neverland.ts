import { across, down, fill, limb, oval, put, trace, within, type G } from "../tools";
import { boards, box, curtain, FLOOR, glow, type Walls } from "./tools";

const star = (g: G, x: number, y: number, k: number, color: string) => put(g, x, y, k, 0.2, (g) => fill(g, color, "M0 -12 L4 -4 L12 0 L4 4 L0 12 L-4 4 L-12 0 L-4 -4Z"));

/** The Darlings' nursery by night. The window over the seat is where it is in the house, so that whoever sits there sits there. */
export const nursery: Walls = [
  (g) => {
    box(g, { l: 640, r: 1900, t: -60, b: 700, wall: ["#2c3a74", "#4a5a9a"], side: ["#2a3468", "#141a3c"], roof: ["#10142e", "#28326a"], floor: ["#7a5a5c", "#2c2440"] });
    for (let x = 660; x < 1900; x += 64) fill(g, "#3c4a88", `M${x} -60 h26 V600 h-26Z`);
    fill(g, down(g, 590, 700, "#e8dcc8", "#a89ab0"), "M640 590 H1900 V700 H640Z");
    boards(g, "#4a3850", 640, 1900, 14, 700);
    glow(g, 870, 420, 430, "#8fb0ff70");
    for (const x of [1230, 1500, 1770]) glow(g, x, 330, 200, "#ffcf6ac0");
  },
  (g) => {
    for (let i = 0; i < 30; i++) star(g, 1060 + ((i * 173) % 820), -30 + ((i * 211) % 560), 0.8 + (i % 3) * 0.3, "#8fa0dc");
    // The window stands open, and the night looks in
    fill(g, "#fbf6ea", "M706 584 V320 C706 210 776 176 866 176 C956 176 1026 210 1026 320 V584Z");
    const open = "M732 558 V320 C732 244 796 210 866 210 C936 210 1000 244 1000 320 V558Z";
    within(g, open, () => {
      fill(g, down(g, 200, 560, "#10183c", "#24407c", "#4a7ab0"), "M720 200 H1010 V560 H720Z");
      oval(g, 948, 292, 34, 34, "#fff6d8");
      oval(g, 962, 284, 30, 30, "#1c2f64");
      for (const [x, y, k] of [[770, 270, 1.3], [830, 240, 0.8], [880, 330, 1], [800, 400, 0.8], [960, 420, 1.2]]) star(g, x, y, k, "#fff0b0");
      fill(g, "#141a3c", "M720 560 V500 L770 470 L812 506 L850 478 L910 514 L950 486 L1010 520 V560Z");
    });
    curtain(g, 664, 734, 150, 604, "#f4ead8", "#b8a8c4");
    fill(g, "#f4ead8", "M1000 160 C1060 200 1130 230 1120 330 C1112 420 1060 450 1050 560 C1034 470 1016 420 1010 330Z");
    trace(g, "#b8a8c4", 6, "M1030 200 C1076 260 1088 330 1050 420", "M1060 220 C1106 280 1106 340 1072 420");
    fill(g, "#fbf6ea", "M690 556 H1044 V584 H690Z");
    fill(g, "#c8d0ee", "M704 584 H1030 V604 H704Z");
    // Three beds in a row, and a night light over each. Two are asleep.
    for (const [i, x] of [1230, 1500, 1770].entries()) {
      fill(g, "#8a5a3c", `M${x - 108} 500 C${x - 100} 440 ${x + 100} 440 ${x + 108} 500 V720 H${x + 86} V560 H${x - 86} V720 H${x - 108}Z`);
      fill(g, "#fbf6ea", `M${x - 80} 540 C${x - 60} 510 ${x + 60} 510 ${x + 80} 540 V600 H${x - 80}Z`);
      if (i !== 1) {
        oval(g, x, 548, 31, 32, "#f3c49a");
        fill(g, i ? "#6a4020" : "#e0a858", `M${x - 34} 552 C${x - 40} 500 ${x + 40} 500 ${x + 34} 552 C${x + 20} 526 ${x - 14} 524 ${x - 34} 552Z`);
        trace(g, "#4a2a20", 4, `M${x - 18} 556 Q${x - 11} 563 ${x - 5} 556`, `M${x + 6} 556 Q${x + 12} 563 ${x + 18} 556`);
      }
      fill(g, down(g, 580, 770, ["#d8604a", "#7fa8dc", "#8fbf6a"][i], "#4a3868"), `M${x - 96} ${i === 1 ? 640 : 590} C${x - 50} ${i === 1 ? 660 : 566} ${x + 50} ${i === 1 ? 600 : 566} ${x + 96} 590 L${x + 112} 760 H${x - 112}Z`);
      trace(g, "#fbf6ea", 8, `M${x - 98} 616 Q${x} 596 ${x + 98} 616`);
      fill(g, "#8a5a3c", `M${x - 118} 750 H${x + 118} V780 H${x - 118}Z`);
      oval(g, x, 352, 17, 24, "#fff6cc");
      fill(g, "#e0a03c", `M${x - 24} 372 H${x + 24} L${x + 12} 396 H${x - 12}Z`);
    }
    // Toys, where they were dropped
    for (const [x, y, c] of [[1100, 850, "#d8604a"], [1160, 868, "#e0a03c"], [1130, 802, "#3f8a8a"]] as const) {
      fill(g, c, `M${x} ${y} h54 v52 h-54Z`);
      star(g, x + 27, y + 26, 1.4, "#fff0b0");
    }
    fill(g, "#e8dcc8", "M1420 900 C1400 850 1420 820 1470 822 L1530 822 C1548 790 1576 776 1600 790 L1622 822 L1590 836 C1584 870 1580 890 1560 900Z");
    trace(g, "#d8604a", 13, "M1390 930 Q1490 990 1600 930");
    limb(g, [[1440, 890], [1424, 946]], 14, "#e8dcc8");
    limb(g, [[1548, 890], [1566, 946]], 14, "#e8dcc8");
    fill(g, "#8a3b52", "M1470 818 H1526 V846 H1470Z");
  },
];

/** The home under the ground: earth, roots, seven hollow trees to come in by, one fire, and one bed for all of them. */
export const burrow: Walls = [
  (g) => {
    fill(g, down(g, -190, FLOOR, "#1c100e", "#3c2218", "#7a4426"), `M640 -190 H2200 V${FLOOR} H640Z`);
    fill(g, down(g, FLOOR, 1140, "#8a5430", "#3a2018"), `M640 ${FLOOR} C1000 ${FLOOR - 26} 1700 ${FLOOR - 26} 2200 ${FLOOR} V1140 H640Z`);
    glow(g, 1762, 760, 620, "#ff9a3cc0");
    for (let i = 0; i < 60; i++) oval(g, 660 + ((i * 197) % 1520), -160 + ((i * 131) % 940), 16 + (i % 4) * 7, 11 + (i % 3) * 5, i % 2 ? "#2c1812" : "#8a5232", i);
    fill(g, "#1c100e", "M640 -190 H2200 V60 C2060 130 1980 40 1840 96 C1700 150 1600 50 1440 108 C1300 156 1180 56 1040 112 C900 160 780 70 640 124Z");
  },
  (g) => {
    // Hollow trees come down through the roof. Everybody has his own.
    for (const [i, x] of [790, 1040, 1280, 1510, 2010].entries()) {
      const w = 46 + (i % 3) * 8;
      fill(g, across(g, x - w, x + w, "#3a2018", "#a86a3c", "#4a2a1c"), `M${x - w} -190 H${x + w} C${x + w - 8} 300 ${x + w} 600 ${x + w + 40} ${FLOOR + 14} H${x - w - 40} C${x - w} 600 ${x - w + 8} 300 ${x - w} -190Z`);
      fill(g, "#180c0c", `M${x - 26} ${FLOOR} V${FLOOR - 150} C${x - 26} ${FLOOR - 208} ${x + 26} ${FLOOR - 208} ${x + 26} ${FLOOR - 150} V${FLOOR}Z`);
      trace(g, "#5a3420", 6, `M${x - w + 16} -160 C${x - w + 24} 200 ${x - w + 12} 460 ${x - w + 4} 640`, `M${x + w - 18} -100 C${x + w - 26} 200 ${x + w - 14} 460 ${x + w} 700`);
      oval(g, x, FLOOR - 236, 15, 11, "#e0a03c");
    }
    // Roots, and stockings drying on them
    trace(g, "#6a3c24", 15, "M640 250 C800 330 900 230 1040 300 C1180 360 1300 270 1510 340", "M1510 300 C1680 380 1860 280 2010 350 C2100 390 2160 350 2200 360");
    for (const [i, x] of [880, 950, 1130, 1200, 1390, 1650, 1880].entries()) {
      const y = 288 + (i % 3) * 14;
      fill(g, ["#d8604a", "#fbf6ea", "#7fa8dc", "#8fbf6a"][i % 4], `M${x} ${y} h28 v60 q26 4 30 24 q-2 12 -24 10 h-34Z`);
      fill(g, "#fff0c8", `M${x - 3} ${y} h34 v12 h-34Z`);
    }
    // One fire, big enough for a whole deer
    fill(g, across(g, 1590, 1934, "#5a4a44", "#b89a7c", "#5a4a44"), "M1590 856 V660 C1590 540 1680 500 1762 500 C1844 500 1934 540 1934 660 V856Z");
    fill(g, "#1a0c0c", "M1642 856 V680 C1642 590 1700 562 1762 562 C1824 562 1882 590 1882 680 V856Z");
    fill(g, "#e8642a", "M1670 852 C1650 760 1706 750 1708 690 C1740 730 1752 700 1754 640 C1790 700 1800 720 1814 690 C1826 750 1874 770 1852 852Z");
    fill(g, "#ffb347", "M1700 852 C1690 790 1730 780 1736 730 C1758 760 1766 750 1770 706 C1794 760 1830 790 1822 852Z");
    fill(g, "#fff0b8", "M1730 852 C1728 810 1756 800 1762 764 C1780 800 1800 812 1794 852Z");
    // One bed for all of them
    fill(g, "#6a3c24", "M838 640 C836 610 880 606 884 640 V884 H838Z", "M1216 690 C1214 664 1254 662 1258 690 V884 H1216Z", "M838 812 H1258 V850 H838Z");
    fill(g, "#fbf6ea", "M880 716 C900 688 980 690 1000 716 V780 H880Z");
    fill(g, down(g, 716, 830, "#c8864a", "#7a4426"), "M960 740 C1040 706 1160 712 1222 744 V822 H940Z");
    for (const [x, y] of [[1000, 762], [1070, 744], [1140, 766], [1190, 750], [1040, 800], [1110, 802]]) oval(g, x, y, 14, 10, "#f0cf8a", 0.3);
    // Mushrooms to sit on
    for (const [x, y, k] of [[1330, 930, 1], [1440, 1010, 1.2], [2080, 940, 1.1]]) put(g, x, y, k, 0, (g) => {
      fill(g, "#f4e4c8", "M-20 0 C-16 -30 -16 -40 -14 -56 H14 C16 -40 16 -30 20 0Z");
      fill(g, "#d8482f", "M-58 -50 C-50 -104 50 -104 58 -50 C30 -40 -30 -40 -58 -50Z");
      for (const [u, v] of [[-26, -66], [4, -80], [30, -62]]) oval(g, u, v, 8, 6, "#fff6e0");
    });
  },
];
