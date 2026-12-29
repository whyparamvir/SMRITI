import type { Draw } from "../paint";
import { CAT, cat, FLAMINGO, flamingo, KEY, key, RABBIT, rabbit } from "./alice";
import { BAT, bat, CASTLE, castle } from "./dracula";
import { BEAR, bear, PANTHER, panther, TIGER, tiger, VILLAGE, village, WOLF, wolf } from "./jungle";
import { bride, BRIDE, HAND, hand, RAHMAT, rahmat } from "./kabuli";
import { CROC, crocodile, heart, MONKEY, monkey } from "./monkey";
import { CITY, city, LION, lion, TOTO, toto, WOODMAN, woodman } from "./oz";
import { BOAT, boat, SHIP, ship, TINK, tink } from "./pan";
import { kin } from "./people";
import { cloud } from "./rain";
import { down, limb, oval, type P } from "./tools";

/** Where a thing belongs in a picture: up in the sky, flying, in water, on the horizon, on the ground close to us, or held up to the light. */
export type Place = "sky" | "air" | "water" | "far" | "near" | "held";

const IN: [Place, string][] = [
  ["sky", "☀🌞🌝🌛🌜🌙🌚🌕🌖🌗🌘🌑🌒🌓🌔⭐🌟🌠☁⛅⛈🌤🌥🌦🌧🌨🌩🌪🌫🌈☄🪐⚡"],
  ["air", "🐦🦅🦆🦇🦉🦜🦢🕊🦋🐝🐞🪰🦟🪁✈🛩🚁🚀🛸🎈🪂👻🧚🧞🪽"],
  ["water", "🐟🐠🐡🦈🐙🐬🐳🐋🦀🦞🦐🦑🐊🐸🐢🦭🚣⛵🛶🚤🛥⛴🚢🌊🏊🏄🛟"],
  ["far", "🏙🌆🌲🌳🌴🌵🎋🎄🏔⛰🌋🗻🏕🏖🏜🏝🏞🏟🏛🏗🧱🛖🏘🏚🏠🏡🏢🏣🏤🏥🏦🏨🏩🏪🏫🏬🏭🏯🏰💒🗼🗽⛪🕌🛕🕍⛩🕋⛺🌁🌉🎠🎡🎢🎪🚂🚃🚆🚉🚌🚗🚜🚚⛲🛤🛣"],
  ["near", "💃🕺🏃🚶🧍🧎🗿🛺🚲🛵🏇🛏🛋🪑🚪🪟🪜🔥🌾🌻🌷🌹🌺🌸🌱🌿🍄🎍🎎"],
];
const PLACES = new Map(IN.flatMap(([place, all]) => [...all].map((sign): [string, Place] => [sign, place])));
/** People and animals, by where Unicode keeps them. */
const ALIVE: [number, number][] = [[0x1f400, 0x1f43f], [0x1f466, 0x1f478], [0x1f47c, 0x1f487], [0x1f574, 0x1f57a], [0x1f930, 0x1f93e], [0x1f977, 0x1f9ae], [0x1f9b8, 0x1f9b9], [0x1f9cd, 0x1f9df], [0x1fabf, 0x1facf]];

/** Whether it is somebody, or something. */
export const lives = (sign: string) => ALIVE.some(([a, b]) => sign.codePointAt(0)! >= a && sign.codePointAt(0)! <= b);

export function placeOf(sign: string): Place {
  return PLACES.get(String.fromCodePoint(sign.codePointAt(0)!)) ?? (lives(sign) ? "near" : "held");
}

/** Signs that are only a head, and what stands in for them. */
const WHOLE: Record<string, string> = {
  // These are little framed pictures on some computers, and would stand in the painting as a square.
  "🌫": "☁️", "🌁": "☁️", "🌬": "🍃", "🏞": "🌊", "🌅": "☀️", "🌄": "☀️", "🌇": "☀️", "🌃": "🌙", "🌉": "🌙", "🎑": "🌙", "🌌": "⭐", "💺": "🛋️", "🛗": "🚪", "🐯": "🐅", "🐮": "🐄", "🐷": "🐖", "🐭": "🐁", "🐰": "🐇", "🐴": "🐎", "🐔": "🐓", "🐲": "🐉", "🐶": "🐕", "🐱": "🐈", "🐹": "🐿️" };
const HEADS = new Set([..."👦👧👨👩👱👲👴👵👶🧑🧒🧓🧔"]);
/** These come with their shoulders, and only need the rest of their clothes. */
const BUSTS = new Set([..."👷👸👮💂🕵🧕🤴👼🎅🤶🥷🧙🧛🧝🧚🦸🦹🤵👰"]);
const DRESSES = new Set([..."👧👩👵"]);
/** Whole people, already moving. */
const MOVING = new Set([..."🏃🚶💃🕺🧍🧎🚣🏊🏄🏇🧗🤹🧘"]);
const TONE = "🏽";

/** How a sign is written, at a size. */
export const emojiFigure =
  (sign: string, px: number): Draw =>
  (g) => {
    g.font = `${px * 0.82}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(sign, px / 2, px / 2 + px * 0.04);
  };

const CLOTH: [string, string, string][] = [["#e2574c", "#a32a3c", "#ffd98a"], ["#3f8fa8", "#1f5673", "#ffe2a0"], ["#e39a3b", "#a85a22", "#fff0c8"], ["#7a5bb0", "#46306f", "#f7c9d8"], ["#4f9a62", "#25583f", "#ffe9a6"]];
/** 200 x 430. A head gets a body, in clothes of its own colour, so that it can stand in the picture. */
const PERSON: P = [200, 430];
const person =
  (sign: string): Draw =>
  (g) => {
    const [light, dark, trim] = CLOTH[[...sign].reduce((n, c) => n + c.codePointAt(0)!, 0) % CLOTH.length];
    const dress = DRESSES.has(String.fromCodePoint(sign.codePointAt(0)!));
    const cloth = down(g, 150, 410, light, dark);
    const skin = "#b97a4a";
    if (!dress) for (const x of [78, 122]) {
      limb(g, [[x, 330], [x, 408]], 30, "#e9dcc0");
      limb(g, [[x - 4, 418], [x - 16, 420]], 18, "#3a1f17");
    }
    limb(g, [[62, 206], [34, 262], [48, 312]], 27, dark);
    limb(g, [[138, 206], [170, 258], [152, 308]], 27, dark);
    oval(g, 50, 322, 13, 13, skin);
    oval(g, 151, 319, 13, 13, skin);
    g.fillStyle = cloth;
    g.fill(new Path2D(dress ? "M66 176 C52 236 34 330 18 418 C70 432 130 432 182 418 C166 330 148 236 134 176Z" : "M62 178 C52 240 48 300 44 350 C80 364 120 364 156 350 C152 300 148 240 138 178Z"));
    const hem = dress ? 404 : 342;
    const wide = dress ? 78 : 52;
    limb(g, [[100 - wide, hem], [100, hem + 13], [100 + wide, hem]], 9, trim);
    limb(g, [[72, 186], [100, 236], [128, 186]], 7, trim);
    for (let i = 0; i < 3; i++) limb(g, [[78 + i * 22, 252], [74 + i * 26, 300], [68 + i * 32, hem - 16]], 3, dark);
    g.translate(10, 0);
    emojiFigure(sign, 180)(g);
  };

/** 200 x 430. A robe that goes on from the shoulders of the sign, in the colour of what it wears. */
const robed =
  (sign: string): Draw =>
  (g) => {
    const look = document.createElement("canvas");
    look.width = look.height = 60;
    const small = look.getContext("2d")!;
    emojiFigure(sign, 60)(small);
    const [r, b, l] = small.getImageData(24, 49, 1, 1).data;
    const shade = (k: number) => `rgb(${r * k} ${b * k} ${l * k})`;
    g.fillStyle = down(g, 160, 420, shade(1), shade(0.78), shade(0.5));
    g.fill(new Path2D("M28 172 C30 260 24 340 14 416 C70 430 130 430 186 416 C176 340 170 260 172 172Z"));
    for (const [a, c] of [[64, 54], [100, 100], [136, 146]]) limb(g, [[a, 220], [(a + c) / 2, 310], [c, 408]], 4, shade(0.45));
    limb(g, [[16, 408], [100, 423], [184, 408]], 8, "#ffe2a0");
    emojiFigure(sign, 200)(g);
  };

/** 260 x 430. A pine, dark below and lit from the left. */
const PINE: P = [260, 430];
const pine: Draw = (g) => {
  limb(g, [[130, 330], [130, 426]], 26, "#5a3424");
  for (const [y, w] of [[352, 122], [276, 104], [202, 84], [132, 62]]) {
    g.fillStyle = down(g, y - 130, y + 14, "#4f9a5a", "#256048", "#12363a");
    g.fill(new Path2D(`M130 ${y - 132} C${130 - w * 0.35} ${y - 60} ${130 - w * 0.7} ${y - 22} ${130 - w} ${y} C${130 - w * 0.6} ${y + 16} ${130 - w * 0.3} ${y + 2} 130 ${y + 16} C${130 + w * 0.3} ${y + 2} ${130 + w * 0.6} ${y + 16} ${130 + w} ${y} C${130 + w * 0.7} ${y - 22} ${130 + w * 0.35} ${y - 60} 130 ${y - 132}Z`));
    for (let i = 0; i < 4; i++) limb(g, [[124 - i * w * 0.14, y - 96 + i * 16], [112 - i * w * 0.2, y - 26 + i * 5]], 4, "#8fc86a");
  }
};
/** 400 x 430. A broad tree in leaf. */
const TREE: P = [400, 430];
const leafy: Draw = (g) => {
  limb(g, [[200, 250], [196, 340], [202, 424]], 44, "#5a3424");
  limb(g, [[200, 290], [140, 240], [110, 190]], 20, "#5a3424");
  limb(g, [[204, 280], [260, 236], [292, 190]], 20, "#4a2a20");
  for (const [x, y, r] of [[110, 190, 82], [292, 196, 86], [200, 226, 78], [148, 110, 88], [256, 112, 86], [200, 78, 74]]) oval(g, x, y, r, r * 0.86, down(g, y - r, y + r, "#7cc05a", "#3f8a4c", "#17503f"));
  for (let i = 0; i < 26; i++) oval(g, 200 + Math.cos(i * 2.4) * (40 + i * 5), 150 + Math.sin(i * 2.4) * (24 + i * 3.4), 9, 6, i % 3 ? "#a6d86a" : "#2c6e48", i);
};

type Painted = { draw: Draw; size: P; /** How tall it stands beside other things in the same place. */ tall?: number };
/** Things that SMRITI has painted for its own books. A reader's book uses them too, in place of the plain sign. */
const PAINTED: Record<string, Painted> = {
  "🌲": { draw: pine, size: PINE },
  "🎄": { draw: pine, size: PINE },
  "🌳": { draw: leafy, size: TREE },
  "🐒": { draw: monkey("throw"), size: MONKEY },
  "🐵": { draw: monkey("throw"), size: MONKEY },
  "🐊": { draw: crocodile(), size: CROC, tall: 0.6 },
  "❤": { draw: heart(), size: [140, 130] },
  "☁": { draw: cloud("#f7f4ec", "#a7b3c0", "#46566a"), size: [420, 210], tall: 0.8 },
  "👰": { draw: bride, size: BRIDE },
  "👳": { draw: rahmat, size: RAHMAT, tall: 1.2 },
  "🖐": { draw: hand("#1b1718", "#4d4240"), size: HAND },
  "🐅": { draw: tiger, size: TIGER, tall: 0.8 },
  "🐆": { draw: panther, size: PANTHER, tall: 0.75 },
  "🐻": { draw: bear, size: BEAR },
  "🐺": { draw: wolf(), size: WOLF, tall: 0.75 },
  "🦁": { draw: lion, size: LION },
  "🐕": { draw: toto, size: TOTO, tall: 0.55 },
  "🧚": { draw: tink, size: TINK, tall: 0.9 },
  "🤖": { draw: woodman, size: WOODMAN, tall: 1.15 },
  "🛖": { draw: village, size: VILLAGE, tall: 0.6 },
  "🏙": { draw: city, size: CITY },
  "🌆": { draw: city, size: CITY },
  "🏰": { draw: castle, size: CASTLE, tall: 1.5 },
  "🦇": { draw: bat(), size: BAT, tall: 0.6 },
  "🐈": { draw: cat, size: CAT, tall: 0.75 },
  "🐇": { draw: rabbit, size: RABBIT, tall: 0.8 },
  "🦩": { draw: flamingo, size: FLAMINGO, tall: 0.9 },
  "🔑": { draw: key, size: KEY, tall: 0.6 },
  "🗝": { draw: key, size: KEY, tall: 0.6 },
  "⛵": { draw: ship, size: SHIP, tall: 1.5 },
  "🛶": { draw: boat, size: BOAT, tall: 0.5 },
};
/** Skin tones, and the marks that ask for a coloured sign, make no other thing of it. */
export function paintedAs(sign: string): Painted | undefined {
  const first = String.fromCodePoint(sign.codePointAt(0)!);
  const painted = PAINTED[first] ?? kin(sign);
  if (painted) return painted;
  const draw = HEADS.has(first) ? person(sign) : BUSTS.has(first) ? robed(sign) : undefined;
  return draw && { draw, size: PERSON, tall: first === "👶" || first === "👼" ? 0.8 : 1.15 };
}
/** The best way to show a sign: whole, and with a skin that people have. */
export function wholeOf(sign: string): string {
  const [first, ...rest] = sign;
  const people = HEADS.has(first) || BUSTS.has(first) || MOVING.has(first);
  return WHOLE[first] ?? (people && !/[\u{1f3fb}-\u{1f3ff}]/u.test(sign) ? first + TONE + rest.filter((c) => c !== "\ufe0f").join("") : sign);
}
