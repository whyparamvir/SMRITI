import { DAY, GAPS_DAYS, remember, type Memories } from "./review";
import { store } from "./store";
import type { Lang } from "./types";

/** Someone who reads on this laptop, or whose tellings were sent here. */
export type Reader = { id: string; name: string; group?: string };

/** own: remembered. mended: remembered wrongly, then put right. told: the world had to say it. */
export type Mark = "own" | "mended" | "told";
/** One time a world was brought back. */
export type Telling = {
  id: string;
  reader: string;
  world: string;
  title: string;
  at: number;
  lang: Lang;
  /** One for each passage of the story, in order. */
  marks: Mark[];
  /** What the reader said, in their own words. */
  words: string;
  /** Words of the story that the reader used without being prompted. */
  used: string[];
};
/** The memory book: a family's, or a class's. It stays in this browser. */
export type Journal = { readers: Reader[]; reader: string; tellings: Telling[] };

/** Ids are random, because the books of different laptops meet when tellings are sent. */
export const newReader = (name = "", group?: string): Reader => ({ id: crypto.randomUUID().slice(0, 13), name, group });
export const newJournal = (): Journal => {
  const you = newReader();
  return { readers: [you], reader: you.id, tellings: [] };
};
export const NAME_MAX = 40;
const TELLINGS_MAX = 600;

export const nameOf = (r: Reader) => r.name || "You";
export const ownMarks = (t: Telling) => t.marks.filter((m) => m !== "told").length;
export const tellingsOf = (j: Journal, reader: string) => j.tellings.filter((t) => t.reader === reader);
export const groupsOf = (j: Journal) => [...new Set(j.readers.flatMap((r) => r.group ?? []))];

/** When each world is due, worked out from the tellings alone, so the two can never disagree. */
export function memoriesOf(j: Journal, reader: string): Memories {
  const out: Memories = {};
  for (const t of tellingsOf(j, reader))
    // If the world had to say most of it, it comes back tomorrow, whatever the schedule said.
    out[t.world] = remember(ownMarks(t) * 2 >= t.marks.length ? out[t.world] : undefined, t.at);
  return out;
}

/** Days in a row with a telling, up to today or yesterday. */
export function streak(tellings: Telling[], now: number): number {
  const day = (at: number) => Math.floor((at - new Date(at).getTimezoneOffset() * 60_000) / DAY);
  const days = new Set(tellings.map((t) => day(t.at)));
  let d = day(now);
  if (!days.has(d)) d--;
  let n = 0;
  while (days.has(d--)) n++;
  return n;
}

const COMMON = new Set("about after again along another because before being could every first found going great having house leave little never other people place right shall small still their there these thing things think those three through under until where which while white whole whose without world would years".split(" "));
const wordsIn = (text: string) => text.toLowerCase().normalize("NFC").match(/[\p{L}\p{M}]+/gu) ?? [];
const telling = (w: string) => (/^[a-z]+$/.test(w) ? w.length > 4 && !COMMON.has(w) : [...w].length > 3);
/** The story's own words, as far as the reader used them too. */
export function wordsUsed(said: string, passages: string[]): string[] {
  const mine = new Set(wordsIn(said));
  return [...new Set(passages.flatMap(wordsIn))].filter((w) => telling(w) && mine.has(w));
}

/** Adds tellings, each only once, in the order they happened. */
export function record(j: Journal, reader: Reader, tellings: Telling[]): Journal {
  const known = j.readers.some((r) => r.id === reader.id);
  const seen = new Set(j.tellings.map((t) => t.id));
  const fresh = tellings.filter((t) => t.reader === reader.id && !seen.has(t.id));
  return {
    ...j,
    readers: known ? j.readers.map((r) => (r.id === reader.id ? reader : r)) : [...j.readers, reader],
    tellings: [...j.tellings, ...fresh].sort((a, b) => a.at - b.at).slice(-TELLINGS_MAX),
  };
}
export function forgetReader(j: Journal, id: string): Journal {
  const readers = j.readers.filter((r) => r.id !== id);
  if (!readers.length) return newJournal();
  return { readers, reader: j.reader === id ? readers[0].id : j.reader, tellings: j.tellings.filter((t) => t.reader !== id) };
}

const isTelling = (t: Telling) =>
  !!t && [t.id, t.reader, t.world, t.title, t.words].every((s) => typeof s === "string") && Number.isFinite(t.at) && Array.isArray(t.marks) && t.marks.length > 0 && Array.isArray(t.used);
export function loadJournal(raw: string | null): Journal {
  try {
    const v = JSON.parse(raw ?? "null") as Journal | null;
    if (!Array.isArray(v?.readers) || !Array.isArray(v.tellings)) return newJournal();
    const readers = v.readers.filter((r) => typeof r?.id === "string" && typeof r.name === "string");
    if (!readers.length) return newJournal();
    return { readers, reader: readers.some((r) => r.id === v.reader) ? v.reader : readers[0].id, tellings: v.tellings.filter(isTelling) };
  } catch {
    return newJournal();
  }
}
export const readJournal = () => loadJournal(store.get("journal.v1"));
export const writeJournal = (j: Journal) => store.set("journal.v1", JSON.stringify(j));

/** How long the furthest gap is, for looking ahead. */
export const FURTHEST_DAYS = GAPS_DAYS[GAPS_DAYS.length - 1];
