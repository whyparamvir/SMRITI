import { describe, expect, it } from "vitest";
import { isBook, pagesOf, reached, wordsOf } from "@/lib/follow";
import { told as tamil } from "@/lib/told/ta";
import { TOLD } from "@/lib/translations";
import { WORLDS } from "@/lib/worlds";

const kabuli = WORLDS.find((w) => w.id === "kabuli")!;
const page = wordsOf(kabuli.beats.slice(0, 2).map((b) => b.passage).join(" "));
const upTo = (n: number) => page.slice(0, n).join(" ");

describe("following a reader down the page", () => {
  it("finds the word a reader has got to", () => {
    for (const n of [1, 7, 30, 75, page.length]) expect(reached(page, upTo(n), 0)).toBe(n);
  });
  it("forgives a word that was heard wrongly, missed or added", () => {
    expect(reached(page, "Mini was 5 years old and she cannot keep quiet for a minit", 0)).toBe(13);
    expect(reached(page, "Mini was years old and she um could not keep", 0)).toBe(10);
  });
  it("is not pulled ahead by a common word, or by talk that is not on the page", () => {
    expect(reached(page, "the", 0)).toBeLessThan(3);
    expect(reached(page, "wait let me find my glasses please", 20)).toBe(20);
    expect(reached(page, "", 12)).toBe(12);
  });
  it("goes on from where the last piece ended, and lets a line be skipped", () => {
    expect(reached(page, page.slice(30, 41).join(" "), 30)).toBe(41);
    expect(reached(page, page.slice(38, 50).join(" "), 30)).toBe(50);
  });
  it("follows every language the book is written out in", async () => {
    for (const open of Object.values(TOLD)) {
      const words = wordsOf((await open()).told.kabuli.prison[0]);
      expect(reached(words, words.slice(0, 15).join(" ").replace(/[“”।.,]/g, ""), 0)).toBe(15);
    }
  });
});

describe("the pages of a book", () => {
  it("gives grown-ups whole pages and children one passage at a time", () => {
    expect(WORLDS.filter((w) => !isBook(w)).map((w) => w.id)).toEqual(["monkey", "leaf", "rain"]);
    expect(isBook({ ...WORLDS[0], scene: "page" })).toBe(true);
    expect(isBook({ ...WORLDS[0], scene: "page", picture: "data:" })).toBe(false);
  });
  it("puts two passages on a page, one in Tamil, and leaves none out", () => {
    const pages = pagesOf(kabuli.beats, (b) => b.passage);
    expect(pages.map((p) => [p.from, p.beats.length])).toEqual([[0, 2], [2, 2], [4, 2]]);
    const inTamil = pagesOf(kabuli.beats, (b) => tamil.kabuli[b.id][0]);
    expect(inTamil.flatMap((p) => p.beats)).toEqual(kabuli.beats);
    expect(inTamil).toHaveLength(6);
  });
});
