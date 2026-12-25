import { decide } from "./sarvam";
import type { Score, Verdict } from "./types";

export type Fact = { id: string; text: string };

/** Tuned on the first half of the benchmark; see bench/RESULTS.md. */
export const KNOWN_AT = 0.3;
export const WRONG_AT = 0.9;
/** Below this, a part was not told wrongly. The telling only stopped before it. */
const SLIP_AT = 0.2;

/** A contradiction always wins: a wrong fact is never shown as remembered. */
export function verdict(known: number, wrong: number): Verdict {
  if (wrong >= WRONG_AT) return "wrong";
  return known >= KNOWN_AT ? "remembered" : "missing";
}

const toScores = (facts: Fact[], p: Record<string, number>): Record<string, Score> =>
  Object.fromEntries(
    facts.map(({ id }) => {
      const known = p[`${id}_known`];
      const wrong = p[`${id}_wrong`];
      return [id, { known, wrong, verdict: verdict(known, wrong) }];
    }),
  );

/**
 * Which of these facts does a free retelling contain, in whatever language it was told?
 *
 * "They became friends" contradicts "the friendship ended", but a child who has only told the
 * beginning has made no mistake. So a contradiction after the last part that was told rightly
 * is asked about once more.
 */
export async function scoreRetelling(retelling: string, facts: Fact[]) {
  const questions: Record<string, string> = {};
  for (const f of facts) {
    questions[`${f.id}_known`] = `Does this retelling correctly state or clearly imply this: "${f.text}"`;
    questions[`${f.id}_wrong`] = `Does this retelling say something that contradicts this: "${f.text}"`;
  }
  const p = await decide(retelling, questions);
  const told = facts.findLastIndex(({ id }) => verdict(p[`${id}_known`], p[`${id}_wrong`]) === "remembered");
  const doubted = facts.slice(told + 1).filter(({ id }) => p[`${id}_wrong`] >= WRONG_AT);
  if (doubted.length) {
    const slips = doubted.map(({ id, text }) => [id, `Does this retelling make a mistake about this: "${text}" Leaving it out, or telling only what came before it, is not a mistake.`]);
    const slipped = await decide(retelling, Object.fromEntries(slips));
    for (const { id } of doubted) if (slipped[id] < SLIP_AT) p[`${id}_wrong`] = 0;
  }
  return toScores(facts, p);
}

/** A short reply only makes sense next to the question it answers. */
export async function scoreAnswer(question: string, answer: string, fact: Fact): Promise<Score> {
  const p = await decide(
    { question, answer },
    {
      [`${fact.id}_known`]: `Does the answer show that the person knows this: "${fact.text}"`,
      [`${fact.id}_wrong`]: `Does the answer contradict this: "${fact.text}"`,
    },
  );
  return toScores([fact], p)[fact.id];
}
