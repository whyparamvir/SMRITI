import { decide } from "./sarvam";
import type { Score, Verdict } from "./types";

export type Fact = { id: string; text: string };

/** Tuned on the first half of the benchmark; see bench/RESULTS.md. */
export const KNOWN_AT = 0.4;
export const WRONG_AT = 0.85;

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

/** Which of these facts does a free retelling contain, in whatever language it was told? */
export async function scoreRetelling(retelling: string, facts: Fact[]) {
  const questions: Record<string, string> = {};
  for (const f of facts) {
    questions[`${f.id}_known`] = `Does this retelling correctly state or clearly imply this: "${f.text}"`;
    questions[`${f.id}_wrong`] = `Does this retelling say something that contradicts this: "${f.text}"`;
  }
  return toScores(facts, await decide(retelling, questions));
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
