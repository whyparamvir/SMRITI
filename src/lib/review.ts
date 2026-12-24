/** Spaced review: a world remembered again moves to the next, longer gap. */
export const GAPS_DAYS = [1, 3, 7, 16] as const;
const DAY = 86_400_000;
const KEY = "smriti.memory.v1";

export type Memory = { step: number; last: number; due: number };
export type Memories = Record<string, Memory>;

/** Restoring a world early does not push it further out: only a due review counts. */
export function remember(prev: Memory | undefined, now: number): Memory {
  if (!prev) return { step: 0, last: now, due: now + GAPS_DAYS[0] * DAY };
  if (now < prev.due) return { ...prev, last: now };
  const step = Math.min(prev.step + 1, GAPS_DAYS.length - 1);
  return { step, last: now, due: now + GAPS_DAYS[step] * DAY };
}

/** 1 = just remembered, 0 = due for review. Never read counts as fully faded. */
export function vitality(m: Memory | undefined, now: number): number {
  if (!m) return 0;
  const gap = GAPS_DAYS[m.step] * DAY;
  return Math.max(0, Math.min(1, (m.due - now) / gap));
}

export function dueText(m: Memory | undefined, now: number): string {
  if (!m) return "Nobody remembers this one yet";
  const days = Math.ceil((m.due - now) / DAY);
  if (days <= 0) return "Fading now. It needs you";
  return days === 1 ? "Alive. Come back tomorrow" : `Alive. Come back in ${days} days`;
}

export function loadMemories(raw: string | null): Memories {
  try {
    const v = JSON.parse(raw ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(
      Object.entries(v as Memories).filter(
        ([, m]) =>
          m && Number.isInteger(m.step) && m.step >= 0 && m.step < GAPS_DAYS.length && Number.isFinite(m.last) && Number.isFinite(m.due),
      ),
    );
  } catch {
    return {};
  }
}

export const readMemories = (): Memories => {
  try {
    return loadMemories(localStorage.getItem(KEY));
  } catch {
    return {};
  }
};
export const writeMemories = (m: Memories) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    // Private mode or full storage: the world still lives for this visit.
  }
};
