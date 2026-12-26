import type { Beat, World } from "@/lib/types";
import { ramp, SCENERY, Sheet, type Buffers } from "../paint";
import { aliceScene } from "./alice";
import { draculaScene } from "./dracula";
import { drawingEmblem, drawingScene, pictures } from "./drawing";
import { jungleScene } from "./jungle";
import { kabuliScene } from "./kabuli";
import { leafScene } from "./leaf";
import { monkeyScene } from "./monkey";
import { ozScene } from "./oz";
import { pageEmblem, pageScene } from "./page";
import { panScene } from "./pan";
import { rainScene } from "./rain";
import { disc, strand, type Scene } from "./tools";

export const SCENES: Record<Exclude<World["scene"], "page">, Scene> = {
  river: monkeyScene,
  leaf: leafScene,
  rain: rainScene,
  kabuli: kabuliScene,
  oz: ozScene,
  alice: aliceScene,
  pan: panScene,
  jungle: jungleScene,
  dracula: draculaScene,
};

/** The picture moves over, to leave room for a whole page of words. */
const ASIDE = 0.863;
export const asideY = (y: number) => y * ASIDE + 136;

export function worldScene(world: World): Buffers {
  const drawn = pictures.get(world.id);
  const sheet = world.scene !== "page" ? SCENES[world.scene].paint() : drawn ? drawingScene(world, drawn) : pageScene(world);
  sheet.widen();
  sheet.shrink(ASIDE, 118, asideY(0));
  return sheet.toBuffers();
}

/** How the parts of a world move, in units of the stage. */
export function driftOf(world: World): Scene["drift"] {
  const drift = world.scene === "page" ? undefined : SCENES[world.scene].drift;
  const k = ASIDE / 100;
  return drift && ((part, t) => {
    const [x, y, seen] = drift(part, t);
    return [x * k, -y * k, seen];
  });
}

/** The sky of books: each world is an emblem in bone, indigo and gold, centred on the sheet. */
export type Emblem = Pick<World, "id" | "scene"> & { beats: Pick<Beat, "emoji">[] };
/** A book with nothing in it yet. */
export const BLANK: Emblem = { id: "blank", scene: "page", beats: [{}] };

function night() {
  const s = new Sheet(23);
  for (let i = 0; i < 2600; i++) s.add({ x: s.range(-900, 2820), y: s.range(-500, 1580), z: -9 + s.r() * 7, size: s.range(5, 15), rot: s.r() * 6, color: ramp("#5168b4", "#8fa3dd", "#dfe4f7")(s.r()), alpha: s.range(0.1, 0.62), part: SCENERY, sway: 1 });
  return s;
}
export function skyScene(worlds: Emblem[]): Buffers {
  const s = night();
  worlds.slice(0, SCENERY).forEach((w, part) => {
    disc(s, 960, 470, 372, ramp("#3a4f97", "#2c3f84", "#93a4da"), part, -1.6, { size: 16, alpha: 0.42, gap: 16 });
    strand(s, (t) => [960 + Math.cos(t * Math.PI * 2) * 386, 470 + Math.sin(t * Math.PI * 2) * 386], { part, c: ramp("#93a4da", "#e4e9fb"), n: 178, size: [15, 19], z: -1.5, alpha: 0.95 });
    const drawn = pictures.get(w.id);
    if (w.scene !== "page") SCENES[w.scene].emblem(s, part);
    else if (drawn) drawingEmblem(s, part, drawn);
    else pageEmblem(s, part, w.beats[0].emoji?.[0]);
  });
  return s.toBuffers();
}

/** Where all books are closed: a planet made of letters, rising behind the shelves. It leaves the left to the words. */
export function shelfScene(): Buffers {
  const s = night();
  const wide = 860;
  const at = (r: number, a: number): [number, number] => [1190 + Math.cos(a) * r, 1040 + Math.sin(a) * r];
  /** Only its upper half can be seen. */
  const ring = (r: number) => (t: number) => at(r, Math.PI * (1 + t));
  for (let r = wide - 9, k = 0; r > 180; r -= 12 + k++ * 0.35) strand(s, ring(r), { part: 0, c: ramp("#2c3f84", "#3a4f97", "#93a4da"), n: Math.round(r / 4.6), size: [12, 17], z: -1.6, alpha: 0.18 + 0.4 * (r / wide) ** 5 });
  strand(s, ring(wide), { part: 0, c: ramp("#93a4da", "#e4e9fb"), n: 205, size: [15, 20], z: -1.5, alpha: 0.95 });
  // A few of them have caught fire, and leave.
  for (let i = 0; i < 170; i++) {
    const [x, y] = at(wide + 210 * s.r() ** 2.2, Math.PI * (1.08 + 0.84 * s.r()));
    s.add({ x, y, z: -1.4, size: s.range(8, 17), rot: s.r() * 6, color: ramp("#b5651d", "#f0b83e", "#fff3c4")(s.r()), alpha: s.range(0.35, 0.95), part: 0, sway: 1 });
  }
  return s.toBuffers();
}
