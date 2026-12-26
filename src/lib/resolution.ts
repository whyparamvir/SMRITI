import { store } from "./store";

/** What somebody has promised themselves: so many minutes of reading a day. And how many words they have read, day by day. */
export type Resolution = { minutes: number; days: Record<string, number> };

/** Words read aloud in a minute, without hurry. */
export const PACE = 130;
/** Nobody reads faster than this in silence, so a page that is turned sooner was not read. */
const FASTEST = 450;
export const GOALS = [2, 5, 10, 20, 30] as const;
const NEW: Resolution = { minutes: 5, days: {} };
/** Longer ago than this, nobody asks. */
const KEPT_DAYS = 400;

const KEY = "resolution.v1";
const everyone = (): Record<string, Resolution> => {
  try {
    return JSON.parse(store.get(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};
export const readResolution = (reader: string): Resolution => ({ ...NEW, ...everyone()[reader] });
export const saveResolution = (reader: string, r: Resolution) => store.set(KEY, JSON.stringify({ ...everyone(), [reader]: r }));

const at = (now: number, days = 0) => {
  const d = new Date(now);
  // Noon, so that a clock that is put forward or back never skips a day.
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 12);
};
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function haveRead(r: Resolution, words: number, now: number): Resolution {
  const today = key(at(now));
  const days = Object.entries({ ...r.days, [today]: (r.days[today] ?? 0) + words }).sort(([a], [b]) => a.localeCompare(b));
  return { ...r, days: Object.fromEntries(days.slice(-KEPT_DAYS)) };
}
export const wasRead = (words: number, ms: number) => ms >= (words / FASTEST) * 60_000;

/** From 0, a new moon, to 1, a full one. */
const share = (r: Resolution, day: string) => Math.min(1, (r.days[day] ?? 0) / (r.minutes * PACE));
export const minutesToday = (r: Resolution, now: number) => Math.floor((r.days[key(at(now))] ?? 0) / PACE);

/** This week, from Monday to Sunday. */
export function weekOf(r: Resolution, now: number): { date: Date; share: number; today: boolean }[] {
  const monday = -((new Date(now).getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => {
    const date = at(now, monday + i);
    return { date, share: share(r, key(date)), today: monday + i === 0 };
  });
}

/** Full moons in a row, up to today. A day that is not over yet does not break them. */
export function inARow(r: Resolution, now: number): number {
  const full = (days: number) => share(r, key(at(now, days))) === 1;
  let n = full(0) ? 1 : 0;
  for (let back = -1; full(back); back--) n++;
  return n;
}

/** In December, a resolution is for the year that is coming. */
export const yearOf = (now: number) => new Date(now).getFullYear() + (new Date(now).getMonth() === 11 ? 1 : 0);
