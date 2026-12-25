"use client";

import type { CSSProperties } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { coverOf, type Look } from "@/lib/covers";
import { FURTHEST_DAYS } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { nextChapter, shareRead } from "@/lib/progress";
import { DAY, dueText, vitality } from "@/lib/review";
import { titleIn } from "@/lib/translations";
import type { World } from "@/lib/types";
import { FIRST_BOOK, WORLDS } from "@/lib/worlds";
import { Act, Icon } from "./Icon";

export function Title({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const fading = v.memories[world.id]?.due <= v.now;
  return (
    <section className="title">
      <h1>
        <span lang="sa">स्मृति</span>
        <small>SMRITI</small>
      </h1>
      <p className="line">Books you watch as you read.</p>
      <p>{fading ? `“${world.title}” is fading. Tell it once more.` : "Read one aloud, and every scene paints itself."}</p>
      {v.ready ? (
        <div className="acts">
          <Act main label={fading ? "Bring it back" : "Enter"} onClick={d.goHome} />
          <Act name="play" label="Watch it happen" onClick={() => void d.watch()} />
        </div>
      ) : (
        <p className="busy">Gathering the letters</p>
      )}
      {v.calm && (
        <p className="quiet">
          Your computer asks for less motion, so the pictures stay calm.{" "}
          <button className="link" onClick={d.toggleMotion}>
            Show all of it
          </button>
        </p>
      )}
    </section>
  );
}

/** The name of the world whose painting hangs behind the menu, and what can be done with it. */
export function Hero({ v, d, children }: { v: View; d: Director; children?: React.ReactNode }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const title = titleIn(world, v.lang);
  const begun = nextChapter(v.progress, world) > 0;
  const due = !!memory && memory.due <= v.now + v.ahead * DAY;
  return (
    <header className="hero" key={world.id} aria-live="polite">
      <h2 lang={tagOf(title)} data-long={title.length > 34 ? "" : undefined}>
        {title}
      </h2>
      <p className="line">{memory ? dueText(memory, v.now, v.ahead) : world.subtitle}</p>
      <div className="acts">
        {due && <Act main name="memory" label="Remember" disabled={v.moving} onClick={() => void d.recallIt()} />}
        <Act main={!due} name="read" label={begun ? "Continue" : "Read"} disabled={v.moving} onClick={() => void d.open("read")} />
        {children}
      </div>
    </header>
  );
}

/** The piece of the cover that shows one chapter, in the same shape as the whole. */
export function piece(src: string, [x, y, w]: Look): CSSProperties {
  const at = (middle: number, size: number) => `${Math.min(1, Math.max(0, (middle - size / 2) / (1 - size))) * 100}%`;
  return { backgroundImage: `url(${src})`, backgroundSize: `${100 / w}% auto`, backgroundPosition: `${at(x, w)} ${at(y, w)}` };
}

/** A page of the reader's own is a wide land with small people in it. Its cover shows where the story begins. */
const beginning = ([a, b = a]: Look[]): Look => [(a[0] + b[0]) / 2, a[1] - 0.04, 0.6];

/** A painted cover. It loses its colours as the world is forgotten, and a gold line shows how much has been read. */
function Card({ v, d, world }: { v: View; d: Director; world: World }) {
  const title = titleIn(world, v.lang);
  const cover = coverOf(world, v.covers);
  const share = shareRead(v.progress, world);
  const life = vitality(v.memories[world.id], v.now + v.ahead * DAY);
  return (
    <button className="card" disabled={v.moving} onClick={() => d.look(v.worlds.indexOf(world))} style={{ "--life": life ?? 1 } as CSSProperties}>
      <b style={cover && (world.scene === "page" && !world.picture ? piece(cover.src, beginning(cover.looks)) : { backgroundImage: `url(${cover.src})` })} />
      <span lang={tagOf(title)}>{title}</span>
      {share > 0 && <i style={{ width: `${share * 100}%` }} />}
      {life !== undefined && life <= 0 && <Icon name="memory" />}
    </button>
  );
}

const KEPT = "Keep going";
/** Covers beside each other. */
const ROW = 6;

/** One book large, and every other one below it, by kind. */
export function Home({ v, d }: { v: View; d: Director }) {
  const begun = v.worlds.filter((w) => v.memories[w.id] || (shareRead(v.progress, w) > 0 && shareRead(v.progress, w) < 1));
  const last = (w: World) => Math.max(v.progress[w.id]?.at ?? 0, v.memories[w.id]?.last ?? 0);
  const shelves = [
    { name: KEPT, worlds: begun.sort((a, b) => last(b) - last(a)) },
    { name: "Books", worlds: v.worlds.slice(FIRST_BOOK, WORLDS.length) },
    { name: "Yours", worlds: v.worlds.slice(WORLDS.length) },
    { name: "For school", worlds: v.worlds.slice(0, FIRST_BOOK) },
  ];
  return (
    <section className="home">
      <Hero v={v} d={d}>
        <Act name="chapters" label="Chapters" disabled={v.moving} onClick={() => d.look(v.focus)} />
      </Hero>
      <div className="shelves">
        {shelves.map(({ name, worlds }) => {
          const make = name === "Yours";
          if (!worlds.length && !make) return null;
          const wide = name === KEPT ? ROW : Math.min(ROW, worlds.length + (make ? 2 : 0));
          return (
            <section key={name} aria-label={name} style={{ "--n": wide } as CSSProperties}>
              <header>
                <h3>{name}</h3>
                {name === KEPT && Object.keys(v.memories).length > 0 && (
                  <label className="ahead">
                    <Icon name="ahead" />
                    <input type="range" aria-label="Look ahead, in days" min={0} max={FURTHEST_DAYS} value={v.ahead} onChange={(e) => d.lookAhead(Number(e.target.value))} />
                    <output>{v.ahead === 0 ? "Today" : v.ahead === 1 ? "Tomorrow" : `In ${v.ahead} days`}</output>
                  </label>
                )}
              </header>
              <div className="covers">
                {worlds.map((w) => (
                  <Card key={w.id} v={v} d={d} world={w} />
                ))}
                {make && (
                  <>
                    <button className="card make-one" disabled={v.moving} onClick={d.openLibrary}>
                      <Icon name="search" />
                      <span>Any other classic</span>
                    </button>
                    <button className="card make-one" disabled={v.moving} onClick={d.openMake}>
                      <Icon name="plus" />
                      <span>Make your own</span>
                    </button>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
