"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Director } from "@/engine/director";
import { SHELVES, type Shelf, type View } from "@/engine/view";
import { coverOf, type Look } from "@/lib/covers";
import { FURTHEST_DAYS } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { shareRead } from "@/lib/progress";
import { DAY, vitality } from "@/lib/review";
import { sayIn } from "@/lib/say";
import { titleIn } from "@/lib/translations";
import type { World } from "@/lib/types";
import { FIRST_BOOK, WORLDS } from "@/lib/worlds";
import { Act, Icon, type IconName } from "./Icon";
import { WAYS } from "./Make";
import { Week } from "./Week";

/** The code, and what each part of it does. */
export const SOURCE = "https://github.com/whyparamvir/SMRITI#readme";

export function Title({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const fading = v.memories[world.id]?.due <= v.now;
  const t = sayIn(v.lang);
  return (
    <section className="title">
      <h1>
        <span lang="sa">स्मृति</span>
        <small>SMRITI</small>
      </h1>
      <p className="line">{t("Books you watch as you read.")}</p>
      <p>{fading ? t("“{title}” is fading. Tell it once more.", { title: titleIn(world, v.lang) }) : t("Read a classic aloud, or bring your own book, and every scene paints itself.")}</p>
      <div className="acts" inert={!v.ready}>
        <Act main label={t(fading ? "Bring it back" : "Enter")} onClick={d.begin} />
        <Act name="play" label={t("Watch it happen")} onClick={() => void d.watch()} />
      </div>
      <p className="quiet made">
        {t("Made with Sarvam AI.")}{" "}
        <a className="link" href={SOURCE}>
          {t("See how it works")}
        </a>
      </p>
      {v.still && <p className="quiet">{t("This browser cannot move paintings, so the pictures stand still. Everything else works.")}</p>}
      {v.calm && !v.still && (
        <p className="quiet">
          {t("Your computer asks for less motion, so the pictures stay calm.")}{" "}
          <button className="link" onClick={d.toggleMotion}>
            {t("Show all of it")}
          </button>
        </p>
      )}
    </section>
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

/** Covers beside each other. */
const ROW = 6;

/** Something to do that stands among the covers. The last one in a list is as wide as it takes to fill the row. */
function Door({ label, about, wide = 1, disabled, onClick, children }: { label: string; about: string; wide?: number; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button className="card door" disabled={disabled} onClick={onClick} style={{ gridColumn: `span ${wide}` }}>
      <strong>{children}</strong>
      <span>{label}</span>
      <p>{about}</p>
    </button>
  );
}

/** What the page of every book can do. */
const EVERY: { icon: IconName; name: string; about: string }[] = [
  { icon: "mic", name: "Read aloud", about: "The picture paints itself as you speak." },
  { icon: "listen", name: "Listen", about: "Be read to, in eleven languages." },
  { icon: "chat", name: "Talk", about: "Ask the characters anything. They answer." },
  { icon: "pen", name: "Leave a note", about: "Say it, and it is written in the margin." },
  { icon: "memory", name: "Memorize", about: "Tell it back, and the picture returns." },
  { icon: "share", name: "Share", about: "Send a book to your family or your class." },
];

/** Every book, closed. All of them stand in one even block, each of them once: first what is new, then what was read last. */
export function Home({ v, d }: { v: View; d: Director }) {
  const last = (w: World) => Math.max(v.progress[w.id]?.at ?? 0, v.memories[w.id]?.last ?? 0) || (w.madeByAI ? Number.MAX_SAFE_INTEGER : 0);
  const own = v.worlds.slice(WORLDS.length).reverse();
  const kinds: Record<Exclude<Shelf, "All">, World[]> = {
    Classics: [...WORLDS.slice(FIRST_BOOK), ...own.filter((w) => w.classic)],
    "For school": WORLDS.slice(0, FIRST_BOOK),
    Yours: own.filter((w) => !w.classic),
  };
  const books = v.shelf === "All" ? SHELVES.slice(1).flatMap((s) => kinds[s as keyof typeof kinds]) : kinds[v.shelf];
  const find = v.shelf === "All" || v.shelf === "Classics";
  const make = v.shelf !== "Classics";
  const left = ROW - ((books.length + (find && make ? 1 : 0)) % ROW);
  const t = sayIn(v.lang);
  return (
    <section className="home">
      <h2>{t("What will you read?")}</h2>
      <header>
        <div role="group" aria-label={t("Which books")}>
          {SHELVES.map((s) => (
            <button key={s} aria-pressed={s === v.shelf} onClick={() => d.arrange(s)}>
              {t(s)}
            </button>
          ))}
        </div>
      </header>
      <Week v={v} d={d} />
      <div className="covers" key={v.shelf}>
        {books
          .sort((a, b) => last(b) - last(a))
          .map((w) => (
            <Card key={w.id} v={v} d={d} world={w} />
          ))}
        {find && (
          <Door label={t("Find any classic")} about={t("Describe the story you want, and get a real book.")} wide={make ? 1 : left} disabled={v.moving} onClick={d.openLibrary}>
            <Icon name="search" />
          </Door>
        )}
        {make && (
          <Door label={t("Make your own book")} about={t("Your story, your PDF or your voice becomes a painted book.")} wide={left} disabled={v.moving} onClick={d.openMake}>
            {WAYS.map(({ name, icon }) => (
              <small key={name}>
                <Icon name={icon} />
                <em>{t(name)}</em>
              </small>
            ))}
          </Door>
        )}
      </div>
      <section className="every">
        <h3>{t("In every book")}</h3>
        {Object.keys(v.memories).length > 0 && (
          <label className="ahead">
            <Icon name="ahead" />
            <input type="range" aria-label={t("Look ahead, in days")} min={0} max={FURTHEST_DAYS} value={v.ahead} onChange={(e) => d.lookAhead(Number(e.target.value))} />
            <output>{v.ahead === 0 ? t("Today") : v.ahead === 1 ? t("Tomorrow") : t("In {n} days", { n: v.ahead })}</output>
          </label>
        )}
        <ul>
          {EVERY.filter((e) => e.icon !== "chat" || v.canTalk).map(({ icon, name, about }) => (
            <li key={name}>
              <Icon name={icon} />
              <strong>{t(name)}</strong>
              <p>{t(about)}</p>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
