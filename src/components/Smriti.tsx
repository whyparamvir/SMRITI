"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Director } from "@/engine/director";
import type { Fonts } from "@/engine/glyphs";
import type { View } from "@/engine/view";
import { hasChapters } from "@/lib/chapters";
import { asked, ownWords } from "@/lib/game";
import { nameOf, tellingsOf } from "@/lib/journal";
import { dueText } from "@/lib/review";
import { sayIn } from "@/lib/say";
import { LANGS, type Lang } from "@/lib/types";
import { Cover } from "./Cover";
import { Home, Title } from "./Home";
import { Act } from "./Icon";
import { Library } from "./Library";
import { Lend, Make } from "./Make";
import { MemoryBook } from "./MemoryBook";
import { Phone } from "./Phone";
import { Heard, Onward, Read, Vanish } from "./Read";
import { Remember } from "./Remember";
import { Arrived, Send } from "./Send";
import { Still } from "./Still";

const WIDE = "(min-width: 900px)";
const watchWidth = (f: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
/** A window that is made narrow for a moment keeps its story underneath. */
let opened = false;
const width = () => (matchMedia(WIDE).matches ? ((opened = true), "wide") : opened ? "narrowed" : "narrow");

type Props = { fonts: Fonts; canTalk: boolean };
export function Smriti(props: Props) {
  const room = useSyncExternalStore(watchWidth, width, () => "wide");
  return (
    <>
      {room !== "narrow" && <Laptop {...props} />}
      {room !== "wide" && <Phone />}
    </>
  );
}

function Laptop({ fonts, canTalk }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [director] = useState(() => new Director());
  const v = useSyncExternalStore(director.subscribe, director.snapshot, director.snapshot);

  useEffect(() => {
    void director.start(canvas.current!, fonts, canTalk);
    // Lets the development build be driven and measured from the console.
    if (process.env.NODE_ENV !== "production") Object.assign(window, { smriti: director });
    return () => director.stop();
  }, [director, fonts, canTalk]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return director.back();
      if (e.repeat || (e.target instanceof HTMLElement && e.target.closest("input, textarea, select"))) return;
      const { screen, game, auto, ready } = director.snapshot();
      if (screen === "title" && ready && e.key === "Enter" && e.target === document.body) return director.begin();
      if (screen === "world" && game.phase === "read" && e.key === "ArrowRight") void director.next();
      else if (screen === "world" && auto && e.key === " " && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        director.hold();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [director]);

  const { screen } = v;
  const t = sayIn(v.lang);
  const phase = screen === "world" ? v.game.phase : undefined;
  // Ink on paper, until the whole sheet has its colour back.
  const paper = !v.leaving && (screen === "book" || (!!phase && v.paper && (phase !== "alive" || v.landing)));
  return (
    <main className="stage" lang={v.lang.slice(0, 2).replace("od", "or")} data-ground={paper ? "paper" : "paint"} data-screen={screen} data-phase={phase} data-leaving={v.leaving ? "" : undefined} data-calm={v.calm ? "" : undefined}>
      {v.still ? <Still v={v} /> : <canvas ref={canvas} aria-hidden="true" />}
      {v.failed ? (
        <p className="failed" role="alert">
          {t("Something went wrong while opening the books. Load the page again, in Chrome or Edge.")}
        </p>
      ) : (
        screen === "title" && <Title v={v} d={director} />
      )}
      {v.ready && (
        <>
          <Corner v={v} d={director} />
          {screen === "home" && <Home v={v} d={director} />}
          {screen === "cover" && <Cover v={v} d={director} />}
          {screen === "make" && <Make v={v} d={director} />}
          {screen === "library" && <Library v={v} d={director} />}
          {screen === "lend" && <Lend v={v} d={director} />}
          {screen === "send" && <Send v={v} d={director} />}
          {screen === "gift" && <Arrived v={v} d={director} />}
          {screen === "book" && <MemoryBook v={v} d={director} />}
          {phase === "read" && <Read v={v} d={director} />}
          {phase === "heard" && <Heard v={v} d={director} />}
          {phase === "forget" && <Vanish v={v} />}
          {(phase === "recall" || phase === "ask" || phase === "told") && <Remember v={v} d={director} />}
          {phase === "alive" && !v.landing && <Alive v={v} d={director} />}
        </>
      )}
    </main>
  );
}

function Corner({ v, d }: { v: View; d: Director }) {
  const menu = v.screen === "home" || v.screen === "cover";
  const t = sayIn(v.lang);
  return (
    <nav className="corner">
      {v.screen === "home" ? (
        <b className="mark" lang="sa">
          स्मृति
        </b>
      ) : (
        v.screen !== "title" && <Act quiet name="back" label={t("Back")} onClick={d.back} />
      )}
      {v.demo && <span className="tag">{t("Demonstration, with Sarvam Bulbul voices")}</span>}
      <div>
        {menu && <Choices v={v} d={d} />}
        {v.screen === "world" && v.game.phase === "read" && !v.demo && hasChapters(v.game.world!) && <Act quiet name="chapters" label={t("Chapters")} onClick={() => void d.leave("cover")} />}
        {v.asksCalm && <Act quiet name={v.calm ? "still" : "motion"} label={t(v.calm ? "Less motion" : "All motion")} onClick={d.toggleMotion} />}
        {v.screen === "home" && <Act quiet name="journal" label={t("Memory book")} onClick={d.openBook} />}
        <Act quiet name={v.muted ? "silent" : "sound"} label={t(v.muted ? "Sound off" : "Sound on")} pressed={v.muted} onClick={d.toggleMute} />
      </div>
    </nav>
  );
}

/** Who reads, in which language, and in whose voice. */
function Choices({ v, d }: { v: View; d: Director }) {
  const t = sayIn(v.lang);
  return (
    <>
      {v.journal.readers.length > 1 && (
        <select aria-label={t("Who is reading")} value={v.journal.reader} onChange={(e) => d.choose(e.target.value)}>
          {v.journal.readers.map((r) => (
            <option key={r.id} value={r.id}>
              {t(nameOf(r))}
            </option>
          ))}
        </select>
      )}
      <select aria-label={t("Language")} value={v.lang} onChange={(e) => d.setLang(e.target.value as Lang)}>
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.own}
          </option>
        ))}
      </select>
      <select aria-label={t("Who reads aloud")} value={v.teller} onChange={(e) => (e.target.value === "back" ? void d.takeBackVoice() : d.setTeller(e.target.value as View["teller"]))}>
        <option value="bulbul">{t("Narrator")}</option>
        <option value="mine">{t("Your voice")}</option>
        {v.lent && <option value="back">{t("Delete your voice")}</option>}
      </select>
    </>
  );
}

function Alive({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const total = asked(v.game).length;
  const own = ownWords(v.game);
  const t = sayIn(v.lang);
  const telling = v.demo ? undefined : tellingsOf(v.journal, v.journal.reader).at(-1);
  return (
    <section className="alive">
      <h2>{t(own > 0 ? "It lives, because you remember." : "It lives again.")}</h2>
      <p>
        {t("{n} of {all} by yourself.", { n: own, all: total })} {telling && `${dueText(t, v.memories[world.id], v.now)}.`}
      </p>
      {world.madeByAI && <p className="quiet">{t(world.note ?? "")}</p>}
      <div className="acts">
        <Act main name="check" label={t("Done")} onClick={d.back} />
        <Onward v={v} d={d} />
        {telling && <Act name="share" label={t(d.reader.group ? "Send to your teacher" : "Show someone")} onClick={() => d.sendTelling(telling)} />}
      </div>
    </section>
  );
}
