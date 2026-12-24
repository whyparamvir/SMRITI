import type { Lang } from "./types";

const BLOCKS: [RegExp, Lang][] = [
  [/[\u0900-\u097f]/g, "hi-IN"],
  [/[\u0980-\u09ff]/g, "bn-IN"],
  [/[\u0a00-\u0a7f]/g, "pa-IN"],
  [/[\u0a80-\u0aff]/g, "gu-IN"],
  [/[\u0b00-\u0b7f]/g, "od-IN"],
  [/[\u0b80-\u0bff]/g, "ta-IN"],
  [/[\u0c00-\u0c7f]/g, "te-IN"],
  [/[\u0c80-\u0cff]/g, "kn-IN"],
  [/[\u0d00-\u0d7f]/g, "ml-IN"],
];
/** The same, as a web page names it. */
export const tagOf = (text: string) => langOf(text).replace("od-", "or-");
/** The voice to read a pasted page with, judged by its script. */
export function langOf(text: string): Lang {
  const best = BLOCKS.map(([re, lang]) => ({ lang, n: text.match(re)?.length ?? 0 })).sort((a, b) => b.n - a.n)[0];
  return best.n > text.length * 0.2 ? best.lang : "en-IN";
}
