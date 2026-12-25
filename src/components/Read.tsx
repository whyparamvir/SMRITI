"use client";

import { useLayoutEffect, useRef } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { nameIn } from "@/lib/chapters";
import { isBook, wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { titleIn } from "@/lib/translations";
import type { Beat } from "@/lib/types";
import { Act } from "./Icon";
import { Notice } from "./Make";
import { Margin, Noting, Pen } from "./Margin";
import { Orb } from "./Orb";
import { Ask, Said, Talking, whom } from "./Talk";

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

/** The words of a passage. Those that were read grow pale. Pressing one reads as far as that. */
function Words({ v, d, text }: { v: View; d: Director; text: string }) {
  const { step } = v.game;
  const busy = v.reading || v.auto;
  return wordsOf(text).map((w, n) => (
    <span key={n} data-word="" data-read={n < v.at ? "" : undefined} data-now={busy && n === v.at ? "" : undefined} onClick={() => d.readTo(step, n + 1)}>
      {w}{" "}
    </span>
  ));
}

/** Read aloud, be read to, or turn the page. */
function Reading({ v, d }: { v: View; d: Director }) {
  const last = v.game.step === v.game.world!.beats.length - 1;
  const busy = v.reading || v.auto;
  if (v.noting !== "no") return <Noting v={v} d={d} />;
  if (v.talk) return <Talking v={v} d={d} />;
  if (v.demo)
    return v.skipped ? null : <Act name="next" label="Skip ahead" disabled={v.moving} onClick={d.skipAhead} />;
  return (
    <div className="acts">
      {v.auto ? (
        <Hold v={v} d={d} />
      ) : (
        <Orb on={v.reading} disabled={v.moving} start={() => void d.readMyself()} stop={() => void d.stopReading()} label="Read aloud">
          {v.reading ? "Listening" : "Read aloud"}
        </Orb>
      )}
      {!busy && <Act name="listen" label="Listen" disabled={v.moving} onClick={() => void d.readToMe()} />}
      {!busy && <Act name={last ? "check" : "next"} label={last ? "The end" : "Next"} disabled={v.moving} onClick={() => void d.next()} />}
    </div>
  );
}

/** A child's world: one passage at a time, beside its picture. */
function Line({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const text = passage(v, world.beats[v.game.step]);
  return (
    <>
      <section className="read">
        <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>
        <p className="passage" key={v.game.step} lang={tagOf(text)}>
          <Words v={v} d={d} text={text} />
          <Pen v={v} d={d} />
          <Ask v={v} d={d} />
        </p>
        {v.talk ? <Said v={v} /> : <Margin v={v} d={d} />}
        <Reading v={v} d={d} />
        <Marks v={v} />
        {(v.notice || world.madeByAI) && (
          <p className="notice" role="status">
            {v.notice || world.note}
          </p>
        )}
      </section>
    </>
  );
}

const Hold = ({ v, d }: { v: View; d: Director }) => <Act main name={v.held ? "play" : "pause"} label={v.held ? "Go on" : "Pause"} onClick={d.hold} />;

/** A grown-up's book: a chapter on its page. The picture beside it changes with every word that is read. */
function Book({ v, d }: { v: View; d: Director }) {
  const sheet = useRef<HTMLDivElement>(null);
  const world = v.game.world!;
  const { step } = v.game;
  const beat = world.beats[step];
  const text = passage(v, beat);
  const name = nameIn(world, step, v.demo ? "en-IN" : v.lang);

  // The words are as large as the page allows.
  useLayoutEffect(() => {
    const fit = () => {
      const el = sheet.current!;
      let size = 1.45;
      do el.style.fontSize = `${size}em`;
      while (el.scrollHeight > el.clientHeight + 1 && (size -= 0.03) > 0.7);
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [step, v.lines, v.notes, v.talk?.said]);

  return (
    <>
      <section className="page">
        <header>
          <p>
            {name && <span lang={tagOf(heading(v))}>{heading(v)}</span>}
            <span aria-label={`Chapter ${step + 1} of ${world.beats.length}`}>
              {step + 1} / {world.beats.length}
            </span>
          </p>
          <h2 key={step} lang={tagOf(name ?? heading(v))}>
            {name ?? heading(v)}
          </h2>
        </header>
        <div className="text" key={step} ref={sheet} lang={tagOf(text)}>
          <Words v={v} d={d} text={text} />
          <Pen v={v} d={d} />
          <Ask v={v} d={d} />
        </div>
        {v.talk ? <Said v={v} /> : <Margin v={v} d={d} />}
        <Reading v={v} d={d} />
        <Notice v={v} />
      </section>
    </>
  );
}

/** On to the next pages of a long book, for someone who wants to know what happens. */
export function Onward({ v, d }: { v: View; d: Director }) {
  if (!v.game.world?.more) return null;
  if (v.notice) return <span className="notice">{v.notice}</span>;
  return (
    <Act name="next" label={v.thinking ? "Painting" : "Next pages"} disabled={v.moving || v.thinking} onClick={() => void d.readOn()} />
  );
}

/** The story is over and nothing was asked. The picture stays whole for as long as anybody likes. */
export function Heard({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  if (v.talk)
    return (
      <section className="heard-out">
        <Said v={v} />
        <Talking v={v} d={d} />
      </section>
    );
  return (
    <section className="heard-out">
      {v.readByYou && !v.auto ? <h2>You read it all.</h2> : <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>}
      {world.note && <p className="quiet">{world.note}</p>}
      <div className="acts">
        <Act main name="memory" label="Memorize" disabled={v.moving} onClick={() => void d.letGo()} />
        <Act name="again" label={v.readByYou ? "Hear yourself" : "Again"} disabled={v.moving} onClick={() => void d.again()} />
        {v.canTalk && <Act name="chat" label={whom(v)} disabled={v.moving} onClick={() => void d.startTalk()} />}
        <Onward v={v} d={d} />
      </div>
      {!world.more && v.notice && <p className="notice">{v.notice}</p>}
    </section>
  );
}

/** The book comes apart before the reader's eyes, beginning with its name. */
export const Vanish = ({ v }: { v: View }) => (
  <section className="heard-out vanish" aria-hidden="true">
    <h2 lang={tagOf(heading(v))}>
      {wordsOf(heading(v)).map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * 140}ms` }}>
          {w}{" "}
        </span>
      ))}
    </h2>
  </section>
);
