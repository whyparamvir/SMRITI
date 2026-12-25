// Finds, in every written-out translation, the word that stands for each cue of the painted worlds:
// the word at which something comes into the picture, does something there, or the picture moves to another room. Sarvam 105B is asked, and only
// words that really stand in the passage are kept. What it does not find, the app guesses from the sentence.
//   node --env-file=.env scripts/cues.mjs            everything that is not known yet
//   node --env-file=.env scripts/cues.mjs alice ...  only these worlds, once more
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { load, root } from "./app.mjs";
import { pool } from "./voices.mjs";

const FILE = resolve(root, "src/lib/told/places.json");
const TOLD = { "hi-IN": ["hi", "Hindi"], "pa-IN": ["pa", "Punjabi"], "gu-IN": ["gu", "Gujarati"], "ta-IN": ["ta", "Tamil"] };

// The scenes draw on a canvas. Here nothing is drawn, and only what they name is looked at.
const pen = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => pen), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
globalThis.Path2D = function () {
  return pen;
};
const { SCENES } = await load("engine/scenes/index.ts");
const { WORLDS } = await load("lib/worlds.ts");
const { chat } = await load("lib/sarvam.ts");
const { cueAt, find } = await load("lib/cues.ts");
const { plain, wordsOf } = await load("lib/follow.ts");

const only = process.argv.slice(2);
const places = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const jobs = [];
for (const [lang, [file, language]] of Object.entries(TOLD)) {
  const { told } = await load(`lib/told/${file}.ts`);
  for (const w of WORLDS) {
    if (only.length && !only.includes(w.id)) continue;
    const { things, rooms } = SCENES[w.scene].paint();
    const named = [...things.flatMap((t) => [t, ...t.then.map((d) => ({ part: d.part ?? t.part, cue: d.cue }))]), ...rooms.flatMap((r) => [r, { part: r.part, cue: r.until }])];
    w.beats.forEach((b, part) => {
      const cues = [...new Set(named.flatMap((c) => (c.part === part && typeof c.cue === "string" ? [c.cue] : [])))];
      const known = places[lang]?.[w.id]?.[b.id] ?? {};
      const open = cues.filter((c) => only.length || !(c in known));
      if (open.length) jobs.push({ name: `${lang} ${w.id} ${b.id}`, lang, language, world: w.id, beat: b.id, english: b.passage, shown: told[w.id][b.id][0], cues: open });
    });
  }
}

let [found, asked] = [0, 0];
const failed = await pool(jobs, async (j) => {
  const reply = await chat(
    `You match words between an English passage and its ${j.language} translation. For each English word or phrase you are given, find the ONE ${j.language} word that says the same thing at that place of the story, and copy it exactly as it stands in the translation. If nothing there says it, write -.
Write one line for each, and nothing else: number | ${j.language} word`,
    `ENGLISH: ${j.english}\n\n${j.language.toUpperCase()}: ${j.shown}\n\n${j.cues.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
  );
  const words = wordsOf(j.shown).map(plain);
  j.cues.forEach((cue, i) => {
    asked++;
    const said = new RegExp(`^\\W*${i + 1}\\s*[|.:)]\\s*([^|\\n]+)`, "m").exec(reply)?.[1].trim();
    if (!said || said === "-" || find(said, j.shown) < 0) return;
    // If the word stands there more than once, it is the one nearest to where the English has it.
    const wanted = wordsOf(said).map(plain);
    const all = words.flatMap((_, k) => (wanted.every((w, n) => words[k + n] === w) ? [k] : []));
    const near = cueAt(cue, j.english, j.shown);
    const at = all.reduce((best, k) => (Math.abs(k - near) < Math.abs(best - near) ? k : best));
    (((places[j.lang] ??= {})[j.world] ??= {})[j.beat] ??= {})[cue] = at;
    found++;
  });
});
writeFileSync(FILE, `${JSON.stringify(places, null, 1)}\n`);
console.log(`${found} of ${asked} words found in ${jobs.length} passages`);
if (failed.length) {
  console.error(failed.join("\n"));
  process.exitCode = 1;
}
