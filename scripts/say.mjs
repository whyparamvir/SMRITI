// Everything SMRITI says, in ten more languages. `node --env-file=.env scripts/say.mjs` lets Sarvam 105B translate what is still missing.
// Short labels need somebody who knows what they are for: those were corrected by hand. `--list` only prints the English lines. A test makes sure that no line is forgotten.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "../src");
const read = (path) => readFileSync(join(SRC, path), "utf8");
const all = (dir) => readdirSync(join(SRC, dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`);
const literals = (code) => [...code.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => JSON.parse(m[0]));

/** What stands between the brackets of every call of t( ) or say( ). */
function spoken(code) {
  const out = [];
  for (const m of code.matchAll(/(?<![\w.])(?:t|say|sayIn\(v\.lang\))\(/g)) {
    let [i, depth] = [m.index + m[0].length, 1];
    const from = i;
    for (; depth && i < code.length; i++) depth += code[i] === "(" ? 1 : code[i] === ")" ? -1 : 0;
    out.push(...literals(code.slice(from, i - 1)));
  }
  return out;
}
/** Pieces of code that look like speech. */
const NOT_SAID = new Set(["audio", "ask", "writing", "Told by"]);
const sentence = /^[A-Z“].*[ .?!]/;

export function lines() {
  const screens = all("components").flatMap((f) => spoken(read(f)));
  // Lists that are written once and said elsewhere.
  const lists = [["components/Home.tsx", /const EVERY[\s\S]*?\n\];/], ["components/Make.tsx", /const WAYS[\s\S]*?\n\] as const;/], ["components/Library.tsx", /const EXAMPLES.*/], ["components/MemoryBook.tsx", /const MARKS.*/], ["engine/view.ts", /const SHELVES.*/], ["engine/view.ts", /const SAY[\s\S]*?\n\};/], ["lib/say.ts", /const NAMED.*/], ["lib/review.ts", /export function dueText[\s\S]*/]]
    .flatMap(([file, part]) => literals(read(file).match(part)[0]))
    .filter((s) => /[A-Z“ ]/.test(s) || ["remembered"].includes(s));
  const engine = ["maker", "library", "margin", "talk", "pages", "director", "keeper", "rest"].flatMap((f) => literals(read(`engine/${f}.ts`)).filter((s) => sentence.test(s) && /\s/.test(s)));
  const books = [...all("lib/worlds"), "lib/anypage.ts", "lib/drawing.ts"].flatMap((f) => [...read(f).matchAll(/^\s*(?:subtitle|note): ("(?:[^"\\]|\\.)*")/gm)].map((m) => JSON.parse(m[1])));
  const guests = [...read("lib/guests.ts").matchAll(/\b(?:deep|bright)\("([^"]+)"/g)].map((m) => m[1]);
  return [...new Set([...screens, ...lists, ...engine, ...books, ...guests])].filter((s) => s && !NOT_SAID.has(s));
}

const LANGS = { hi: "Hindi", ta: "Tamil", bn: "Bengali", te: "Telugu", mr: "Marathi", gu: "Gujarati", kn: "Kannada", ml: "Malayalam", pa: "Punjabi (Gurmukhi script)", od: "Odia" };
const PART = 30;
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();

async function translate(language, part, key, tries = 5) {
  const prompt = `Translate the interface of SMRITI into ${language}. SMRITI is a website on which people read books aloud while a painting beside the words draws every scene. A narrator can read to them, they can talk to the characters, leave spoken notes in the margin, memorize a book by telling it back, and make books of their own from a story, a PDF or a recording.

Rules:
- Write warm, simple, everyday ${language}, as a good app in ${language} would. Address the reader politely (आप, நீங்கள், and the like). Never translate word for word.
- Short lines without a full stop are buttons or labels. Keep them as short as the English, and use a verb for what the reader does.
- "I" is the app speaking. "Read aloud" is what the reader does. "Listen" means that a narrator reads to them. "Memorize" means learning by heart. "Share" means sending a book to somebody. "Make it a book" turns the reader's text into a book.
- Keep {name}, {n}, {all}, {title}, {group} and {year} exactly as they are. Keep SMRITI, Sarvam, Cowork, PDF, Word, WhatsApp, Project Gutenberg, Wikisource, Chrome and Edge in Latin letters. Write names of people and characters in the script of ${language}, as they are known there.
- Use the quotation marks “ ”.

Answer with one JSON object and nothing else: each number, with its line in ${language}.

${JSON.stringify(Object.fromEntries(part.map((s, i) => [i + 1, s])), null, 1)}`;
  const r = await fetch("https://api.sarvam.ai/v2/chat/completions", { method: "POST", headers: { "content-type": "application/json", "api-subscription-key": key }, body: JSON.stringify({ model: "sarvam-105b-conversations", messages: [{ role: "user", content: prompt }], temperature: 0.1, max_tokens: 7000 }) });
  if (r.status === 429 && tries) return new Promise((later) => setTimeout(later, 4000)).then(() => translate(language, part, key, tries - 1));
  if (!r.ok) throw Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  const text = (await r.json()).choices[0].message.content;
  const said = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  return Object.fromEntries(part.flatMap((s, i) => (typeof said[i + 1] === "string" && holes(said[i + 1]) === holes(s) ? [[s, said[i + 1].trim()]] : [])));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const english = lines();
  if (process.argv.includes("--list")) console.log(english.join("\n"), `\n${english.length} lines`);
  else {
    mkdirSync(join(SRC, "lib/say"), { recursive: true });
    const only = process.argv.slice(2).find((a) => !a.startsWith("--"))?.split(",");
    await Promise.all(
      Object.entries(LANGS).filter(([code]) => !only || only.includes(code)).map(async ([code, language]) => {
        const file = join(SRC, `lib/say/${code}.json`);
        const known = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
        const missing = english.filter((s) => !known[s]);
        const words = { ...known };
        // One after another in each language, so that nobody is asked too much at once.
        for (let i = 0; i < missing.length; i += PART) Object.assign(words, await translate(language, missing.slice(i, i + PART), process.env.SARVAM_API_KEY).catch((e) => (console.error(code, String(e).slice(0, 160)), {})));
        writeFileSync(file, JSON.stringify(Object.fromEntries(english.filter((s) => words[s]).map((s) => [s, words[s]])), null, 1) + "\n");
        console.log(code, english.filter((s) => words[s]).length, "of", english.length);
      }),
    );
  }
}
