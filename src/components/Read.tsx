"use client";

import type { Director } from "@/engine/director";
import { aside, type View } from "@/engine/view";
import { nameIn } from "@/lib/chapters";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { titleIn } from "@/lib/translations";
import type { Beat } from "@/lib/types";
import { Act } from "./Icon";
import { Notice } from "./Make";
import { Margin, Noting } from "./Margin";
import { Orb } from "./Orb";
import { Said, Talking, whom } from "./Talk";
import { Text } from "./Text";

const passage = (v: View, b: Beat) => v.lines[b.id]?.passage ?? b.passage;
const heading = (v: View) => titleIn(v.game.world!, v.demo ? "en-IN" : v.lang);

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
  if (v.demo) return <div className="acts">{!v.skipped && <Act name="next" label="Skip ahead" disabled={v.moving} onClick={d.skipAhead} />}</div>;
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

const Hold = ({ v, d }: { v: View; d: Director }) => <Act main name={v.held ? "play" : "pause"} label={v.held ? "Go on" : "Pause"} onClick={d.hold} />;

/** Notes and answers stand beside the print, and under them what else can be done with this page. */
function Beside({ v, d }: { v: View; d: Director }) {
  if (v.demo) return null;
  return (
    <div className="beside">
      {v.talk ? <Said v={v} /> : <Margin v={v} d={d} />}
      {!v.reading && !v.auto && !aside(v) && (
        <div className="acts">
          <Act plain name="pen" label="Leave a note" disabled={v.moving} onClick={() => void d.startNote()} />
          {v.canTalk && <Act plain name="chat" label={whom(v)} disabled={v.moving} onClick={() => void d.startTalk()} />}
        </div>
      )}
    </div>
  );
}

/** Passages of fewer words than this are set in larger letters, if the whole book is made of them. */
const SHORT = 45;

/** A chapter on its page. The picture beside it changes with every word that is read. */
export function Read({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const { step } = v.game;
  const text = passage(v, world.beats[step]);
  const name = nameIn(world, step, v.demo ? "en-IN" : v.lang);
  return (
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
      <Text key={step} text={text} large={world.beats.every((b) => wordsOf(passage(v, b)).length < SHORT)}>
        <Words v={v} d={d} text={text} />
      </Text>
      <Beside v={v} d={d} />
      <Reading v={v} d={d} />
      <Notice v={v} />
    </section>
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
