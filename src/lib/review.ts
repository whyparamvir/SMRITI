import type { Say } from "./say";

/** Spaced review: a world remembered again moves to the next, longer gap. */
export const GAPS_DAYS = [1, 3, 7, 16] as const;
export const DAY = 86_400_000;

export type Memory = { step: number; last: number; due: number };
export type Memories = Record<string, Memory>;

/** Restoring a world early does not push it further out: only a due review counts. */
export function remember(prev: Memory | undefined, now: number): Memory {
  if (!prev) return { step: 0, last: now, due: now + GAPS_DAYS[0] * DAY };
  if (now < prev.due) return { ...prev, last: now };
  const step = Math.min(prev.step + 1, GAPS_DAYS.length - 1);
  return { step, last: now, due: now + GAPS_DAYS[step] * DAY };
}

/** 1 = just remembered, 0 = due for review, undefined = never remembered. */
export function vitality(m: Memory | undefined, now: number): number | undefined {
  if (!m) return undefined;
  const gap = GAPS_DAYS[m.step] * DAY;
  return Math.max(0, Math.min(1, (m.due - now) / gap));
}

/** How a world is doing, today or some days ahead. */
export function dueText(t: Say, m: Memory, now: number, ahead = 0): string {
  const days = Math.ceil((m.due - now) / DAY);
  if (!ahead) return days <= 0 ? t("Fading now. It needs you") : days === 1 ? t("Alive. Come back tomorrow") : t("Alive. Come back in {n} days", { n: days });
  if (ahead === 1) return t(days <= 1 ? "Fading tomorrow" : "Still alive tomorrow");
  return t(days <= ahead ? "Fading in {n} days" : "Still alive in {n} days", { n: ahead });
}
