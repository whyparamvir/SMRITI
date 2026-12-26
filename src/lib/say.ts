import type { Lang } from "./types";

/** Everything SMRITI itself says, in the language of the reader. The English sentence is the key to all others. */
type Words = Record<string, string>;
const BOOKS: Partial<Record<Lang, () => Promise<{ default: Words }>>> = {
  "hi-IN": () => import("./say/hi.json"),
  "ta-IN": () => import("./say/ta.json"),
  "bn-IN": () => import("./say/bn.json"),
  "te-IN": () => import("./say/te.json"),
  "mr-IN": () => import("./say/mr.json"),
  "gu-IN": () => import("./say/gu.json"),
  "kn-IN": () => import("./say/kn.json"),
  "ml-IN": () => import("./say/ml.json"),
  "pa-IN": () => import("./say/pa.json"),
  "od-IN": () => import("./say/od.json"),
};
const known = new Map<Lang, Words>();
/** Fetches a language before it is spoken. */
export async function learn(lang: Lang) {
  const book = BOOKS[lang];
  if (book && !known.has(lang)) known.set(lang, (await book()).default);
}

export type Say = (english: string, values?: Record<string, string | number>) => string;
export const sayIn =
  (lang: Lang): Say =>
  (english, values = {}) =>
    (known.get(lang)?.[english] ?? english).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));

/** Lines under a title that carry a name. They are kept in English with the book. */
const NAMED = ["Goes on from “{name}”", "Told by {name}", "From {name}"];
export function lineIn(line: string, t: Say): string {
  if (t(line) !== line) return t(line);
  for (const form of NAMED) {
    const [before, after] = form.split("{name}");
    if (line.startsWith(before) && line.endsWith(after)) return t(form, { name: line.slice(before.length, line.length - after.length) });
  }
  return line;
}
