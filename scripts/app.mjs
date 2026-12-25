// Lets Node load the app's own TypeScript as it is, with its short paths, so that nothing is copied by hand.
import { register } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

register(
  `data:text/javascript,${encodeURIComponent(`
    import { existsSync } from "node:fs";
    import { readFile } from "node:fs/promises";
    import { createRequire } from "node:module";
    const ts = createRequire(${JSON.stringify(import.meta.url)})("typescript");
    const src = ${JSON.stringify(pathToFileURL(resolve(root, "src")).href)};
    export async function resolve(name, ctx, next) {
      if (name === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
      const own = name.startsWith("@/") ? src + name.slice(1) : name.startsWith(".") && ctx.parentURL ? new URL(name, ctx.parentURL).href : null;
      const url = own && [own + ".ts", own + "/index.ts"].find((u) => existsSync(new URL(u)));
      return url ? { url, shortCircuit: true } : next(own ?? name, ctx);
    }
    export async function load(url, ctx, next) {
      const text = () => readFile(new URL(url), "utf8");
      if (url.startsWith("file:") && url.endsWith(".json") && !url.includes("node_modules")) return { format: "module", source: "export default " + (await text()), shortCircuit: true };
      if (!url.startsWith("file:") || !url.endsWith(".ts")) return next(url, ctx);
      const { outputText } = ts.transpileModule(await text(), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
      return { format: "module", source: outputText, shortCircuit: true };
    }
  `)}`,
);

/** One of the app's files, by its path in src/. */
export const load = (file) => import(pathToFileURL(resolve(root, "src", file)).href);
