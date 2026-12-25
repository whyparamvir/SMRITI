import { see, translate } from "./sarvam";
import type { Beat, Lang, World } from "./types";

const INSTRUCTIONS = `This picture should be a drawing, probably made by a child.
If the picture is blank, or is only writing, or is a photo of real people or of a room, or is unfit for a small child, answer with the one word NONE. Simple shapes and scribbles are drawings: find the story in them.

Otherwise write one gentle story for a small child about what is really in the drawing.
- Use only things you can see. Do not give people names, and do not guess who they are.
- The sentences follow one another as one small story: how it begins, what happens, how it ends well.
- Plain, warm words. Never mention the drawing, paper, colours of crayons, or the child who drew it.

First line, with the box around the sheet of paper itself, or 0,0,1000,1000 if the paper fills the picture:
TITLE | a title of two to five words | x0,y0,x1,y1

Then 3 to 6 lines, in story order, one for each main thing or creature. Never use the same thing twice, and at most one star, one flower or one cloud. Every line has four parts:
x0,y0,x1,y1 | what it is | one story sentence of 7 to 16 words in which this thing does one thing | a short open question whose answer is that sentence, which does not give the answer away

The numbers are the box around that thing, from 0 to 1000: left, top, right, bottom. A line looks like this:
120,300,410,880 | a boat | A small boat sails out to look for the moon. | What did the boat go looking for?

Write nothing else.`;

type Box = [number, number, number, number];
const boxOf = (cell = ""): Box | null => {
  const n = /^[\d\s.,]+$/.test(cell) ? (cell.match(/\d+(?:\.\d+)?/g) ?? []).map((v) => Math.min(1, Number(v) / 1000)) : [];
  return n.length === 4 && n[2] - n[0] >= 0.01 && n[3] - n[1] >= 0.01 ? (n as Box) : null;
};

/** Reads the lines above into a world. Null when there was nothing to tell. */
export function readDrawing(id: string, reply: string): World | null {
  const beats: Beat[] = [];
  let title = "";
  let paper: Box = [0, 0, 1, 1];
  for (const line of reply.split("\n")) {
    const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
    const box = boxOf(cells[0]);
    // The writer often leaves out the last bar and lets the question follow the sentence.
    const [passage, question] = cells.length >= 4 ? cells.slice(2) : (/^(.+?[.!।])\s+([^.!।]+\?)$/u.exec(cells[2] ?? "")?.slice(1) ?? []);
    if (/^[\d\s.,]+$/.test(cells[0] ?? "")) {
      if (!box || !passage || !question || beats.length === 6) continue;
      beats.push({ id: `b${beats.length}`, passage: passage.slice(0, 200), fact: passage.slice(0, 200), question: question.slice(0, 160), asker: "narrator", box, emoji: ["🎨"] });
    } else if (!title && !beats.length && cells.length) {
      const last = boxOf(cells[cells.length - 1]);
      // A sheet smaller than a third of the picture is more likely a mistake than a sheet.
      if (last && (last[2] - last[0]) * (last[3] - last[1]) > 0.33) paper = last;
      title = cells.filter((c) => !boxOf(c) && !/^title$/i.test(c))[0]?.replace(/^title\W+/i, "") ?? "";
    }
  }
  if (beats.length < 2) return null;
  return {
    id,
    title: title.slice(0, 60) || "A drawing",
    subtitle: "From your drawing",
    scene: "page",
    mood: "dusk",
    kind: "story",
    beats,
    paper,
    madeByAI: true,
    note: "The drawing is yours. AI made up what happens in it.",
  };
}

export async function worldFromDrawing(id: string, picture: Blob, lang: Lang): Promise<World | null> {
  const world = readDrawing(id, await see(picture, INSTRUCTIONS));
  if (!world || lang === "en-IN") return world;
  // The facts stay in English, where Prism is surest.
  const [title, ...beats] = await Promise.all([
    translate(world.title, lang),
    ...world.beats.map(async (b) => {
      const [passage, question] = await Promise.all([translate(b.passage, lang), translate(b.question, lang)]);
      return { ...b, passage, question };
    }),
  ]);
  return { ...world, title, beats };
}
