import { describe, expect, it } from "vitest";
import { hasChapters, nameIn, pagesOf } from "@/lib/chapters";
import { coverOf } from "@/lib/covers";
import { langOf } from "@/lib/language";
import { finished, isDone, nextChapter, shareRead, without, type Progress } from "@/lib/progress";
import { TOLD } from "@/lib/translations";
import { WORLDS } from "@/lib/worlds";

const [monkey, leaf, rain] = WORLDS;
const own = { ...monkey, id: "page-1", beats: [{ ...monkey.beats[0], passage: "Every evening my grandmother lit a small brass lamp." }, { ...monkey.beats[1], passage: "Then, the frogs sang." }] };
const passage = (b: { passage: string }) => b.passage;

describe("chapters", () => {
  it("have a name of their own in every language that is written out", () => {
    for (const lang of ["en-IN", "hi-IN", "pa-IN", "gu-IN", "ta-IN"] as const)
      for (const w of WORLDS.filter(hasChapters)) {
        const names = w.beats.map((_, i) => nameIn(w, i, lang)!);
        expect(new Set(names).size).toBe(w.beats.length);
        for (const n of names) expect([n, langOf(n)]).toEqual([n, lang]);
      }
  });
  it("are only in books that were written in chapters", () => {
    expect(WORLDS.filter(hasChapters).map((w) => w.id).sort()).toEqual(["alice", "dracula", "jungle", "oz", "pan"]);
    expect(hasChapters(own)).toBe(false);
  });
  it("have a page each, and a short piece has one page for all of it, or two for a story, in every language", async () => {
    const [alice, kabuli] = ["alice", "kabuli"].map((id) => WORLDS.find((w) => w.id === id)!);
    for (const w of [leaf, rain, own]) expect([w.id, pagesOf(w, passage)]).toEqual([w.id, [w.beats.map((_, i) => i)]]);
    expect(pagesOf(monkey, passage)).toEqual([[0, 1, 2], [3, 4, 5]]);
    expect(pagesOf(alice, passage)).toEqual([[0], [1], [2], [3], [4], [5]]);
    expect(pagesOf(kabuli, passage)).toHaveLength(kabuli.beats.length);
    for (const load of Object.values(TOLD)) {
      const { told } = await load!();
      for (const [w, n] of [[leaf, 1], [rain, 1], [monkey, 2]] as const) expect(pagesOf(w, (b) => told[w.id]?.[b.id]?.[0] ?? b.passage)).toHaveLength(n);
    }
  });
  it("each have a place on the cover", () => {
    for (const w of WORLDS) {
      const cover = coverOf(w, {})!;
      expect(cover.looks).toHaveLength(w.beats.length);
      for (const n of cover.looks.flat()) expect(n).toBeGreaterThan(0);
      for (const n of cover.looks.flat()) expect(n).toBeLessThan(1);
    }
    expect(coverOf(own, {})).toBeUndefined();
  });
});

describe("progress", () => {
  it("goes on after the last chapter that was read, and starts again after the end", () => {
    let p: Progress = {};
    expect([nextChapter(p, monkey), shareRead(p, monkey)]).toEqual([0, 0]);
    p = finished(finished(p, "monkey", "friends", 5), "monkey", "friends", 9);
    expect([nextChapter(p, monkey), p.monkey]).toEqual([2, { done: ["friends"], at: 9 }]);
    expect(isDone(p, "monkey", "tree")).toBe(false);
    p = finished(p, "monkey", "escape", 10);
    expect(nextChapter(p, monkey)).toBe(0);
    expect(shareRead(p, monkey)).toBeCloseTo(2 / 6);
    expect(without(finished(p, leaf.id, "water", 11), "monkey")).toEqual({ [leaf.id]: { done: ["water"], at: 11 } });
  });
});
