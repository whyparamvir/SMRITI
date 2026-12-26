"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { nameIn } from "@/lib/chapters";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { sayIn } from "@/lib/say";
import { titleIn } from "@/lib/translations";
import type { Beat } from "@/lib/types";
import { Act } from "./Icon";
import { Notice } from "./Make";
import { LeaveNote, Margin } from "./Margin";
import { Orb } from "./Orb";
import { Said, Talk } from "./Talk";
import { Text } from "./Text";
import { today } from "./Week";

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

/** Read aloud, be read to, or turn the page. All three are always there: pressing one ends the other. */
function Reading({ v, d }: { v: View; d: Director }) {
  const last = v.game.step === v.game.world!.beats.length - 1;
  const t = sayIn(v.lang);
  if (v.demo) return <div className="acts">{!v.skipped && <Act name="next" label={t("Skip ahead")} disabled={v.moving} onClick={d.skipAhead} />}</div>;
  return (
    <div className="acts">
      <Orb on={v.reading} disabled={v.moving} start={() => void d.readMyself()} stop={() => void d.stopReading()} label={t(v.reading ? "Stop" : "Read aloud")}>
        {t(v.reading ? "Stop" : "Read aloud")}
      </Orb>
      {v.auto ? (
        <Act main name={v.held ? "play" : "pause"} label={t(v.held ? "Go on" : "Pause")} disabled={v.moving} onClick={d.hold} />
      ) : (
        <Act name="listen" label={t("Listen")} disabled={v.moving} onClick={() => void d.readToMe()} />
      )}
      <Act name={last ? "check" : "next"} label={t(last ? "The end" : "Next")} disabled={v.moving} onClick={() => void d.next()} />
    </div>
  );
}

/** Notes and answers stand beside the print, and under them what else can be done with this page. */
function Beside({ v, d }: { v: View; d: Director }) {
  if (v.demo) return null;
  return (
    <div className="beside">
      {v.talk ? <Said talk={v.talk} t={sayIn(v.lang)} /> : <Margin v={v} d={d} />}
      <div className="acts">
        <LeaveNote v={v} d={d} />
        <Talk plain v={v} d={d} />
      </div>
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
          <span aria-label={sayIn(v.lang)("Chapter {n} of {all}", { n: step + 1, all: world.beats.length })}>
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
  const t = sayIn(v.lang);
  if (v.notice) return <span className="notice">{t(v.notice)}</span>;
  return (
    <Act name="next" label={t(v.thinking ? "Painting" : "Next pages")} disabled={v.moving || v.thinking} onClick={() => void d.readOn()} />
  );
}

/** The story is over and nothing was asked. The picture stays whole for as long as anybody likes. */
export function Heard({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const t = sayIn(v.lang);
  return (
    <section className="heard-out">
      {v.readByYou && !v.auto ? <h2>{t("You read it all.")}</h2> : <h2 lang={tagOf(heading(v))}>{heading(v)}</h2>}
      {v.talk ? <Said talk={v.talk} t={t} /> : world.note && <p className="quiet">{t(world.note)}</p>}
      <p className="quiet">{today(v)}</p>
      <div className="acts">
        <Act main name="memory" label={t("Memorize")} disabled={v.moving} onClick={() => void d.letGo()} />
        <Act name="again" label={t(v.readByYou ? "Hear yourself" : "Again")} disabled={v.moving} onClick={() => void d.again()} />
        <Talk v={v} d={d} />
        <Onward v={v} d={d} />
      </div>
      {!world.more && v.notice && <p className="notice">{t(v.notice)}</p>}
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
