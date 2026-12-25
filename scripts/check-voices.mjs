// Listens to every recording with Saaras and compares it with the words it should say.
// Then asks Prism to score the demo lines again and compares with what src/lib/demo.ts has saved.
//   node --env-file=.env scripts/check-voices.mjs             everything
//   node --env-file=.env scripts/check-voices.mjs demo-1 ...  only these recordings
//   node --env-file=.env scripts/check-voices.mjs --scores    only the demo scores
import { existsSync, readFileSync } from "node:fs";
import { load } from "./app.mjs";
import { CLIPS, pool } from "./voices.mjs";

const SAME = 0.9; // share of letters that must match
const DRIFT = 0.4; // how far a clip's speed may be from the usual

const { transcribe } = await load("lib/sarvam.ts");
const { scoreAnswer, scoreRetelling } = await load("lib/recall.ts");
const { WORLDS } = await load("lib/worlds.ts");
const { DEMO } = await load("lib/demo.ts");

const letters = (s) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

/** 1 when two texts have the same letters, 0 when they share none. */
function likeness(a, b) {
  const [x, y] = [[...letters(a)], [...letters(b)]];
  let row = y.map((_, j) => j + 1);
  x.forEach((c, i) => {
    let diagonal = i;
    let left = i + 1;
    row = row.map((up, j) => {
      left = Math.min(up + 1, left + 1, diagonal + (c === y[j] ? 0 : 1));
      diagonal = up;
      return left;
    });
  });
  return 1 - (row.at(-1) ?? x.length) / Math.max(x.length, y.length, 1);
}

/** Adds up the frames of an MP3. */
function measure(buf) {
  const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  const V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
  const V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  let at = buf.toString("latin1", 0, 3) === "ID3" ? 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]) : 0;
  let seconds = 0;
  let rate = 0;
  while (at + 4 <= buf.length) {
    const version = (buf[at + 1] >> 3) & 3;
    const hz = RATES[version]?.[(buf[at + 2] >> 2) & 3];
    const kbps = (version === 3 ? V1 : V2)[buf[at + 2] >> 4];
    if (buf[at] !== 0xff || (buf[at + 1] & 0xe6) !== 0xe2 || !hz || !kbps) {
      at++;
      continue;
    }
    const samples = version === 3 ? 1152 : 576;
    seconds += samples / hz;
    rate = hz;
    at += Math.floor(((samples / 8) * kbps * 1000) / hz) + ((buf[at + 2] >> 1) & 1);
  }
  return { seconds, rate };
}

const median = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const problems = [];

async function checkSound(names) {
  const clips = CLIPS.filter((c) => !names.length || names.includes(c.name));
  const missing = clips.filter((c) => !existsSync(c.path));
  problems.push(...names.filter((n) => !clips.some((c) => c.name === n)).map((n) => `${n}: no such recording`));
  problems.push(...missing.map((c) => `${c.name}: no file`));
  // Voices differ in natural speed, so each clip is judged against the others in its voice.
  const sized = CLIPS.filter((c) => existsSync(c.path)).map((c) => {
    const data = readFileSync(c.path);
    const { seconds, rate } = measure(data);
    return { ...c, data, seconds, rate, speed: letters(c.text).length / seconds };
  });
  const here = sized.filter((c) => clips.some((x) => x.name === c.name));
  problems.push(
    ...(await pool(here, async (c) => {
      const { text, lang } = await transcribe(new Blob([c.data], { type: "audio/mpeg" }));
      Object.assign(c, { heard: text, heardLang: lang, like: likeness(c.text, text) });
    })),
  );
  for (const c of here) {
    const peers = sized.filter((x) => (c.lang === "en-IN" ? x.voice === c.voice : x.lang !== "en-IN"));
    const drift = c.speed / median(peers.map((x) => x.speed)) - 1;
    console.log(`${c.name.padEnd(20)} ${c.seconds.toFixed(1).padStart(5)}s  ${c.speed.toFixed(1).padStart(5)}/s  match ${(c.like ?? 0).toFixed(2)}  ${c.heardLang}`);
    if (c.like < 1) console.log(`    said:  ${c.text}\n    heard: ${c.heard}`);
    if (c.like < SAME) problems.push(`${c.name}: only ${(c.like * 100).toFixed(0)}% of the letters match`);
    if (c.heardLang && c.heardLang !== c.lang) problems.push(`${c.name}: heard as ${c.heardLang}, not ${c.lang}`);
    if (Math.abs(drift) > DRIFT) problems.push(`${c.name}: ${c.seconds.toFixed(1)}s is ${drift > 0 ? "fast" : "slow"} for its length (${(drift * 100).toFixed(0)}%)`);
    if (c.rate !== 24000) problems.push(`${c.name}: ${c.rate} Hz, not 24000`);
  }
  const seconds = here.reduce((n, c) => n + c.seconds, 0);
  const bytes = here.reduce((n, c) => n + c.data.length, 0);
  console.log(`\n${here.length} recordings, ${(bytes / 1024).toFixed(0)} KB, ${(seconds / 60).toFixed(1)} minutes, about ₹${(seconds / 120).toFixed(2)} to check\n`);
}

async function checkScores() {
  const world = WORLDS[0];
  const facts = world.beats.map((b) => ({ id: b.id, text: b.fact }));
  const last = world.beats.at(-1);
  for (const [i, line] of DEMO.entries()) {
    const scores = await scoreRetelling(line.text, facts);
    // The last line answers the crocodile's question, so that part is scored as an answer.
    const reply = i === DEMO.length - 1 ? await scoreAnswer(last.question, line.text, facts.at(-1)) : null;
    if (reply) console.log(`demo-3 as a retelling, ${last.id}: ${JSON.stringify(scores[last.id])}`);
    console.log(`demo-${i + 1}`);
    for (const { id } of facts) {
      const s = id === last.id && reply ? reply : scores[id];
      const saved = line.saved[id];
      const pair = (k) => `${k} ${s[k].toFixed(2)} (saved ${saved[k].toFixed(2)})`;
      console.log(`  ${id.padEnd(9)} ${pair("known")}  ${pair("wrong")}  ${s.verdict}`);
      // Prism's numbers move a little from run to run. What must not move is the verdict.
      if (s.verdict !== saved.verdict) problems.push(`demo-${i + 1} ${id}: now ${s.verdict}, saved as ${saved.verdict}`);
    }
  }
}

const args = process.argv.slice(2);
const names = args.filter((a) => !a.startsWith("--"));
if (!args.includes("--scores")) await checkSound(names);
if (!names.length) await checkScores();

console.log(problems.length ? `\nTo look at:\n${problems.join("\n")}` : "\nAll good.");
process.exitCode = problems.length ? 1 : 0;
