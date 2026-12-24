import type { Gift } from "@/lib/gift";
import { clipsFor, type Clip } from "@/lib/clips";
import { store } from "@/lib/store";
import type { Lang, World } from "@/lib/types";
import { vault } from "@/lib/vault";
import { WORLDS } from "@/lib/worlds";
import { SCENERY } from "./paint";
import type { Told } from "./teller";
import { joined } from "./wav";

/** The reader's own worlds, and the recordings that belong to them. One place in the sky is for the empty book. */
export const SHELF_MAX = SCENERY - WORLDS.length - 1;
/** told: a story in its teller's voice, which belongs to its world. read: a reader's own reading of any page. */
export type Recording = { kind: "told" | "read"; world: string; clips: Record<string, Clip[]> };
const at = (r: Pick<Recording, "kind" | "world">, piece: number | "" = "") => `${r.kind}:${r.world}:${piece}`;

export function loadShelf(): World[] {
  try {
    const v = JSON.parse(store.get("pages.v1") ?? "[]");
    return Array.isArray(v) ? v.filter((w) => w?.scene === "page" && w.madeByAI && Array.isArray(w.beats) && w.beats.length > 1).slice(-SHELF_MAX) : [];
  } catch {
    return [];
  }
}
export const saveShelf = (own: World[]) => store.set("pages.v1", JSON.stringify(own));

/** Files a recording, and notes where each passage is in it. Resolves to nothing if it does not match the page. */
export async function keepRecording(kind: Recording["kind"], world: string, passages: [id: string, text: string][], told: Told): Promise<Recording | null> {
  const found = clipsFor(passages.map(([, text]) => text), told.spoken);
  const clips = Object.fromEntries(passages.flatMap(([id], i) => (found[i] ? [[id, found[i]]] : []))) as Record<string, Clip[]>;
  if (!Object.keys(clips).length) return null;
  const r = { kind, world, clips };
  await vault.drop(at(r));
  await Promise.all(told.pieces.map(async (p, n) => vault.put(at(r, n), await p.arrayBuffer())));
  return r;
}
export const pieceOf = (r: Pick<Recording, "kind" | "world">, piece: number) => vault.get<ArrayBuffer>(at(r, piece));
export const dropRecordings = (world: string) => Promise.all([vault.drop(at({ kind: "told", world })), vault.drop(at({ kind: "read", world }))]);

/** The reader's own readings, one for each world, in the language it was read in. */
type Readings = Record<string, { lang: Lang; clips: Recording["clips"] }>;
const readings = (): Readings => {
  try {
    return JSON.parse(store.get("readings.v1") ?? "{}") ?? {};
  } catch {
    return {};
  }
};
export const saveReading = (r: Recording, lang: Lang) => store.set("readings.v1", JSON.stringify({ ...readings(), [r.world]: { lang, clips: r.clips } }));
export function readingOf(world: string, lang: Lang): Recording | null {
  const mine = readings()[world];
  return mine?.lang === lang && mine.clips ? { kind: "read", world, clips: mine.clips } : null;
}

/**
 * A story told aloud travels as its recording, and a drawing as its picture, so whoever gets it can
 * play it or look at it without SMRITI. Stories that are only words need no file: they fit in a link.
 */
export async function parcel(gift: Gift): Promise<File | null> {
  if (gift.kind !== "story") return null;
  const { world } = gift;
  const { toFile } = await import("@/lib/gift");
  const name = world.title.replace(/[\\/:*?"<>|]/g, " ").trim();
  if (world.clips) {
    const count = 1 + Math.max(...Object.values(world.clips).flat().map((c) => c.piece));
    const pieces = await Promise.all(Array.from({ length: count }, (_, n) => pieceOf({ kind: "told", world: world.id }, n)));
    if (pieces.every((p) => p !== undefined)) {
      const { wav, starts } = await joined(pieces.map((p) => new Blob([p])));
      const moved = (c: Clip): Clip => ({ piece: 0, from: c.from + starts[c.piece], to: c.to + starts[c.piece] });
      const clips = Object.fromEntries(Object.entries(world.clips).map(([id, c]) => [id, c.map(moved)]));
      return new File([toFile(wav, { ...gift, world: { ...world, clips } })], `${name}.wav`, { type: "audio/wav" });
    }
  }
  if (!world.picture) return null;
  const picture = await (await fetch(world.picture)).blob();
  return new File([toFile(picture, { ...gift, world: { ...world, clips: undefined } })], `${name}.jpg`, { type: picture.type });
}
export const linkTo = async (gift: Gift) => (await import("@/lib/gift")).toLink(gift, location.origin);
/** Keeps the recording that a story arrived with. */
export const unpack = async (world: World, media?: Blob) => (world.clips && media ? vault.put(at({ kind: "told", world: world.id }, 0), await media.arrayBuffer()) : undefined);
