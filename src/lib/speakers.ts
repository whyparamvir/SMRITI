import type { Voice } from "./types";

/** Bulbul speakers. One voice per character, across all eleven languages. */
export const SPEAKERS: Record<Voice, { speaker: string; pace: number; pitch: number }> = {
  narrator: { speaker: "ishita", pace: 0.92, pitch: 0 },
  monkey: { speaker: "aayan", pace: 0.9, pitch: 0.12 },
  crocodile: { speaker: "ratan", pace: 0.8, pitch: -0.12 },
  leaf: { speaker: "shreya", pace: 0.96, pitch: 0.06 },
  rahmat: { speaker: "kabir", pace: 0.84, pitch: 0 },
  drop: { speaker: "kavya", pace: 0.92, pitch: 0.12 },
  dorothy: { speaker: "shreya", pace: 0.94, pitch: 0 },
  cat: { speaker: "aayan", pace: 0.8, pitch: 0 },
  peter: { speaker: "aayan", pace: 1, pitch: 0 },
  mowgli: { speaker: "kavya", pace: 0.94, pitch: 0 },
  jonathan: { speaker: "kabir", pace: 0.92, pitch: 0 },
};
