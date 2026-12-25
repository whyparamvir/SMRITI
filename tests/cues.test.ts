import { beforeAll, describe, expect, it, vi } from "vitest";
import { cueAt, find } from "@/lib/cues";
import PLACES from "@/lib/told/places.json";
import { TOLD } from "@/lib/translations";
import { wordsOf } from "@/lib/follow";
import type { Beat, Cue, Lang, World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";
import { MEMORIES, ROOM, type Sheet } from "@/engine/paint";

describe("cueAt", () => {
  const english = "The fox ran. It found a red hen, and stopped.";
  it("finds a word, whatever stands around it", () => {
    expect(cueAt("hen", english)).toBe(7);
    expect(cueAt("a red", english)).toBe(6);
    expect(find("goose", english)).toBe(-1);
  });
  it("takes a share of the page", () => {
    expect(cueAt(0.5, english)).toBe(5);
    expect(cueAt(1, english)).toBe(9);
  });
  it("looks in the same sentence of a translation", () => {
    const hindi = "लोमड़ी दौड़ी। उसे एक लाल मुर्गी मिली, और वह रुक गई।";
    expect(cueAt("fox", english, hindi)).toBe(0);
    expect(cueAt("hen", english, hindi)).toBeGreaterThanOrEqual(4);
    expect(cueAt("hen", english, hindi)).toBeLessThanOrEqual(7);
  });
  it("falls back to the same share of the page when the sentences do not match", () => {
    expect(cueAt("hen", english, "one two three four five six seven eight nine")).toBe(6);
  });
});

describe("the words that stand for a cue in a translation", () => {
  it.each(Object.entries(PLACES as Record<string, Record<string, Record<string, Record<string, number>>>>))("%s: all stand in their passage", async (lang, worlds) => {
    const { told } = await TOLD[lang as Lang]!();
    for (const [world, beats] of Object.entries(worlds))
      for (const [beat, cues] of Object.entries(beats))
        for (const [cue, at] of Object.entries(cues)) expect(wordsOf(told[world][beat][0])[at], `${world} ${beat} ${cue}`).toBeTruthy();
  });
});

/** The scenes draw on a canvas. Here nothing is drawn, and only what they name is looked at. */
describe("what the painted worlds name", () => {
  const sheets = new Map<string, Sheet>();
  let own: (world: World) => Sheet;
  beforeAll(async () => {
    const pen: object = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => pen), set: () => true });
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) });
    vi.stubGlobal("Path2D", function () {
      return pen;
    });
    const { SCENES } = await import("@/engine/scenes");
    for (const w of WORLDS) if (w.scene !== "page") sheets.set(w.id, SCENES[w.scene].paint());
    own = (await import("@/engine/scenes/page")).pageScene;
  });
  it.each(WORLDS.map((w) => [w.id, w] as const))("%s: every cue is a word of its own passage", (id, world) => {
    const lost = sheets.get(id)!.things.slice(ROOM + 1).flatMap((t) => [t, ...t.then.map((d) => ({ part: d.part ?? t.part, cue: d.cue }))].flatMap(({ part, cue }) => (typeof cue === "string" && find(cue, world.beats[part].passage) < 0 ? [cue] : [])));
    expect(lost).toEqual([]);
  });
  it("every room opens at a word of its passage, and closes after it, in every language", async () => {
    const known = PLACES as Record<string, Record<string, Record<string, Record<string, number>>>>;
    for (const w of WORLDS)
      for (const { part, cue, until, walls } of sheets.get(w.id)?.rooms ?? []) {
        const { id, passage } = w.beats[part];
        for (const c of [cue, until]) if (typeof c === "string") expect(find(c, passage), `${w.id} ${c}`).toBeGreaterThanOrEqual(0);
        expect(sheets.get(w.id)!.rooms[walls], `${w.id} ${id}`).toBeTruthy();
        for (const lang of ["en-IN", ...Object.keys(TOLD)] as Lang[]) {
          const shown = TOLD[lang] ? (await TOLD[lang]()).told[w.id][id][0] : passage;
          const at = (c: string | number) => cueAt(c, passage, shown, known[lang]?.[w.id]?.[id]);
          expect(at(cue), `${lang} ${w.id} ${cue}`).toBeLessThan(until === undefined ? wordsOf(shown).length : at(until));
        }
      }
  });
  it.each(WORLDS.map((w) => [w.id, w] as const))("%s: something happens in every chapter", (id, world) => {
    const { things } = sheets.get(id)!;
    expect(world.beats.length).toBeLessThanOrEqual(MEMORIES);
    world.beats.forEach((b, part) => expect(things.slice(ROOM + 1).filter((t) => t.part === part && !t.passing).length, b.id).toBeGreaterThan(0));
  });
  it("lets somebody walk on from one passage of a reader's page into the next", () => {
    const beat = (id: string, passage: string, emoji: string[], cues: Cue[]): Beat => ({ id, passage, fact: "F", question: "Q?", asker: "narrator", emoji, cues });
    const beats = [
      beat("a", "A wolf came to the village.", ["🐺", "🏘️"], [{ word: "wolf" }, { word: "village" }]),
      beat("b", "It was winter, and the wolf leapt over a frozen river near the village.", ["🐺", "🌊", "🏘️"], [{ word: "wolf", deeds: [{ at: "leapt", does: "jump" }] }, { word: "river" }, { word: "village" }]),
      beat("c", "The wolf slept.", ["🐺"], [{ word: "wolf" }]),
    ];
    const things = own({ id: "page-t", title: "T", subtitle: "", scene: "page", mood: "night", kind: "story", beats }).things.slice(ROOM + 1);
    // The last passage has nobody else, so it gets a wolf of its own to be remembered by.
    expect(things.map((t) => [t.part, t.cue])).toEqual([[0, "wolf"], [0, "village"], [1, "river"], [2, "wolf"]]);
    const [wolf, village] = things;
    expect(wolf.then.slice(0, 2).map((d) => [d.part, d.cue])).toEqual([[1, "wolf"], [1, "leapt"]]);
    expect(wolf.then[0].to![0]).toBeGreaterThan(100);
    expect(village.then[0].to).toEqual([0, 0]);
  });
});
