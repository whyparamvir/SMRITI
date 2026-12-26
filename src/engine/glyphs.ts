import * as THREE from "three";

/** Letters the worlds are painted with, by script. */
const SCRIPTS = {
  devanagari: "अआइईउऊएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसहक्षज्ञ",
  tamil: "அஆஇஈஉஊஎஐஒகஙசஞடணதநபமயரலவழளறன",
  bengali: "অআইঈউএঐওকখগঘচছজঝটঠডঢতথদধনপফবভমযরলশষসহ",
  telugu: "అఆఇఉఎఐఓకఖగఘచజటడణతదనపబభమయరలవశసహళ",
  kannada: "ಅಆಇಉಎಐಓಕಖಗಘಚಜಟಡಣತದನಪಬಭಮಯರಲವಶಸಹಳ",
  gurmukhi: "ਅਆਇਉਏਓਕਖਗਘਚਛਜਝਟਡਤਦਧਨਪਫਬਭਮਯਰਲਵਸਹ",
  gujarati: "અઆઇઉએઓકખગઘચજઝટડણતદધનપફબભમયરલવશસહ",
  malayalam: "അആഇഉഎഒകഖഗചജഞടണതദനപബമയരലവശസഹളഴ",
} as const;
type Script = keyof typeof SCRIPTS;
export type Fonts = Record<Script | "latin", string>;

/** Formulas used as letters in the science worlds. */
export const FORMULA = { co2: 0, o2: 1, h2o: 2 } as const;
const FORMULAS = ["CO₂", "O₂", "H₂O"];

const CELL = 96;
const SIDE = 20;
const segment = (s: string) => {
  const out: string[] = [];
  for (const { segment: g } of new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(s)) out.push(g);
  return out;
};
const LETTERS: { char: string; script: Script | "latin" }[] = [
  ...FORMULAS.map((char) => ({ char, script: "latin" as const })),
  ...(Object.keys(SCRIPTS) as Script[]).flatMap((script) => segment(SCRIPTS[script]).map((char) => ({ char, script }))),
].slice(0, SIDE * SIDE);

export const GLYPH_COUNT = LETTERS.length;
export const FIRST_LETTER = FORMULAS.length;
export const ATLAS_SIDE = SIDE;

/** Lets the page answer whoever presses something, in the middle of long work. */
export const breath = () => new Promise((go) => setTimeout(go));

export async function makeAtlas(fonts: Fonts): Promise<THREE.CanvasTexture> {
  await Promise.all(
    [...new Set(LETTERS.map((l) => l.script))].map((s) =>
      document.fonts.load(`64px ${fonts[s]}`, LETTERS.find((l) => l.script === s)!.char).catch(() => []),
    ),
  );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CELL * SIDE;
  const g = canvas.getContext("2d")!;
  g.fillStyle = g.strokeStyle = "#fff";
  g.lineJoin = "round";
  for (const [i, { char, script }] of LETTERS.entries()) {
    if (i % 40 === 0) await breath();
    let px = 66;
    g.font = `${px}px ${fonts[script]}`;
    const m = g.measureText(char);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    px *= Math.min(1.15, (CELL - 14) / Math.max(w, h, 1));
    g.font = `${px}px ${fonts[script]}`;
    const n = g.measureText(char);
    // Centre on the ink, not on the baseline, so letters turn around their middle.
    const x = (i % SIDE) * CELL + CELL / 2 + (n.actualBoundingBoxLeft - n.actualBoundingBoxRight) / 2;
    const y = Math.floor(i / SIDE) * CELL + CELL / 2 + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2;
    g.lineWidth = 2.6;
    g.strokeText(char, x, y);
    g.fillText(char, x, y);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.flipY = false;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  return t;
}
