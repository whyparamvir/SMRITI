import { describe, expect, it } from "vitest";
import { Pace } from "@/lib/pace";

/** Plays a reader who speaks `rate` words a second while `speaks(t)`, heard `late` seconds later, every 1.5 seconds. */
function read(o: { rate: number; seconds: number; total?: number; walls?: number[]; late?: number; speaks?: (t: number) => boolean; deaf?: boolean; hears?: (words: number) => number }) {
  const total = o.total ?? 200;
  const pace = new Pace(0, total, o.walls ?? [total]);
  const speaks = o.speaks ?? (() => true);
  const rows: { t: number; said: number; shown: number }[] = [];
  const coming: { at: number; words: number; saidAt: number }[] = [];
  let said = 0;
  for (let ms = 0; ms <= o.seconds * 1000; ms += 40) {
    const t = ms / 1000;
    if (speaks(t)) said = Math.min(total, said + o.rate * 0.04);
    // Speech dips between its syllables. A hum does not.
    pace.level(speaks(t) && ms % 600 > 80 ? 0.4 : 0.01, ms);
    if (ms % 1520 === 0 && ms && !o.deaf) coming.push({ at: ms + (o.late ?? 1) * 1000, words: (o.hears ?? Math.floor)(said), saidAt: ms });
    while (coming.length && coming[0].at <= ms) {
      const { words, saidAt } = coming.shift()!;
      pace.heard(words, saidAt);
    }
    if (ms % 120 === 0) rows.push({ t, said, shown: pace.step(ms) });
  }
  return { rows, ahead: Math.max(...rows.map((r) => r.shown - r.said)), behind: Math.max(...rows.slice(40).map((r) => r.said - r.shown)), last: rows.at(-1)! };
}

describe("the painting keeps the reader's own pace", () => {
  it("starts with the voice, but goes only a few words before it has understood any", () => {
    const { rows, last } = read({ rate: 2.5, seconds: 12, deaf: true });
    expect(rows.find((r) => r.shown > 0)!.t).toBeLessThan(1.2);
    expect(last.shown).toBe(3);
    expect(read({ rate: 2.5, seconds: 12, deaf: true, speaks: () => false }).last.shown).toBe(0);
  });
  it.each([0.6, 1.2, 2.5, 4])("stays with someone who reads %f words a second", (rate) => {
    const { ahead, behind } = read({ rate, seconds: 40 });
    expect(ahead).toBeLessThanOrEqual(2);
    expect(behind).toBeLessThanOrEqual(5);
  });
  it("waits while the reader pauses, and goes on with them", () => {
    const { rows, last } = read({ rate: 2.5, seconds: 40, speaks: (t) => t < 10 || t > 25 });
    const quiet = rows.filter((r) => r.t > 13 && r.t < 25).map((r) => r.shown);
    expect(new Set(quiet).size).toBe(1);
    expect(quiet[0]).toBeLessThanOrEqual(27);
    expect(last.said - last.shown).toBeLessThanOrEqual(5);
  });
  it("does not paint while someone talks about something else", () => {
    const { last } = read({ rate: 2.5, seconds: 30, hears: (w) => Math.min(20, Math.floor(w)) });
    expect(last.shown).toBeLessThanOrEqual(26);
  });
  it("never turns a page before its last word was heard", () => {
    const { rows } = read({ rate: 2.5, seconds: 20, total: 80, walls: [30, 80] });
    const turned = rows.find((r) => r.shown >= 30)!;
    expect(turned.said).toBeGreaterThanOrEqual(30);
  });
  it("turns the page when only its last words were lost to a falling voice", () => {
    const { last } = read({ rate: 2.5, seconds: 20, total: 30, walls: [30], speaks: (t) => t < 12, hears: (w) => Math.min(28, Math.floor(w)) });
    expect(last.shown).toBe(30);
  });
  it("does not take the hum of a room for a voice", () => {
    const pace = new Pace(0, 100, [100]);
    for (let ms = 0; ms < 20_000; ms += 40) pace.level(ms > 15_000 && ms < 17_000 && ms % 600 > 80 ? 0.5 : 0.09, ms);
    pace.heard(5, 17_000);
    const then = pace.step(17_100);
    for (let ms = 17_100; ms < 25_000; ms += 40) pace.level(0.09, ms);
    let now = then;
    for (let i = 0; i < 20; i++) now = pace.step(25_000 + i * 120);
    expect(now).toBeLessThanOrEqual(6);
  });
  it("goes where the reader points", () => {
    const pace = new Pace(0, 100, [100]);
    pace.move(40, 0);
    expect(pace.step(0)).toBe(40);
    pace.move(12, 200);
    expect(pace.step(200)).toBe(12);
  });
});
