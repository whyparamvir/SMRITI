"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Director } from "@/engine/director";
import type { Spot } from "@/engine/stage";
import type { View } from "@/engine/view";
import { isBook, pagesOf, wordsOf } from "@/lib/follow";
import { FURTHEST_DAYS, nameOf } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { DAY, dueText, vitality } from "@/lib/review";
import { titleIn } from "@/lib/translations";
import { LANGS, type Lang, type World } from "@/lib/types";
import { FIRST_BOOK, WORLDS } from "@/lib/worlds";

export function Title({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const fading = memory && memory.due <= v.now;
  return (
    <section className="title">
      <h1>
        <span lang="sa">स्मृति</span>
        <small>SMRITI</small>
      </h1>
      <p className="line">In 2126, books don’t burn. They’re forgotten.</p>
      <p>
        {fading
          ? `“${world.title}” is fading. Tell it once more, and its colours will come back.`
          : "Read a story and it becomes a world made of letters. Forget it, and the world falls apart. Say what you remember, in your own language, and it comes back."}
      </p>
      {v.ready ? (
        <div className="row">
          <button className="main" onClick={d.enterSky} autoFocus>
            {fading ? "Bring it back" : "Enter"}
          </button>
          <button onClick={() => void d.watch()}>Watch it happen</button>
        </div>
      ) : (
        <p className="busy">Gathering the letters</p>
      )}
    </section>
  );
}

/** Words read aloud in a minute, without hurry. */
const PACE = 130;
/** What a reader wants to know before opening something: what it is, and how long it takes. */
function measure(world: World) {
  const passages = world.beats.map((b) => b.passage);
  const minutes = Math.max(1, Math.round(wordsOf(passages.join(" ")).length / PACE));
  const pages = isBook(world) ? pagesOf(world.beats, (b) => b.passage).length : 0;
  return [pages > 1 ? "A book" : world.kind === "science" ? "Science" : "A story", pages > 1 && `${pages} pages`, minutes === 1 ? "1 minute" : `${minutes} minutes`].filter(Boolean).join(", ");
}

/** One world, large, and all the others within reach on a shelf below it. Each is as bright as it is remembered. */
export function Sky({ v, d }: { v: View; d: Director }) {
  const sky = useRef<HTMLElement>(null);
  const [near, setNear] = useState(-1);
  /** Whether the shelf goes on, to the left and to the right. */
  const [more, setMore] = useState([false, false]);
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const life = vitality(memory, v.now + v.ahead * DAY);
  const title = titleIn(world, v.lang);
  const own = v.worlds.findIndex((w) => w.madeByAI);
  const shelves = [
    { name: "Stories", from: 0, to: FIRST_BOOK },
    { name: "Books", from: FIRST_BOOK, to: WORLDS.length },
    ...(own < 0 ? [] : [{ name: "Yours", from: own, to: v.worlds.length }]),
  ];

  /** The page is laid out by the browser, and the globes are hung in its empty places. */
  const hang = useCallback(
    (now: boolean) => {
      const row = sky.current!.querySelector(".rail")!;
      const rail = row.getBoundingClientRect();
      const spots: Spot[] = [];
      for (const e of sky.current!.querySelectorAll<HTMLElement>("[data-globe]")) {
        const r = e.getBoundingClientRect();
        const [x, y, i] = [r.left + r.width / 2, r.top + r.height / 2, Number(e.dataset.globe)];
        // Globes that are pushed off the end of the shelf close, and their names fade, before they reach its edge.
        const room = row.contains(e) ? Math.max(0, Math.min(1, (Math.min(x - rail.left, rail.right - x) / r.width) * 4 - 1)) : 1;
        if (e.parentElement!.matches(".globe")) e.parentElement!.style.opacity = String(room);
        if (e.matches(".globe[aria-current] i")) continue;
        spots[i] = { x, y, d: r.width * room * (i === near ? 1.14 : 1) };
      }
      d.stage?.hang(spots, now);
      const [left, right] = [row.scrollLeft > 4, row.scrollLeft < row.scrollWidth - row.clientWidth - 4];
      setMore((m) => (m[0] === left && m[1] === right ? m : [left, right]));
    },
    [d, near],
  );
  useLayoutEffect(() => hang(false), [hang, v.focus, v.worlds, v.lang]);
  useEffect(() => {
    const at = () => hang(true);
    addEventListener("resize", at);
    void document.fonts.ready.then(() => sky.current && hang(false));
    return () => removeEventListener("resize", at);
  }, [hang]);
  // The chosen world is always in view, also when the shelf grows or its arrows take up room.
  const arrows = more[0] || more[1];
  const shown = useRef(-1);
  useLayoutEffect(() => {
    const turned = shown.current >= 0 && shown.current !== v.focus;
    shown.current = v.focus;
    sky.current!.querySelector("[aria-current]")?.scrollIntoView({ behavior: turned ? "smooth" : "instant", block: "nearest", inline: "center" });
  }, [v.focus, v.worlds.length, arrows]);

  const globe = (i: number, name: string, press: () => void) => (
    <button
      key={i}
      className="globe"
      aria-current={i === v.focus || undefined}
      disabled={v.moving}
      onClick={press}
      onPointerEnter={() => setNear(i)}
      onPointerLeave={() => setNear(-1)}
    >
      <i data-globe={i} />
      <span lang={tagOf(name)}>{name}</span>
    </button>
  );
  const slide = (way: -1 | 1) =>
    arrows && (
      <button
        className="slide"
        aria-label={way < 0 ? "Earlier worlds" : "More worlds"}
        disabled={!more[way < 0 ? 0 : 1]}
        onClick={() => {
          const row = sky.current!.querySelector(".rail")!;
          row.scrollBy({ left: way * row.clientWidth * 0.8, behavior: "smooth" });
        }}
      >
        {way < 0 ? "‹" : "›"}
      </button>
    );
  return (
    <section className="sky" ref={sky}>
      <div className="world" key={world.id} aria-live="polite">
        <p className="quiet">{measure(world)}</p>
        <h2 lang={tagOf(title)} data-long={title.length > 34 ? "" : undefined}>
          <Fading text={title} life={life} />
        </h2>
        <p className="line" role="status">
          {v.notice || (memory ? dueText(memory, v.now, v.ahead) : world.subtitle)}
        </p>
        <div className="row">
          {memory && (
            <button className="main" disabled={v.moving} onClick={() => void d.open("recall")}>
              Remember it
            </button>
          )}
          <button className={memory ? "" : "main"} disabled={v.moving} onClick={() => void d.open("read")}>
            {memory ? "Read again" : "Read it"}
          </button>
          <button disabled={v.moving} onClick={() => void d.open("listen")}>
            Just listen
          </button>
          <button disabled={v.moving} onClick={() => d.sendStory(world)}>
            Send it
          </button>
          {world.madeByAI && (
            <button disabled={v.moving} onClick={() => void d.removeWorld(world.id)}>
              Let it go
            </button>
          )}
        </div>
      </div>
      <i className="chosen" data-globe={v.focus} />
      <nav className="shelf" aria-label="All worlds">
        {slide(-1)}
        <div className="rail" onScroll={() => hang(true)}>
          {shelves.map(({ name, from, to }) => (
            <div key={name} className="kind" role="group" aria-label={name}>
              <h3>{name}</h3>
              <div>{v.worlds.slice(from, to).map((w, i) => globe(from + i, titleIn(w, v.lang), () => d.look(from + i)))}</div>
            </div>
          ))}
        </div>
        {slide(1)}
        <div className="kind">
          <h3>&nbsp;</h3>
          <div>{globe(v.worlds.length, "Make your own", d.openMake)}</div>
        </div>
      </nav>
      <div className="foot">
        <p>
          {v.journal.readers.length > 1 ? (
            <>
              <select aria-label="Who is reading" value={v.journal.reader} onChange={(e) => d.choose(e.target.value)}>
                {v.journal.readers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {nameOf(r)}
                  </option>
                ))}
              </select>{" "}
              reads in{" "}
            </>
          ) : (
            "Read in "
          )}
          <select aria-label="Language" value={v.lang} onChange={(e) => d.setLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.own}
              </option>
            ))}
          </select>
          , told by{" "}
          <select aria-label="Who tells the stories" value={v.teller} onChange={(e) => (e.target.value === "back" ? void d.takeBackVoice() : d.setTeller(e.target.value as View["teller"]))}>
            <option value="bulbul">the storyteller</option>
            <option value="mine">your own voice</option>
            {v.lent && <option value="back">nobody, take my voice back</option>}
          </select>
        </p>
        {Object.keys(v.memories).length > 0 && (
          <label className="ahead">
            Look ahead
            <input type="range" min={0} max={FURTHEST_DAYS} value={v.ahead} onChange={(e) => d.lookAhead(Number(e.target.value))} />
            <output>{v.ahead === 0 ? "Today" : v.ahead === 1 ? "Tomorrow" : `In ${v.ahead} days`}</output>
          </label>
        )}
      </div>
    </section>
  );
}

const letters = new Intl.Segmenter("en", { granularity: "grapheme" });
/** A title loses its letters as its world is forgotten. */
function Fading({ text, life }: { text: string; life: number | undefined }) {
  if (life === undefined || life > 0.98) return text;
  return (
    <span role="img" aria-label={text}>
      {[...letters.segment(text)].map(({ segment, index }) => (
        <span key={index} style={{ opacity: Math.max(0.3, Math.min(1, 1 + (life * 1.25 - ((index * 7 + 3) % 11) / 11) * 4)) }}>
          {segment}
        </span>
      ))}
    </span>
  );
}
