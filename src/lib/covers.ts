import LOOKS from "./covers.json";
import type { World } from "./types";

/** Where a part is on a cover: its middle, and the width that shows it well, all from 0 to 1. */
export type Look = [x: number, y: number, w: number];
/** A finished painting, small. */
export type Cover = { src: string; looks: Look[] };

/** The built-in worlds were painted beforehand, by scripts/covers.mjs. */
export const coverOf = (w: World, own: Record<string, Cover>): Cover | undefined => own[w.id] ?? (w.id in LOOKS ? { src: `/covers/${w.id}.webp`, looks: (LOOKS as unknown as Record<string, Look[]>)[w.id] } : undefined);
