import { describe, expect, it } from "vitest";
import { chapterIn, underName } from "@/lib/chapters";
import { coverOf } from "@/lib/covers";
import { langOf } from "@/lib/language";
import { finished, isDone, nextChapter, shareRead, without, type Progress } from "@/lib/progress";
import { WORLDS } from "@/lib/worlds";

const [monkey, leaf] = WORLDS;
const own = { ...monkey, id: "page-1", beats: [{ ...monkey.beats[0], passage: "Every evening my grandmother lit a small brass lamp." }, { ...monkey.beats[1], passage: "Then, the frogs sang." }] };

describe("chapters", () => {
  it("have a name of their own in every language that is written out", () => {
    for (const lang of ["en-IN", "hi-IN", "pa-IN", "gu-IN", "ta-IN"] as const)
      for (const w of WORLDS) {
        const names = w.beats.map((_, i) => chapterIn(w, i, lang));
        expect(new Set(names).size).toBe(w.beats.length);
        for (const n of names) expect([n, langOf(n)]).toEqual([n, lang]);
      }
  });
  it("begin as their words begin when nobody named them", () => {
    expect(own.beats.map((_, i) => chapterIn(own, i, "hi-IN"))).toEqual(["Every evening my grandmother lit…", "Then, the frogs sang"]);
    expect(own.beats.map((b, i) => underName(own, i, "hi-IN", b.passage))).toEqual(["…a small brass lamp.", ""]);
    expect(underName(monkey, 0, "hi-IN", "All of it")).toBe("All of it");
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
