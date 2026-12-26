"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { hasChapters, nameIn } from "@/lib/chapters";
import { coverOf } from "@/lib/covers";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { isDone, nextChapter, shareRead } from "@/lib/progress";
import { PACE } from "@/lib/resolution";
import { DAY, dueText } from "@/lib/review";
import { lineIn, sayIn } from "@/lib/say";
import { titleIn, TOLD, type Told } from "@/lib/translations";
import type { Lang, World } from "@/lib/types";
import { piece } from "./Home";
import { Act, Icon } from "./Icon";

const minutes = (w: World) => Math.max(1, Math.round(wordsOf(w.beats.map((b) => b.passage).join(" ")).length / PACE));

/** The name of the book whose painting hangs behind, and what can be done with it. */
function Hero({ v, d, children }: { v: View; d: Director; children?: ReactNode }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const title = titleIn(world, v.lang);
  const begun = nextChapter(v.progress, world) > 0;
  const due = !!memory && memory.due <= v.now + v.ahead * DAY;
  const t = sayIn(v.lang);
  return (
    <header className="hero" key={world.id} aria-live="polite">
      <h2 lang={tagOf(title)} data-long={title.length > 34 ? "" : undefined}>
        {title}
      </h2>
      <p className="line">
        {memory ? dueText(t, memory, v.now, v.ahead) : lineIn(world.subtitle, t)} <small>{minutes(world) === 1 ? t("1 minute") : t("{n} minutes", { n: minutes(world) })}</small>
      </p>
      <div className="acts">
        {due && <Act main name="memory" label={t("Remember")} disabled={v.moving} onClick={() => void d.recallIt()} />}
        <Act main={!due} name="read" label={t(begun ? "Continue" : "Read")} disabled={v.moving} onClick={() => void d.open("read")} />
        {children}
      </div>
    </header>
  );
}

/** A book, taken from its shelf: what can be done with it, and its chapters, if it has any. */
export function Cover({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const t = sayIn(v.lang);
  const read = world.beats.some((b) => isDone(v.progress, world.id, b.id)) || !!v.memories[world.id];
  return (
    <section className="cover" data-whole={hasChapters(world) ? undefined : world.picture ? "drawing" : ""}>
      <Hero v={v} d={d}>
        <Act name="listen" label={t("Listen")} disabled={v.moving} onClick={() => void d.open("listen")} />
        <Act name="share" label={t("Share")} disabled={v.moving} onClick={() => d.sendStory(world)} />
        <Act name="memory" label={t("Memorize")} disabled={v.moving || !read} onClick={() => void d.recallIt()} />
        {world.madeByAI && <Act quiet name="remove" label={t("Remove")} disabled={v.moving} onClick={() => d.removeWorld(world.id)} />}
      </Hero>
      {hasChapters(world) && <Chapters v={v} d={d} world={world} />}
    </section>
  );
}

function Chapters({ v, d, world }: { v: View; d: Director; world: World }) {
  const cover = coverOf(world, v.covers);
  const texts = useTexts(world, v.lang);
  const t = sayIn(v.lang);
  const begun = shareRead(v.progress, world) > 0;
  return (
    <div className="shelves">
      <h3>{t("{n} chapters", { n: world.beats.length })}</h3>
      <ol className="chapters">
        {world.beats.map((b, i) => {
          const name = nameIn(world, i, v.lang)!;
          const done = isDone(v.progress, world.id, b.id);
          const here = begun && i === nextChapter(v.progress, world);
          return (
            <li key={b.id} data-done={done ? "" : undefined} aria-current={here ? "step" : undefined}>
              <small>{done ? <Icon name="check" /> : i + 1}</small>
              <b style={cover && piece(cover.src, cover.looks[i])}>
                <Icon name="play" />
              </b>
              <div>
                <h4 lang={tagOf(name)}>
                  <button disabled={v.moving} onClick={() => void d.open("read", i)}>
                    {name}
                  </button>
                </h4>
                {texts[b.id] && <p lang={tagOf(texts[b.id])}>{texts[b.id]}</p>}
              </div>
              <Act plain name="memory" label={t("Memorize")} disabled={v.moving} onClick={() => void d.recallIt(b.id)} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** What each chapter says, in the reader's language, if that is at hand. */
function useTexts(world: World, lang: Lang): Record<string, string> {
  const [told, setTold] = useState<{ lang: Lang; told: Told } | null>(null);
  useEffect(() => {
    let late = false;
    void TOLD[lang]?.().then((m) => !late && setTold({ lang, told: m.told }));
    return () => void (late = true);
  }, [lang]);
  return Object.fromEntries(world.beats.map((b) => [b.id, lang === "en-IN" ? b.passage : told?.lang === lang ? (told.told[world.id]?.[b.id]?.[0] ?? "") : ""]));
}
