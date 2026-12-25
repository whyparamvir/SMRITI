// Paints the covers of the built-in worlds, with the app's own stage, in a hidden Chrome.
//   npm run dev -- -p 3170, and then: node scripts/covers.mjs http://localhost:3170
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const page = process.argv[2] ?? "http://localhost:3000";
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const args = ["--headless=new", "--mute-audio", "--remote-debugging-port=0", `--user-data-dir=${mkdtempSync(join(tmpdir(), "covers-"))}`, "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--no-first-run", "--window-size=1536,864", "about:blank"];
const browser = spawn(chrome, args, { stdio: ["ignore", "ignore", "pipe"] });
const port = await new Promise((found) => browser.stderr.on("data", (d) => /ws:\/\/[^:]+:(\d+)/.exec(d)?.[1] && found(/ws:\/\/[^:]+:(\d+)/.exec(d)[1])));
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((open) => (socket.onopen = open));
const waiting = new Map();
let count = 0;
socket.onmessage = ({ data }) => {
  const { id, result } = JSON.parse(data);
  waiting.get(id)?.(result);
  waiting.delete(id);
};
const send = (method, params) =>
  new Promise((done) => {
    waiting.set(++count, done);
    socket.send(JSON.stringify({ id: count, method, params }));
  });
const run = async (code) => {
  const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description);
  return result.value;
};

try {
  await send("Page.navigate", { url: page });
  while (!(await run("return !!window.smriti?.snapshot().ready").catch(() => false))) await new Promise((r) => setTimeout(r, 300));
  const looks = {};
  mkdirSync(join(root, "public/covers"), { recursive: true });
  for (const name of await run("return smriti.snapshot().worlds.map((w) => w.id)")) {
    const cover = await run(`
      const { picture, looks } = await smriti.stage.cover(smriti.snapshot().worlds.find((w) => w.id === "${name}"));
      const bytes = new Uint8Array(await picture.arrayBuffer());
      return { looks, data: btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")) };`);
    looks[name] = cover.looks;
    const file = Buffer.from(cover.data, "base64");
    writeFileSync(join(root, `public/covers/${name}.webp`), file);
    console.log(name, `${Math.round(file.length / 1024)} KB`);
  }
  writeFileSync(join(root, "src/lib/covers.json"), `{\n${Object.entries(looks).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
} finally {
  await Promise.race([send("Browser.close"), new Promise((r) => setTimeout(r, 1000))]);
  process.exit();
}
