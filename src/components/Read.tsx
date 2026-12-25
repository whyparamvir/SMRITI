"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { isBook, wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { titleIn } from "@/lib/translations";
import type { Beat } from "@/lib/types";
import { Orb } from "./Orb";

export function Read({ v, d }: { v: View; d: Director }) {
  return isBook(v.game.world!) ? <Book v={v} d={d} /> : <Line v={v} d={d} />;
}

const passage = (v: View, b: Beat) => v.lines[b.id]?.passage ?? b.passage;
const heading = (v: View) => titleIn(v.game.world!, v.demo ? "en-IN" : v.lang);

/** One line to each part of a story: grey while it waits, gold once it stands. */
const Marks = ({ v }: { v: View }) => (
  <ol className="marks" aria-hidden="true">
    {v.game.world!.beats.map((b) => (
      <li key={b.id} data-part={v.game.parts[b.id]} />
    ))}
  </ol>
);

/** A child's world: one passage at a time, beside its picture. */
function Line({ v, d }: { v: View; d: Director }) {
  const page = useRef<HTMLParagraphElement>(null);
  const world = v.game.world!;
  const beat = world.beats[v.game.step];
  const last = v.game.step === world.beats.length - 1;
  useEffect(() => {
    if (page.current) d.stage?.setPage(page.current.getBoundingClientRect());
  }, [beat.id, d]);
  return (
    <section className="read">
      <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>
      <p className="passage" ref={page} key={beat.id} lang={tagOf(passage(v, beat))}>
        {wordsOf(passage(v, beat)).map((w, i) => (
          <span key={i} style={{ animationDelay: `${(v.game.step ? 0 : 1400) + i * 85}ms` }}>
            {w}{" "}
          </span>
        ))}
      </p>
      {v.demo && !v.skipped && (
        <button disabled={v.moving} onClick={d.skipAhead}>
          Skip ahead
        </button>
      )}
      {!v.demo &&
        (v.auto ? (
          <button className="main" onClick={d.hold}>
            {v.held ? "Go on" : "Wait a moment"}
          </button>
        ) : (
          <button key={String(last)} className="main" data-late={last ? "" : undefined} disabled={v.moving} onClick={() => void d.next()}>
            {last ? "Close the book" : "Turn the page"}
          </button>
        ))}
      <Marks v={v} />
      {(v.notice || world.madeByAI) && (
        <p className="notice" role="status">
          {v.notice || world.note}
        </p>
      )}
    </section>
  );
}

/** A grown-up's book: a whole page. Words leave it as they are read, and become the picture beside it. */
function Book({ v, d }: { v: View; d: Director }) {
  const now = useRef<HTMLSpanElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const { step } = v.game;
  const pages = d.pages;
  const number = pages.findLastIndex((p) => p.from <= step);
  const page = pages[number];
  const last = number === pages.length - 1;
  const busy = v.reading || v.auto;

  // Words are set a little smaller where a long page meets a low window.
  useLayoutEffect(() => {
    const fit = () => {
      const el = sheet.current!;
      let size = 1;
      do el.style.fontSize = `${size}em`;
      while (el.scrollHeight > el.clientHeight + 1 && (size -= 0.03) > 0.7);
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [number, v.lines]);

  // The letters fly from the very word that is being read.
  useEffect(() => {
    if (now.current) d.stage?.setPage(now.current.getBoundingClientRect());
  }, [step, v.at, d]);

  return (
    <section className="page" data-reading={busy ? "" : undefined}>
      <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>
      <div className="text" key={number} ref={sheet} lang={tagOf(passage(v, page.beats[0]))}>
        {page.beats.map((b, i) => {
          const read = page.from + i < step ? Infinity : page.from + i > step ? 0 : v.at;
          return (
            <p key={b.id}>
              {wordsOf(passage(v, b)).map((w, n) => {
                const here = page.from + i === step && n === v.at;
                return (
                  <span key={n} ref={here ? now : undefined} data-read={n < read ? "" : undefined} data-now={busy && here ? "" : undefined} onClick={() => d.readTo(page.from + i, n + 1)}>
                    {w}{" "}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
      <div className="reader">
        {v.auto ? (
          <button className="main" onClick={d.hold}>
            {v.held ? "Go on" : "Wait a moment"}
          </button>
        ) : (
          <Orb on={v.reading} disabled={v.moving} start={() => void d.readMyself()} stop={() => void d.stopReading()} label="Read it aloud">
            {v.reading ? "I am with you. Keep reading." : v.at || step ? "Read on" : "Read it aloud"}
            <small>{v.notice || (v.reading ? "Every line you speak is painted" : "and your voice will paint it")}</small>
          </Orb>
        )}
        {!busy && (
          <div className="or">
            <button disabled={v.moving} onClick={() => void d.readToMe()}>
              Read it to me
            </button>
            <button disabled={v.moving} onClick={() => void d.next()}>
              {last ? "Close the book" : "Turn the page"}
            </button>
          </div>
        )}
      </div>
      <p className="folio" aria-label={`Page ${number + 1} of ${pages.length}`}>
        {number + 1} / {pages.length}
      </p>
    </section>
  );
}

/** On to the next pages of a long book, for someone who wants to know what happens. */
export function Onward({ v, d }: { v: View; d: Director }) {
  if (!v.game.world?.more) return null;
  if (v.notice) return <span className="notice">{v.notice}</span>;
  return (
    <button disabled={v.moving || v.thinking} onClick={() => void d.readOn()}>
      {v.thinking ? v.doing : "Read the next pages"}
    </button>
  );
}

/** The story is over and nothing was asked. The world stays whole for as long as the listener likes. */
export function Heard({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const end = world.beats[world.beats.length - 1];
  return (
    <section className="heard-out">
      {v.readByYou && !v.auto ? <h2>You read it all.</h2> : <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>}
      <p>{v.readByYou ? "Every word of it is in the picture now. Look at it for as long as you like. Then let it go, and paint it again from memory." : isBook(world) ? "Look at it for as long as you like. Then let it go, and paint it again from memory." : passage(v, end)}</p>
      {world.note && <p className="quiet">{world.note}</p>}
      <div className="row">
        <button className="main" disabled={v.moving} onClick={() => void d.next()}>
          Let it go
        </button>
        <Onward v={v} d={d} />
        <button disabled={v.moving} onClick={() => void d.again()}>
          {v.readByYou ? "Hear yourself read it" : "Hear it again"}
        </button>
      </div>
    </section>
  );
}

/** The last page comes apart in the reader's hands. */
export function Vanish({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const blown = (b: Beat) =>
    wordsOf(passage(v, b)).map((w, i) => (
      <span key={i} style={{ animationDelay: `${((i * 7) % 23) * 28}ms` }}>
        {w}{" "}
      </span>
    ));
  if (isBook(world))
    return (
      <section className="page vanish" aria-hidden="true">
        <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>
        <div className="text" lang={tagOf(passage(v, world.beats[0]))}>
          {d.pages.at(-1)!.beats.map((b) => (
            <p key={b.id}>{blown(b)}</p>
          ))}
        </div>
      </section>
    );
  const last = world.beats[world.beats.length - 1];
  return (
    <section className="read vanish" aria-hidden="true">
      <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>
      <p className="passage" lang={tagOf(passage(v, last))}>
        {blown(last)}
      </p>
      {/* They hold the page in its place while its words blow away. */}
      <button className="main">Close the book</button>
      <Marks v={v} />
    </section>
  );
}
