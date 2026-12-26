"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { hasChapters, nameIn, pagesOf } from "@/lib/chapters";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";
import { lineIn, sayIn } from "@/lib/say";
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
function Words({ v, d, step }: { v: View; d: Director; step: number }) {
  const here = v.game.step;
  const at = step < here ? Infinity : step > here ? -1 : v.at;
  const busy = v.reading || v.auto;
  return (
    <p>
      {wordsOf(passage(v, v.game.world!.beats[step])).map((w, n) => (
        <span key={n} data-word="" data-read={n < at ? "" : undefined} data-now={busy && n === at ? "" : undefined} onClick={() => d.readTo(step, n + 1)}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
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
function Beside({ v, d, page }: { v: View; d: Director; page: number[] }) {
  if (v.demo) return null;
  return (
    <div className="beside">
      {v.talk ? <Said talk={v.talk} t={sayIn(v.lang)} /> : <Margin v={v} d={d} page={page} />}
      <div className="acts">
        <LeaveNote v={v} d={d} />
        <Talk plain v={v} d={d} />
      </div>
    </div>
  );
}

/** Pages of fewer words than this are set in larger letters, if the whole book is made of them. */
const SHORT = 45;

/** A chapter on its page, or a whole piece. The picture beside it changes with every word that is read. */
export function Read({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const { step } = v.game;
  const t = sayIn(v.lang);
  const pages = pagesOf(world, (b) => passage(v, b));
  const n = pages.findIndex((p) => p.includes(step));
  const print = (page: number[]) => page.map((i) => passage(v, world.beats[i])).join(" ");
  const name = nameIn(world, step, v.demo ? "en-IN" : v.lang);
  const above = name ? heading(v) : lineIn(world.subtitle, t);
  // Somebody who has never read here is told how it works, until they do it.
  const fresh = v.paper && !v.leaving && !v.demo && !v.auto && step === 0 && !Object.values(v.progress).some((p) => p.done.length);
  return (
    <>
      <section className="page">
        <header>
          <p>
            <span lang={tagOf(above)}>{above}</span>
            {pages.length > 1 && (
              <span aria-label={t(hasChapters(world) ? "Chapter {n} of {all}" : "Page {n} of {all}", { n: n + 1, all: pages.length })}>
                {n + 1} / {pages.length}
              </span>
            )}
          </p>
          <h2 key={n} lang={tagOf(name ?? heading(v))}>
            {name ?? heading(v)}
          </h2>
        </header>
        <Text key={n} text={print(pages[n])} large={pages.every((p) => wordsOf(print(p)).length < SHORT)}>
          {pages[n].map((i) => (
            <Words key={i} v={v} d={d} step={i} />
          ))}
        </Text>
        <Beside v={v} d={d} page={pages[n]} />
        <Reading v={v} d={d} />
        <Notice v={v} />
      </section>
      {fresh && (
        <p className="first" data-gone={v.at > 0 ? "" : undefined}>
          {t("Read the first words aloud, or press them. The painting follows you.")}
        </p>
      )}
    </>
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
