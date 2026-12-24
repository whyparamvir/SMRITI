import { langOf } from "./language";
import type { Beat, World } from "./types";

/** Finds the place on a page that a reader has got to, from what was heard so far. */
export const plain = (w: string) => w.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]/gu, "");
export const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);

/** Whether two words differ by no more than a slip of the ear: about one letter in four. */
function alike(a: string, b: string): boolean {
  if (a === b) return true;
  const most = Math.floor(Math.max(a.length, b.length) / 4);
  if (!most || Math.abs(a.length - b.length) > most) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] <= most;
}

/** How many words ahead of the last known place to look, for a reader who skips a line. */
const AHEAD = 14;
/** What it costs to pass over a word that was not heard. It keeps a stray "the" from pulling the reader down the page. */
const PASSED = 0.3;

/** How many of `page`'s words have been read, given what was heard since the reader stood at `from`. */
export function reached(page: string[], heard: string, from: number): number {
  const said = wordsOf(heard).map(plain).filter(Boolean);
  const ahead = page.slice(from, from + Math.ceil(said.length * 1.3) + AHEAD).map(plain);
  let row = new Array<number>(ahead.length + 1).fill(0);
  for (const s of said) {
    const next = [0];
    ahead.forEach((p, j) => (next[j + 1] = p && alike(s, p) ? row[j] + 1 : Math.max(row[j + 1], next[j])));
    row = next;
  }
  let [best, at] = [0, 0];
  row.forEach((found, j) => {
    const worth = found - j * PASSED;
    if (worth > best) [best, at] = [worth, j];
  });
  return from + at;
}

/** Grown-up books are read from whole pages. Children's worlds, and drawings, show a line at a time. */
export const isBook = (w: World) => !w.picture && !["river", "leaf", "rain"].includes(w.scene);

/** About what one page holds, in letters. The southern scripts need more room for the same words. */
const PAGE_HOLDS = 880;
const WIDE = ["ta-IN", "ml-IN", "te-IN", "kn-IN"];
export type Page = { beats: Beat[]; from: number };
export function pagesOf(beats: Beat[], text: (b: Beat) => string): Page[] {
  const holds = WIDE.includes(langOf(beats.map(text).join(" "))) ? PAGE_HOLDS * 0.6 : PAGE_HOLDS;
  const pages: Page[] = [];
  let room = 0;
  beats.forEach((b, i) => {
    const length = text(b).length;
    if (length > room) {
      pages.push({ beats: [], from: i });
      room = holds;
    }
    pages[pages.length - 1].beats.push(b);
    room -= length;
  });
  return pages;
}
