import { describe, expect, it } from "vitest";
import { haveRead, inARow, minutesToday, PACE, wasRead, weekOf, yearOf, type Resolution } from "@/lib/resolution";

const on = (day: number, hour = 20) => new Date(2027, 0, day, hour).getTime();
const NONE: Resolution = { minutes: 5, days: {} };
const read = (r: Resolution, minutes: number, now: number) => haveRead(r, minutes * PACE, now);

describe("a reading resolution", () => {
  it("fills the moon of the day as words are read", () => {
    const half = read(NONE, 2.5, on(6));
    expect(minutesToday(half, on(6))).toBe(2);
    expect(weekOf(half, on(6)).map((d) => d.share)).toEqual([0, 0, 0.5, 0, 0, 0, 0]);
    expect(weekOf(read(half, 9, on(6)), on(6))[2]).toMatchObject({ share: 1, today: true });
  });

  it("shows the week from Monday to Sunday, also on a Sunday", () => {
    const week = weekOf(NONE, on(10));
    expect(week.map((d) => d.date.getDate())).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(week[6].today).toBe(true);
  });

  it("counts full days in a row, and waits for today", () => {
    const three = [4, 5, 6].reduce((r, day) => read(r, 5, on(day)), NONE);
    expect(inARow(three, on(6))).toBe(3);
    expect(inARow(three, on(7))).toBe(3);
    expect(inARow(three, on(8))).toBe(0);
    expect(inARow(read(three, 1, on(7)), on(8))).toBe(0);
  });

  it("does not count a page that was turned faster than anybody reads", () => {
    expect(wasRead(60, 1500)).toBe(false);
    expect(wasRead(60, 12_000)).toBe(true);
  });

  it("is for the coming year when it is made in December", () => {
    expect(yearOf(new Date(2026, 11, 26).getTime())).toBe(2027);
    expect(yearOf(on(6))).toBe(2027);
  });
});
