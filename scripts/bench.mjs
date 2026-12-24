/**
 * Scores bench/retellings.json with the app's own scoreRetelling and compares the verdicts with the labels.
 *
 *   node --env-file=.env scripts/bench.mjs            ask Prism (about a minute, well under a rupee)
 *   node scripts/bench.mjs --cached                   reuse bench/raw.json, no key, no cost
 *   add --tune to show only the half used to choose the thresholds
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";

// Let Node load the app's TypeScript as it is, so the questions tested are the ones in recall.ts.
register(
  `data:text/javascript,${encodeURIComponent(`
    import { readFile } from "node:fs/promises";
    import { createRequire } from "node:module";
    const ts = createRequire(${JSON.stringify(import.meta.url)})("typescript");
    export async function resolve(name, ctx, next) {
      if (name === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
      const bare = name.startsWith(".") && !/\\.[a-z]+$/.test(name);
      return next(bare ? name + ".ts" : name, ctx);
    }
    export async function load(url, ctx, next) {
      if (!url.startsWith("file:") || !url.endsWith(".ts")) return next(url, ctx);
      const { outputText } = ts.transpileModule(await readFile(new URL(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
  `)}`,
);
const { KNOWN_AT, WRONG_AT, scoreRetelling, verdict } = await import("../src/lib/recall.ts");
const { WORLDS } = await import("../src/lib/worlds.ts");

const RAW = new URL("../bench/raw.json", import.meta.url);
const VERDICTS = ["remembered", "missing", "wrong"];
const { items } = JSON.parse(readFileSync(new URL("../bench/retellings.json", import.meta.url), "utf8"));
const factsOf = (world) => WORLDS.find((w) => w.id === world).beats.map((b) => ({ id: b.id, text: b.fact }));
const args = new Set(process.argv.slice(2));

for (const it of items) {
  const ids = factsOf(it.world).map((f) => f.id);
  const ok = ids.length === Object.keys(it.labels).length && ids.every((id) => VERDICTS.includes(it.labels[id]));
  if (!ok) throw new Error(`${it.id}: needs one label for each fact of "${it.world}"`);
}

/** Changes when anything Prism was shown changes, so old answers cannot be reused by mistake. Labels are not part of it. */
const inputs = createHash("sha256")
  .update(JSON.stringify([scoreRetelling.toString(), items.map((i) => [i.id, i.text, factsOf(i.world)])]))
  .digest("hex")
  .slice(0, 16);

async function ask() {
  let tokens = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (...a) => {
    const res = await realFetch(...a);
    if (res.ok) tokens += (await res.clone().json()).usage?.input_tokens ?? 0;
    return res;
  };
  const started = Date.now();
  const scores = {};
  const queue = [...items];
  let nextStart = 0;
  const worker = async () => {
    for (let it; (it = queue.shift()); ) {
      for (let attempt = 1; ; attempt++) {
        // One new request every 0.7 seconds at most: about 85 a minute.
        const at = Math.max(Date.now(), nextStart);
        nextStart = at + 700;
        await new Promise((r) => setTimeout(r, at - Date.now()));
        try {
          const s = await scoreRetelling(it.text, factsOf(it.world));
          scores[it.id] = Object.fromEntries(Object.entries(s).map(([id, { known, wrong }]) => [id, { known, wrong }]));
          break;
        } catch (e) {
          if (attempt === 4 || [401, 402, 403].includes(e.status)) throw e;
          await new Promise((r) => setTimeout(r, 4000 * attempt));
        }
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  const seconds = Math.round((Date.now() - started) / 1000);
  const ordered = Object.fromEntries(items.map((i) => [i.id, scores[i.id]]));
  writeFileSync(RAW, JSON.stringify({ date: new Date().toISOString(), inputs, seconds, inputTokens: tokens, scores: ordered }, null, 1) + "\n");
  console.log(`${items.length} requests in ${seconds}s, ${tokens || "unknown"} input tokens. Saved bench/raw.json.`);
}

if (!args.has("--cached")) await ask();
const raw = JSON.parse(readFileSync(RAW, "utf8"));
if (raw.inputs !== inputs) throw new Error("The retellings, facts or questions changed since bench/raw.json was made. Run without --cached.");

const rows = items.flatMap((it) =>
  Object.entries(it.labels).map(([fact, label]) => ({ ...it, fact, label, ...raw.scores[it.id][fact] })),
);
const half = (split) => rows.filter((r) => r.split === split);
const judge = (known, wrong, knownAt, wrongAt) => (wrong >= wrongAt ? "wrong" : known >= knownAt ? "remembered" : "missing");

/** Fixed before the first run. Praising a wrong fact is worst; calling a reader wrong unfairly is next. */
function cost(label, got) {
  if (label === got) return 0;
  if (label === "wrong" && got === "remembered") return 5;
  return got === "wrong" ? 3 : 1;
}

function sweep(data) {
  const grid = Array.from({ length: 19 }, (_, i) => Math.round((i + 1) * 5) / 100);
  const out = grid.flatMap((k) =>
    grid.map((w) => ({
      k,
      w,
      cost: data.reduce((s, r) => s + cost(r.label, judge(r.known, r.wrong, k, w)), 0),
      right: data.filter((r) => r.label === judge(r.known, r.wrong, k, w)).length,
    })),
  );
  return out.sort((a, b) => a.cost - b.cost || b.right - a.right);
}

const pct = (part) => {
  const right = part.filter((r) => r.label === r.got).length;
  return `${right}/${part.length} (${part.length ? Math.round((100 * right) / part.length) : 0}%)`;
};

function report(split) {
  const data = half(split).map((r) => ({ ...r, got: verdict(r.known, r.wrong) }));
  console.log(`\n${split.toUpperCase()} HALF at known >= ${KNOWN_AT}, wrong >= ${WRONG_AT}`);
  console.log(`Facts judged right: ${pct(data)}   cost ${data.reduce((s, r) => s + cost(r.label, r.got), 0)}`);
  console.log("Label \\ verdict".padEnd(18) + VERDICTS.map((v) => v.padStart(12)).join(""));
  for (const l of VERDICTS) {
    console.log(l.padEnd(18) + VERDICTS.map((g) => String(data.filter((r) => r.label === l && r.got === g).length).padStart(12)).join(""));
  }
  for (const by of ["lang", "world", "type"]) {
    console.log(`By ${by}: ` + [...new Set(data.map((r) => r[by]))].map((v) => `${v} ${pct(data.filter((r) => r[by] === v))}`).join(", "));
  }
  console.log("Failures:");
  for (const r of data.filter((r) => r.label !== r.got)) {
    console.log(`  ${r.id} ${r.fact}: said ${r.got}, label ${r.label} (known ${r.known.toFixed(2)}, wrong ${r.wrong.toFixed(2)})\n    ${r.text}`);
  }
}

// Several pairs can tie. The rule: take the highest "known" among them, the strictest about calling a fact remembered.
const all = sweep(half("tune"));
const now = all.find((p) => p.k === KNOWN_AT && p.w === WRONG_AT);
console.log(`\nTHRESHOLDS ON THE TUNE HALF (${half("tune").length} facts; cost 5 = wrong shown as remembered, 3 = unfairly called wrong, 1 = other)`);
if (now) console.log(`In recall.ts now: known ${now.k}, wrong ${now.w}: cost ${now.cost}, right ${now.right}`);
const best = all.filter((p) => p.cost === all[0].cost);
console.log(`Lowest cost ${best[0].cost}, reached by ${best.length} pairs:`);
for (const p of best) console.log(`  known ${p.k}, wrong ${p.w}: right ${p.right}`);

report("tune");
if (!args.has("--tune")) report("test");
