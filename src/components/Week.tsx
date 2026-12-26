"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { GOALS, inARow, minutesToday, weekOf, yearOf } from "@/lib/resolution";
import { sayIn } from "@/lib/say";
import type { Lang } from "@/lib/types";

const R = 9;
/** The part of a waxing moon that is lit. */
const lit = (share: number) => (share >= 1 ? `M0 ${-R}A${R} ${R} 0 1 1 0 ${R}A${R} ${R} 0 1 1 0 ${-R}` : `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${(R * Math.abs(1 - 2 * share)).toFixed(2)} ${R} 0 0 ${share < 0.5 ? 0 : 1} 0 ${-R}`);

/** Chrome knows no weekdays in these two languages. */
const DAYS: Partial<Record<Lang, string[]>> = {
  "pa-IN": ["ਐ", "ਸੋ", "ਮੰ", "ਬੁੱ", "ਵੀ", "ਸ਼ੁੱ", "ਸ਼"],
  "od-IN": ["ର", "ସୋ", "ମ", "ବୁ", "ଗୁ", "ଶୁ", "ଶ"],
};

/** How today stands, in one line. */
export function today({ resolution: r, now, lang }: Pick<View, "resolution" | "now" | "lang">): string {
  const t = sayIn(lang);
  const row = inARow(r, now);
  const done = minutesToday(r, now);
  if (done >= r.minutes) return row > 1 ? t("Done for today. {n} days in a row", { n: row }) : t("Done for today. The moon is full");
  return t("{n} of {all} minutes today", { n: done, all: r.minutes });
}

/** A resolution to read, as seven moons. Each of them fills while that day's minutes are read. */
export function Week({ v, d }: { v: View; d: Director }) {
  const t = sayIn(v.lang);
  return (
    <aside className="week">
      <label>
        {t("My resolution for {year}", { year: yearOf(v.now) })}
        <select value={v.resolution.minutes} onChange={(e) => d.resolve(Number(e.target.value))}>
          {GOALS.map((m) => (
            <option key={m} value={m}>
              {t("{n} minutes a day", { n: m })}
            </option>
          ))}
        </select>
      </label>
      <ol>
        {weekOf(v.resolution, v.now).map(({ date, share, today }) => (
          <li key={date.getTime()} aria-current={today ? "date" : undefined} data-full={share >= 1 ? "" : undefined}>
            <svg viewBox="-10 -10 20 20" aria-hidden="true">
              <circle r={R} />
              {share > 0 && <path d={lit(share)} />}
            </svg>
            <small>{DAYS[v.lang]?.[date.getDay()] ?? date.toLocaleDateString(v.lang, { weekday: "narrow" })}</small>
          </li>
        ))}
      </ol>
      <p role="status">{today(v)}</p>
    </aside>
  );
}
