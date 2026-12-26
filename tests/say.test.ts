import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hasChapters, nameIn } from "@/lib/chapters";
import { learn, lineIn, sayIn } from "@/lib/say";
import { titleIn } from "@/lib/translations";
import { LANG_CODES } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";
import { lines } from "../scripts/say.mjs";

const SRC = join(__dirname, "../src");
const words = (lang: string): Record<string, string> => JSON.parse(readFileSync(join(SRC, `lib/say/${lang.slice(0, 2)}.json`), "utf8"));
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
const english: string[] = lines();
const others = LANG_CODES.filter((l) => l !== "en-IN");

describe("what SMRITI says", () => {
  it.each(others)("is there in %s, down to the last line", (lang) => {
    const said = words(lang);
    expect(english.filter((s) => !said[s])).toEqual([]);
    expect(english.filter((s) => holes(s).join() !== holes(said[s]).join())).toEqual([]);
    expect(Object.keys(said).filter((s) => !english.includes(s))).toEqual([]);
  });

  it.each(others)("names every book and every chapter in %s", (lang) => {
    const { script } = new Intl.Locale(lang.replace("od-", "or-")).maximize();
    const own = new RegExp(`^[\\p{Script=${script}}\\p{Script=Inherited}\\p{Script=Common}]+$`, "u");
    for (const w of WORLDS) for (const name of [titleIn(w, lang), ...(hasChapters(w) ? w.beats.map((_, i) => nameIn(w, i, lang)) : [])]) expect(name).toMatch(own);
  });

  it("leaves no English between the tags of a screen", () => {
    const left = readdirSync(join(SRC, "components"))
      .filter((f) => f.endsWith(".tsx") && f !== "Phone.tsx")
      .flatMap((f) => [...readFileSync(join(SRC, "components", f), "utf8").matchAll(/>\s*([A-Z][a-z]+(?: [^<>{}=;()]*)?)\s*</g)].map((m) => `${f}: ${m[1].trim()}`));
    // Names stay as they are.
    expect(left.filter((s) => !/: WhatsApp$/.test(s))).toEqual([]);
  });

  it("puts names and numbers where the language wants them", async () => {
    await learn("hi-IN");
    const t = sayIn("hi-IN");
    expect(t("{n} minutes a day", { n: 5 })).toMatch(/5/);
    expect(lineIn("Told by Nani", t)).toMatch(/Nani/);
    expect(lineIn("Told by Nani", t)).not.toMatch(/Told/);
    expect(sayIn("en-IN")("{n} chapters", { n: 6 })).toBe("6 chapters");
    expect(t("Nobody has translated this")).toBe("Nobody has translated this");
  });
});
