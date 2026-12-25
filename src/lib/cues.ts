import { plain, wordsOf } from "./follow";

const sentences = (text: string) => (text.match(/[^.?!।॥]+[.?!।॥]*["”’»]*\s*/gu) ?? [text]).map(wordsOf).filter((w) => w.length);

/** Where a word, or a few in a row, stands in a passage. -1 if it is not there. */
export function find(cue: string, passage: string): number {
  const words = wordsOf(passage).map(plain);
  const wanted = wordsOf(cue).map(plain);
  return words.findIndex((_, i) => wanted.every((w, k) => words[i + k] === w));
}

/** Where the word for each English cue stands in a translation, by world, passage and cue. */
export type Places = Record<string, Record<string, Record<string, number>>>;

/** A name is hardly ever the shortest word around. */
function likeliest(words: string[], at: number): number {
  const near = [at, at + 1, at - 1, at + 2].filter((i) => words[i]);
  return near.reduce((best, i) => (plain(words[i]).length > plain(words[best]).length + 1 ? i : best), Math.min(at, words.length - 1));
}

/**
 * At which word of a page something appears. A `cue` is the word that names it in the English text, or a share
 * of the page. In a translation it is where `known` says, or about the same place in the same sentence, or of the page.
 */
export function cueAt(cue: string | number, english: string, shown = english, known?: Record<string, number>): number {
  const words = wordsOf(shown);
  const total = words.length;
  if (typeof cue === "number") return Math.min(total - 1, Math.floor(cue * total));
  // Of a few words in a row, the longest is the one that is seen to arrive.
  const long = wordsOf(cue).map((w) => plain(w).length);
  const at = Math.max(0, find(cue, english)) + long.indexOf(Math.max(...long));
  if (shown === english) return at;
  if (known?.[cue] !== undefined) return known[cue];
  const [here, there] = [sentences(english), sentences(shown)];
  if (here.length !== there.length) return likeliest(words, Math.floor((at / wordsOf(english).length) * total));
  let [i, before, after] = [0, 0, 0];
  while (at >= before + here[i].length) {
    before += here[i].length;
    after += there[i].length;
    i++;
  }
  return likeliest(words, after + Math.floor(((at - before) / here[i].length) * there[i].length));
}
