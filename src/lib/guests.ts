import { plain, wordsOf } from "./follow";
import type { World } from "./types";

/** Somebody in a book who can be talked to, and which of the two voices suits them. */
export type Guest = { name: string; voice: "deep" | "bright" };
/** The words or shares of the page at which their figure, and what belongs to it, comes into the picture. The camera goes to the last. */
type Seen = Guest & { cues: (string | number)[] };
const deep = (name: string, ...cues: Seen["cues"]): Seen => ({ name, voice: "deep", cues });
const bright = (name: string, ...cues: Seen["cues"]): Seen => ({ name, voice: "bright", cues });

const [monkey, crocodile, leaf, drop] = [bright("the monkey"), deep("the crocodile"), bright("the leaf"), bright("the raindrop")];

/** Who is there in each chapter of the built-in books. In any other book the 105B looks for somebody on the page. */
const GUESTS: Record<string, Seen[]> = {
  monkey: [monkey, crocodile, bright("the crocodile’s wife"), crocodile, monkey, monkey],
  leaf: [bright("the root"), leaf, leaf, leaf, leaf],
  rain: [drop, drop, drop, drop, drop],
  kabuli: [bright("Mini", "Mini"), deep("Rahmat", "the man"), deep("Rahmat", "Rahmat"), deep("Rahmat", "set free"), deep("Rahmat", 0), deep("Mini’s father", "father")],
  oz: [bright("Dorothy", "Dorothy held"), bright("Dorothy", "out"), deep("the Scarecrow", "Scarecrow"), deep("the Great Oz", "enormous head"), bright("Dorothy", "threw"), bright("Dorothy", "flew")],
  alice: [bright("Alice", "fell"), bright("Alice", "swimming"), deep("the Cheshire Cat", "cat"), deep("the Hatter", "Hatter"), bright("the Queen of Hearts", "Queen"), bright("Alice", "woke")],
  pan: [bright("Wendy", "Wendy"), bright("Peter Pan", "flew"), bright("Wendy", "Wendy"), deep("Captain Hook", "Hook"), bright("Tinker Bell", "Tinker"), bright("Peter Pan", "Peter could")],
  jungle: [bright("Mother Wolf", "Wolf"), deep("Bagheera", "Bagheera"), deep("Baloo", "sat Baloo"), bright("Mowgli", "Mowgli"), bright("Mowgli", "Mowgli"), bright("Mowgli", "Mowgli")],
  dracula: [deep("Jonathan Harker", "left him"), deep("Count Dracula", "old man"), deep("Jonathan Harker", "only way"), deep("Count Dracula", "fifty boxes", "He had"), deep("Van Helsing", "Old Doctor"), bright("Mina Harker", "Mina")],
};
export const guestOf = (world: World, step: number): Seen | undefined => GUESTS[world.id]?.[step];

/** In any other book, a figure that is called what they are called. */
export function figureOf(world: World, step: number, name: string): Seen["cues"] {
  const words = wordsOf(name).map(plain);
  const word = world.beats[step].cues?.find((c) => c.word && wordsOf(c.word).some((w) => words.includes(plain(w))))?.word;
  return word ? [word] : [];
}
