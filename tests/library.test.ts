import { describe, expect, it } from "vitest";
import { sameBook } from "@/lib/librarian";
import { allow, MAX_REQUESTS } from "@/lib/limits";
import { numbered, paragraphsOf, placeOf, plain, startsOf, unprefaced } from "@/lib/shelves";

const long = (s: string) => `${s} ${"and so it went on through the whole of that winter ".repeat(16)}.`;
const file = (...paragraphs: string[]) => `The Project Gutenberg eBook\nTitle: X\n*** START OF THE PROJECT GUTENBERG EBOOK X ***\n${paragraphs.join("\n\n")}\n*** END OF THE PROJECT GUTENBERG EBOOK X ***\nlicence`;

describe("the free libraries", () => {
  it("reads the address of a book in either library", () => {
    expect(placeOf("https://www.gutenberg.org/ebooks/120")).toEqual({ from: "gutenberg", id: "120" });
    expect(placeOf("https://www.gutenberg.org/files/120/120-h/120-h.htm")).toEqual({ from: "gutenberg", id: "120" });
    expect(placeOf(`https://hi.wikisource.org/wiki/${encodeURIComponent("मानसरोवर_१/ईदगाह")}`)).toEqual({ from: "wikisource", lang: "hi", id: "मानसरोवर १/ईदगाह" });
  });

  it("never fetches from anywhere else", () => {
    for (const a of ["", "nonsense", "https://example.com/ebooks/1", "https://gutenberg.org.evil.com/ebooks/1", "http://localhost/ebooks/1", "https://xx.wikisource.org/wiki/A", "https://www.gutenberg.org/about", "https://hi.wikisource.org/wiki/"]) expect(placeOf(a)).toBeNull();
  });

  it("opens a book at chapter one, past the title page, the contents and the preface", () => {
    const p = paragraphsOf(file("TREASURE", "by Somebody", "Contents", "I. ONE . . . . . 11 II. TWO . . . . . 17", "PREFACE", long("I wrote this in a hurry."), "PART ONE", "The Old Sea-dog", "Squire Trelawney asked me to write it down.", long("I remember him."), "CHAPTER II", long("Later.")));
    expect(p.join(" ")).not.toMatch(/licence|Project Gutenberg|\. \. \./);
    expect(p[numbered(startsOf(p))!.at]).toBe("Squire Trelawney asked me to write it down.");
  });

  it("begins at the top when nothing comes before the words", () => {
    const p = [long("रमज़ान के पूरे तीस रोज़ के बाद आज ईद आई है।"), "( २ )", long("नमाज़ खत्म हो गई है।")];
    expect(numbered(startsOf(p))!.at).toBe(0);
  });

  it("passes over a preface when the chapters have no numbers", () => {
    const p = ["TALES", "PREFACE", long("These were told to me."), "The Lion and the Crane", long("There was a crane.")];
    expect(numbered(startsOf(p))).toBeUndefined();
    expect(p[unprefaced(startsOf(p))!.at]).toMatch(/^There was a crane/);
  });

  it("keeps the words of a web page and leaves its furniture", () => {
    const html = `<style>p{}</style><p>ਇੱਕ&nbsp;ਦਿਨ<sup>[1]</sup> <b>ਉਹ</b></p><table><tr><td><p>box</p></td></tr></table><p>[12]</p><p>Tom &amp; I&#39;ll</p><script>x()</script>`;
    expect(plain(html)).toEqual(["ਇੱਕ ਦਿਨ ਉਹ", "Tom & I'll"]);
  });

  it("notices an address that leads to some other book", () => {
    expect(sameBook("Treasure Island", "Treasure Island")).toBe(true);
    expect(sameBook("The Wonderful Wizard of Oz", "Farm Ballads")).toBe(false);
    expect(sameBook("ईदगाह", "ईदगाह")).toBe(true);
  });

  it("counts a dear request as many", () => {
    expect(allow("librarian", 0, MAX_REQUESTS - 1)).toBe(true);
    expect(allow("librarian", 0, 2)).toBe(false);
    expect(allow("librarian", 0)).toBe(true);
  });
});
