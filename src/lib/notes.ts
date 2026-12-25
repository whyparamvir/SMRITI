import { store } from "./store";

/** What somebody said about a passage, written beside it for whoever reads the book next. */
export type Note = { id: string; beat: string; by: string; text: string };
/** By book. */
export type Notes = Record<string, Note[]>;
export const NOTE_MAX = 420;
/** So many fit into a link. The newest stay. */
export const NOTES_MAX = 24;

export function readNotes(): Notes {
  try {
    const kept: unknown = JSON.parse(store.get("notes.v1") ?? "{}");
    return kept && typeof kept === "object" && !Array.isArray(kept) ? (kept as Notes) : {};
  } catch {
    return {};
  }
}

/** Adds notes to a book. One that came back with it is not written twice. */
export function withNotes(notes: Notes, book: string, more: Note[]): Notes {
  const ids = new Set(more.map((n) => n.id));
  return { ...notes, [book]: [...(notes[book] ?? []).filter((n) => !ids.has(n.id)), ...more].slice(-NOTES_MAX) };
}
export const withoutNote = (notes: Notes, book: string, id: string): Notes => ({ ...notes, [book]: (notes[book] ?? []).filter((n) => n.id !== id) });

export const beside = (notes: Notes, book: string, beat: string) => (notes[book] ?? []).filter((n) => n.beat === beat);
