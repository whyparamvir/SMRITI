"use client";

import type { CSSProperties } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { chapterIn } from "@/lib/chapters";
import { coverOf, type Look } from "@/lib/covers";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { isDone } from "@/lib/progress";
import type { World } from "@/lib/types";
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
  const read = world.beats.some((b) => isDone(v.progress, world.id, b.id)) || !!v.memories[world.id];
  return (
    <section className="cover">
      <Hero v={v} d={d}>
        <Act name="listen" label="Listen" disabled={v.moving} onClick={() => void d.open("listen")} />
        <Act name="share" label="Share" disabled={v.moving} onClick={() => d.sendStory(world)} />
        <Act name="memory" label="Memory" disabled={v.moving || !read} onClick={() => void d.recallIt()} />
        {world.madeByAI && <Act quiet name="remove" label="Remove" disabled={v.moving} onClick={() => d.removeWorld(world.id)} />}
      </Hero>
      <h3>
        {world.beats.length} chapters <small>{minutes(world) === 1 ? "1 minute" : `${minutes(world)} minutes`}</small>
      </h3>
      <ol className="covers">
        {world.beats.map((b, i) => {
          const name = chapterIn(world, i, v.lang);
          const done = isDone(v.progress, world.id, b.id);
          return (
            <li key={b.id}>
              <button className="card chapter" data-done={done ? "" : undefined} disabled={v.moving} onClick={() => void d.open("read", i)}>
                <b style={cover && piece(cover.src, cover.looks[i])} />
                <span lang={tagOf(name)}>
                  <small>{done ? <Icon name="check" /> : i + 1}</small>
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
