import { beforeEach, describe, expect, it, vi } from "vitest";
import type { World } from "@/lib/types";

const kept = new Map<string, unknown>();
vi.mock("@/lib/vault", () => ({
  vault: {
    get: async (key: string) => kept.get(key),
    put: async (key: string, value: unknown) => void kept.set(key, value),
    drop: async (key: string) => void [...kept.keys()].filter((k) => k.startsWith(key)).forEach((k) => kept.delete(k)),
  },
}));
const { look, makeWorld, openFile } = vi.hoisted(() => ({ look: vi.fn(), makeWorld: vi.fn(), openFile: vi.fn() }));
vi.mock("@/lib/client", () => ({ look, makeWorld }));
vi.mock("@/lib/files", () => ({ openFile, PAGES_SENT: 3 }));

const { after, dropRest, goesOn, keepRest, nextPages } = await import("@/engine/rest");
const { paintedAs, placeOf, wholeOf } = await import("@/engine/scenes/things");
const { PERSON } = await import("@/engine/scenes/people");

const world = (id: string, page = "") => ({ id, title: `World ${id}`, beats: [{ passage: page }] }) as unknown as World;
const line = "The river rose again that night, and nobody in the village slept. ";

describe("a long book", () => {
  beforeEach(() => {
    kept.clear();
    [look, makeWorld, openFile].forEach((f) => f.mockReset());
    let n = 0;
    makeWorld.mockImplementation(async (page: string) => world(`next${n++}`, page));
  });
  it("goes on as long as there are words or pages left", () => {
    expect([goesOn(null), goesOn({ text: "The end." }), goesOn({ text: line.repeat(3) }), goesOn({ text: "", file: new Blob(), page: 4 })]).toEqual([false, false, true, true]);
    expect([after(1, 8), after(4, 8), after(7, 8)]).toEqual([4, 7, undefined]);
  });
  it("makes the next pages once, and keeps what follows them", async () => {
    await keepRest("a", { text: line.repeat(60).trim() });
    const [one, two] = await Promise.all([nextPages(world("a"), "en-IN"), nextPages(world("a"), "en-IN")]);
    expect(one).toBe(two);
    expect(makeWorld).toHaveBeenCalledTimes(1);
    expect(one).toMatchObject({ subtitle: "Goes on from “World a”", more: true });
    const rest = kept.get(`rest:${one!.id}`) as { text: string };
    expect(`${one!.beats[0].passage} ${rest.text}`).toBe(line.repeat(60).trim());
  });
  it("takes more pages out of the file when the words run out, and ends with the book", async () => {
    openFile.mockResolvedValue({ kind: "book", pages: 6, from: async (page: number) => new Blob([String(page)]) });
    look.mockResolvedValue({ text: line.repeat(4).trim(), rest: "" });
    await keepRest("b", { text: "", file: new Blob(["%PDF-"]), page: 4 });
    const last = await nextPages(world("b"), "en-IN");
    expect(last!.beats[0].passage).toBe(line.repeat(4).trim());
    expect(last!.more).toBeUndefined();
    expect(await nextPages(world("c"), "en-IN")).toBeNull();
  });
  it("forgets a book that was let go", async () => {
    await keepRest("d", { text: line });
    await dropRest("d");
    expect([...kept.keys()]).toEqual([]);
  });
});

describe("where things stand in a picture", () => {
  it("puts each where it belongs", () => {
    expect(["🌙", "🦅", "⛵", "🏰", "👧", "🐘", "🐅", "🔑", "🕯️"].map(placeOf)).toEqual(["sky", "air", "water", "far", "near", "near", "near", "held", "held"]);
  });
  it("shows whole animals, and people with a body and a natural skin", () => {
    expect([wholeOf("🌫️"), wholeOf("🏞️")]).toEqual(["☁️", "🌊"]);
    expect([wholeOf("🐯"), wholeOf("🐘"), wholeOf("👧"), wholeOf("👩‍🌾"), wholeOf("👵🏿")]).toEqual(["🐅", "🐘", "👧🏽", "👩🏽‍🌾", "👵🏿"]);
    expect(["👵", "👴🏽", "👩", "👨", "👧🏽", "👦"].map((who) => paintedAs(who)?.size)).toEqual(Array(6).fill(PERSON));
    expect(paintedAs("🐅")).toBeDefined();
    expect(paintedAs("🕯️")).toBeUndefined();
  });
});
