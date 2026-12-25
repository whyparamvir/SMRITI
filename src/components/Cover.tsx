"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { chapterIn } from "@/lib/chapters";
import { coverOf, type Look } from "@/lib/covers";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { isDone, nextChapter, shareRead } from "@/lib/progress";
import { TOLD, type Told } from "@/lib/translations";
import type { Lang, World } from "@/lib/types";
import { Hero } from "./Home";
import { Act, Icon } from "./Icon";

/** Words read aloud in a minute, without hurry. */
const PACE = 130;
const minutes = (w: World) => Math.max(1, Math.round(wordsOf(w.beats.map((b) => b.passage).join(" ")).length / PACE));

/** The piece of the cover that shows one chapter, in the same shape as the whole. */
function piece(src: string, [x, y, w]: Look): CSSProperties {
  const at = (middle: number, size: number) => `${Math.min(1, Math.max(0, (middle - size / 2) / (1 - size))) * 100}%`;
  return { backgroundImage: `url(${src})`, backgroundSize: `${100 / w}% auto`, backgroundPosition: `${at(x, w)} ${at(y, w)}` };
}

/** A book, taken from its shelf: what can be done with it, and its chapters. */
export function Cover({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const cover = coverOf(world, v.covers);
  const texts = useTexts(world, v.lang);
  const begun = shareRead(v.progress, world) > 0;
  const read = world.beats.some((b) => isDone(v.progress, world.id, b.id)) || !!v.memories[world.id];
  return (
    <section className="cover">
      <Hero v={v} d={d}>
        <Act name="listen" label="Listen" disabled={v.moving} onClick={() => void d.open("listen")} />
        <Act name="share" label="Share" disabled={v.moving} onClick={() => d.sendStory(world)} />
        <Act name="memory" label="Memorize" disabled={v.moving || !read} onClick={() => void d.recallIt()} />
        {world.madeByAI && <Act quiet name="remove" label="Remove" disabled={v.moving} onClick={() => d.removeWorld(world.id)} />}
      </Hero>
      <div className="shelves">
        <h3>
          {world.beats.length} chapters <small>{minutes(world) === 1 ? "1 minute" : `${minutes(world)} minutes`}</small>
        </h3>
        <ol className="chapters">
          {world.beats.map((b, i) => {
            const name = chapterIn(world, i, v.lang);
            const text = texts[b.id];
            const done = isDone(v.progress, world.id, b.id);
            const here = begun && i === nextChapter(v.progress, world);
            return (
              <li key={b.id} data-done={done ? "" : undefined} data-here={here ? "" : undefined}>
                <small>{done ? <Icon name="check" /> : i + 1}</small>
                <b style={cover && piece(cover.src, cover.looks[i])}>
                  <Icon name="play" />
                </b>
                <div>
                  <h4 lang={tagOf(name)}>{name}</h4>
                  {text && <p lang={tagOf(text)}>{text}</p>}
                </div>
                <Act name="read" label={here ? "Continue" : done ? "Read again" : "Read"} disabled={v.moving} onClick={() => void d.open("read", i)} />
                <Act name="memory" label="Memorize" disabled={v.moving} onClick={() => void d.recallIt(b.id)} />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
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
  const own = lang === "en-IN" || world.madeByAI;
  return Object.fromEntries(world.beats.map((b) => [b.id, own ? b.passage : told?.lang === lang ? (told.told[world.id]?.[b.id]?.[0] ?? "") : ""]));
}
