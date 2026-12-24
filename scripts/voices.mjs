// Records the English voices for the three built-in worlds, and the three demo lines.
//   node --env-file=.env scripts/voices.mjs               make what is missing
//   node --env-file=.env scripts/voices.mjs --force       make everything again
//   node --env-file=.env scripts/voices.mjs demo-1 ...    make only these again
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = resolve(root, "public/voice");

/** Turns a TypeScript file and the files it imports into one importable URL, so nothing is copied by hand. */
function urlOf(path) {
  const js = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  const linked = js.replace(/^(import |(?:import|export)\b[^"'\n]*\bfrom )["']([^"']+)["']/gm, (_, head, name) => {
    if (name === "server-only") return `${head}"data:text/javascript,"`;
    const url = name.startsWith(".") ? urlOf(resolve(dirname(path), `${name}.ts`)) : import.meta.resolve(name);
    return `${head}${JSON.stringify(url)}`;
  });
  return `data:text/javascript;base64,${Buffer.from(linked).toString("base64")}`;
}
export const load = (file) => import(urlOf(resolve(root, "src/lib", file)));

const { WORLDS } = await load("worlds.ts");
const { DEMO } = await load("demo.ts");
const { speak } = await load("sarvam.ts");
const { SPEAKERS } = await load("speakers.ts");

/** Everything that is recorded: file name, words, language and voice. */
export const CLIPS = [
  ...WORLDS.flatMap((w) =>
    w.beats.flatMap((b) => [
      { name: `${w.id}-${b.id}-p`, text: b.passage, lang: "en-IN", voice: "narrator" },
      { name: `${w.id}-${b.id}-q`, text: b.question, lang: "en-IN", voice: b.asker },
    ]),
  ),
  ...DEMO.map((d, i) => {
    // The people in the demo are not characters, so they speak at Bulbul's own pace.
    SPEAKERS[`demo-${i + 1}`] = { speaker: d.speaker, pace: 1, pitch: 0 };
    return { name: `demo-${i + 1}`, text: d.text, lang: d.lang, voice: `demo-${i + 1}` };
  }),
].map((c) => ({ ...c, path: resolve(OUT, `${c.name}.mp3`) }));

/** Runs jobs a few at a time and tries each one twice. */
export async function pool(items, job, width = 5) {
  const queue = [...items];
  const failed = [];
  await Promise.all(
    Array.from({ length: width }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        try {
          await job(item).catch(() => job(item));
        } catch (e) {
          failed.push(`${item.name}: ${e.message}`);
        }
      }
    }),
  );
  return failed;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const names = args.filter((a) => !a.startsWith("--"));
  const unknown = names.filter((n) => !CLIPS.some((c) => c.name === n));
  if (unknown.length) throw new Error(`No such clip: ${unknown.join(", ")}`);
  const todo = CLIPS.filter((c) => (names.length ? names.includes(c.name) : args.includes("--force") || !existsSync(c.path)));
  mkdirSync(OUT, { recursive: true });
  const failed = await pool(todo, async (c) => {
    writeFileSync(c.path, await speak(c.text, c.lang, c.voice));
    console.log(`made ${c.name}`);
  });
  const chars = todo.reduce((n, c) => n + c.text.length, 0);
  console.log(`${todo.length - failed.length} of ${todo.length} made, ${chars} characters, about ₹${((chars * 3) / 1000).toFixed(2)}`);
  if (failed.length) {
    console.error(failed.join("\n"));
    process.exitCode = 1;
  }
}
