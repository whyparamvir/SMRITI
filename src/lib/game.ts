import type { Mark } from "./journal";
import type { Beat, Score, World } from "./types";

/** unread: still to come, or never read, and so not asked about. whole: standing. lost: a hole. wrong: broken by a wrong memory. */
export type Part = "unread" | "whole" | "lost" | "wrong";
/** heard: listened to the end, nothing asked. */
type Phase = "closed" | "read" | "heard" | "forget" | "recall" | "ask" | "told" | "alive";

export type Game = {
  phase: Phase;
  world: World | null;
  /** Index of the passage being read. */
  step: number;
  parts: Record<string, Part>;
  /** The part a character is asking about, or that the world just retold. */
  asking: string | null;
  tries: number;
  /** Parts the world had to tell the reader. Never counted as remembered. */
  helped: string[];
  /** Parts that were remembered wrongly at least once. */
  mistaken: string[];
};

export type Event =
  | { type: "OPEN"; world: World; from?: number }
  /** Memory mode, for the parts that the reader knows. */
  | { type: "RECALL"; world: World; known: string[] }
  | { type: "NEXT" }
  | { type: "FORGET"; known: string[] }
  | { type: "END" }
  | { type: "GONE" }
  | { type: "SCORES"; scores: Record<string, Score>; final: boolean }
  | { type: "ANSWER"; score: Score }
  | { type: "SHOW" }
  | { type: "CONTINUE" }
  | { type: "LEAVE" };

const TRIES = 2;
export const START: Game = { phase: "closed", world: null, step: 0, parts: {}, asking: null, tries: 0, helped: [], mistaken: [] };

/** Broken parts are asked about first, because a wrong memory matters more than a missing one. */
const nextGap = (g: Game): string | null => {
  const ids = g.world?.beats.map((b) => b.id) ?? [];
  return ids.find((id) => g.parts[id] === "wrong") ?? ids.find((id) => g.parts[id] === "lost") ?? null;
};
const settle = (g: Game): Game => {
  const asking = nextGap(g);
  return { ...g, asking, tries: 0, phase: asking ? "ask" : "alive" };
};
const mistakes = (g: Game): Game => ({ ...g, mistaken: [...new Set([...g.mistaken, ...Object.keys(g.parts).filter((id) => g.parts[id] === "wrong")])] });
const each = (world: World, part: (id: string, i: number) => Part) => Object.fromEntries(world.beats.map((b, i) => [b.id, part(b.id, i)]));
const lose = (world: World, known: string[]) => each(world, (id) => (known.includes(id) ? "lost" : "unread"));

export function reduce(g: Game, e: Event): Game {
  switch (e.type) {
    case "OPEN":
      return { ...START, phase: "read", world: e.world, step: e.from ?? 0, parts: each(e.world, (_, i) => (i <= (e.from ?? 0) ? "whole" : "unread")) };
    case "RECALL":
      return { ...START, phase: "recall", world: e.world, parts: lose(e.world, e.known) };
    case "FORGET":
      return g.phase === "heard" && g.world ? { ...g, phase: "forget", parts: lose(g.world, e.known) } : g;
    case "NEXT": {
      const step = g.step + 1;
      if (g.phase !== "read" || !g.world || step >= g.world.beats.length) return g;
      return { ...g, step, parts: { ...g.parts, [g.world.beats[step].id]: "whole" } };
    }
    case "END":
      return g.phase === "read" && g.world && g.step === g.world.beats.length - 1 ? { ...g, phase: "heard" } : g;
    case "GONE":
      return g.phase === "forget" ? { ...g, phase: "recall" } : g;
    case "SCORES": {
      if (g.phase !== "recall") return g;
      const parts = { ...g.parts };
      for (const [id, s] of Object.entries(e.scores)) {
        if (parts[id] !== "lost" && parts[id] !== "wrong") continue;
        if (s.verdict === "remembered") parts[id] = "whole";
        // Someone may still be mid-sentence, so only a finished telling can break a part.
        else if (e.final && s.verdict === "wrong") parts[id] = "wrong";
      }
      const next = mistakes({ ...g, parts });
      return e.final || Object.values(parts).every((p) => p === "whole" || p === "unread") ? settle(next) : next;
    }
    case "ANSWER": {
      if (g.phase !== "ask" || !g.asking) return g;
      if (e.score.verdict === "remembered") return settle({ ...g, parts: { ...g.parts, [g.asking]: "whole" } });
      const tries = g.tries + 1;
      const parts = e.score.verdict === "wrong" ? { ...g.parts, [g.asking]: "wrong" as const } : g.parts;
      const next = mistakes({ ...g, tries, parts });
      return tries >= TRIES ? reduce(next, { type: "SHOW" }) : next;
    }
    case "SHOW":
      if (g.phase !== "ask" || !g.asking) return g;
      return { ...g, phase: "told", helped: [...g.helped, g.asking], parts: { ...g.parts, [g.asking]: "whole" } };
    case "CONTINUE":
      return g.phase === "told" ? settle(g) : g;
    case "LEAVE":
      return START;
  }
}

/** The parts of the story that this game is about. */
export const asked = (g: Game): Beat[] => (g.world?.beats ?? []).filter((b) => g.parts[b.id] !== "unread");
export const ownWords = (g: Game) => asked(g).length - g.helped.length;
/** How each part came back, in the order of the story. */
export const marksOf = (g: Game): Mark[] => asked(g).map((b) => (g.helped.includes(b.id) ? "told" : g.mistaken.includes(b.id) ? "mended" : "own"));
