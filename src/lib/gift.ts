import { z } from "zod";
import { NAME_MAX, type Reader, type Telling } from "./journal";
import { NOTE_MAX, NOTES_MAX, type Note } from "./notes";
import { PAGE_MAX } from "./page-limits";
import { DOES, LANG_CODES, MOODS, PLACES, VOICES, type World } from "./types";
import { WORLDS } from "./worlds";

/**
 * What one reader sends another. It is written into the end of a link, which browsers never pass on
 * to a server, or behind the last byte of a recording or a picture, where players and viewers ignore it.
 */
export type Gift =
  | { kind: "story"; from: string; group?: string; world: World; notes?: Note[] }
  | { kind: "telling"; reader: Reader; telling: Telling };

const line = (max: number) => z.string().trim().max(max);
const id = z.string().regex(/^[\w-]{1,64}$/);
const part = z.number().min(0).max(1);
const box = z.tuple([part, part, part, part]);
const seconds = z.number().min(0).max(600);
const own = z.object({
  /** Kept as it is, so that a telling sent back still belongs to the story that was sent out. */
  id: z.string().regex(/^page-[\w-]{1,60}$/),
  title: line(80).min(1),
  subtitle: line(120),
  scene: z.literal("page"),
  mood: z.enum(MOODS),
  kind: z.enum(["story", "science"]),
  beats: z
    .array(z.object({ id, passage: line(PAGE_MAX).min(1), fact: line(400).min(1), reply: line(400).optional(), question: line(400).min(1), asker: z.enum(VOICES), emoji: z.array(line(16)).max(5).optional(), cues: z.array(z.object({ word: line(60).optional(), deeds: z.array(z.object({ at: line(60), does: z.enum(DOES) })).max(3).optional() })).max(5).optional(), places: z.array(z.object({ place: z.enum(PLACES), at: line(60).optional() })).max(2).optional(), box: box.optional() }))
    .min(2)
    .max(6),
  note: line(200).optional(),
  picture: z.string().max(1_500_000).regex(/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/).optional(),
  paper: box.optional(),
  clips: z.record(id, z.array(z.object({ piece: z.number().int().min(0).max(20), from: seconds, to: seconds })).max(8)).optional(),
});
const name = line(NAME_MAX);
const shape = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("story"), from: name, group: name.min(1).optional(), world: z.union([id, own]), notes: z.array(z.object({ id, beat: id, by: name, text: line(NOTE_MAX).min(1) })).max(NOTES_MAX).optional() }),
  z.object({
    kind: z.literal("telling"),
    reader: z.object({ id, name: name.min(1), group: name.min(1).optional() }),
    telling: z.object({
      id,
      reader: id,
      world: id,
      title: line(80).min(1),
      at: z.number().int().positive(),
      lang: z.enum(LANG_CODES),
      marks: z.array(z.enum(["own", "mended", "told"])).min(1).max(6),
      words: line(1500),
      used: z.array(line(40)).max(80),
    }),
  }),
]);

const packed = (g: Gift, whole: boolean) => {
  if (g.kind === "telling") return g;
  const { world } = g;
  // Whoever hands the book on signs the notes that have no name yet.
  const notes = g.notes?.length ? g.notes.map((n) => ({ ...n, by: n.by || g.from })) : undefined;
  if (!world.madeByAI) return { ...g, notes, world: world.id };
  // A link is too short for a picture or a voice. Those travel in the file they belong to.
  return { ...g, notes, world: whole ? world : { ...world, picture: undefined, paper: undefined, clips: undefined } };
};
function opened(json: string): Gift | null {
  try {
    const { data } = shape.safeParse(JSON.parse(json));
    if (!data) return null;
    if (data.kind === "telling") return data.telling.reader === data.reader.id ? data : null;
    const { world } = data;
    if (typeof world === "string") {
      const known = WORLDS.find((w) => w.id === world);
      return known ? { ...data, world: known } : null;
    }
    return { ...data, world: { ...world, madeByAI: true } };
  } catch {
    return null;
  }
}

const through = (data: BlobPart, by: CompressionStream | DecompressionStream) => new Blob([data]).stream().pipeThrough(by as ReadableWritablePair<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>);
const MARK = "#gift=";
/** Nobody needs a longer story than this, and a small link could unfold into a huge one. */
const UNFOLDED_MAX = 60_000;

export async function toLink(g: Gift, origin: string): Promise<string> {
  const bytes = new Uint8Array(await new Response(through(JSON.stringify(packed(g, false)), new CompressionStream("deflate-raw"))).arrayBuffer());
  return `${origin}/${MARK}${btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}
export async function fromLink(hash: string): Promise<Gift | null> {
  if (!hash.startsWith(MARK)) return null;
  try {
    const bytes = Uint8Array.from(atob(hash.slice(MARK.length).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const reader = through(bytes, new DecompressionStream("deflate-raw")).getReader();
    const write = new TextDecoder();
    let json = "";
    for (let r = await reader.read(); !r.done; r = await reader.read()) {
      json += write.decode(r.value, { stream: true });
      if (json.length > UNFOLDED_MAX) return null;
    }
    return opened(json);
  } catch {
    return null;
  }
}

const SEAL = "SMRITI01";
/** The recording or picture stays an ordinary file that anyone can play or look at. */
export function toFile(media: Blob, g: Gift): Blob {
  const json = new TextEncoder().encode(JSON.stringify(packed(g, true)));
  return new Blob([media, json, new Uint32Array([json.length]), SEAL], { type: media.type });
}
export async function fromFile(file: Blob): Promise<{ gift: Gift; media: Blob } | null> {
  const end = file.size - SEAL.length - 4;
  if (end <= 0 || (await file.slice(end + 4).text()) !== SEAL) return null;
  const [length] = new Uint32Array(await file.slice(end, end + 4).arrayBuffer());
  if (length > end) return null;
  const gift = opened(await file.slice(end - length, end).text());
  return gift && { gift, media: file.slice(0, end - length, file.type) };
}
