import { store } from "./store";
import type { World } from "./types";

/** Which chapters somebody has read or heard to their end, and when they last did. */
export type Progress = Record<string, { done: string[]; at: number }>;

const KEY = "progress.v1";
const everyone = (): Record<string, Progress> => {
  try {
    return JSON.parse(store.get(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};
export const readProgress = (reader: string): Progress => everyone()[reader] ?? {};
export const saveProgress = (reader: string, p: Progress) => store.set(KEY, JSON.stringify({ ...everyone(), [reader]: p }));

export const finished = (p: Progress, world: string, chapter: string, at: number): Progress => ({
  ...p,
  [world]: { done: [...new Set([...(p[world]?.done ?? []), chapter])], at },
});
export const without = (p: Progress, world: string): Progress => Object.fromEntries(Object.entries(p).filter(([id]) => id !== world));

export const isDone = (p: Progress, world: string, chapter: string) => !!p[world]?.done.includes(chapter);
/** From 0 to 1. */
export const shareRead = (p: Progress, w: World) => w.beats.filter((b) => isDone(p, w.id, b.id)).length / w.beats.length;
/** Where to go on: after the last chapter that was read, or at the beginning. */
export const nextChapter = (p: Progress, w: World) => (w.beats.findLastIndex((b) => isDone(p, w.id, b.id)) + 1) % w.beats.length;
