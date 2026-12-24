"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Director } from "@/engine/director";
import type { Fonts } from "@/engine/glyphs";
import type { View } from "@/engine/view";
import { isBook } from "@/lib/follow";
import { ownWords } from "@/lib/game";
import { tellingsOf } from "@/lib/journal";
import { dueText } from "@/lib/review";
import { Lend, Make } from "./Make";
import { MemoryBook } from "./MemoryBook";
import { Phone } from "./Phone";
import { Heard, Onward, Read, Vanish } from "./Read";
import { Remember } from "./Remember";
import { Arrived, Send } from "./Send";
import { Sky, Title } from "./Sky";

const WIDE = "(min-width: 900px)";
const watchWidth = (f: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
/** A window that is made narrow for a moment keeps its story underneath. */
let opened = false;
const width = () => (matchMedia(WIDE).matches ? ((opened = true), "wide") : opened ? "narrowed" : "narrow");

export function Smriti({ fonts }: { fonts: Fonts }) {
  const room = useSyncExternalStore(watchWidth, width, () => "wide");
  return (
    <>
      {room !== "narrow" && <Laptop fonts={fonts} />}
      {room !== "wide" && <Phone />}
    </>
  );
}

function Laptop({ fonts }: { fonts: Fonts }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [director] = useState(() => new Director());
  const v = useSyncExternalStore(director.subscribe, director.snapshot, director.snapshot);

  useEffect(() => {
    void director.start(canvas.current!, fonts);
    // Lets the development build be driven and measured from the console.
    if (process.env.NODE_ENV !== "production") Object.assign(window, { smriti: director });
    return () => director.stop();
  }, [director, fonts]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return director.back();
      if (e.repeat || (e.target instanceof HTMLElement && e.target.closest("input, textarea, select"))) return;
      const { screen, game, auto } = director.snapshot();
      if (screen === "sky" && e.key === "ArrowRight") director.turn(1);
      else if (screen === "sky" && e.key === "ArrowLeft") director.turn(-1);
      else if (screen === "world" && game.phase === "read" && !auto && e.key === "ArrowRight") void director.next();
      else if (screen === "world" && auto && e.key === " ") {
        e.preventDefault();
        director.hold();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [director]);

  const { screen } = v;
  const phase = screen === "world" ? v.game.phase : undefined;
  const book = !!phase && !!v.game.world && isBook(v.game.world);
  // Ink on paper once the page is gone, until colour returns. A book is paper from the start.
  const paper = !v.leaving && (screen === "book" || (!!phase && ["forget", "recall", "ask", "told", ...(v.landing ? ["alive"] : []), ...(book ? ["read", "heard"] : [])].includes(phase)));
  return (
    <main className="stage" data-ground={paper ? "paper" : "paint"} data-screen={screen} data-phase={phase} data-book={book ? "" : undefined} data-leaving={v.leaving ? "" : undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      {v.failed ? (
        <p className="failed" role="alert">
          SMRITI needs WebGL to paint its worlds. Try Chrome or Edge, with hardware acceleration switched on.
        </p>
      ) : (
        screen === "title" && <Title v={v} d={director} />
      )}
      {v.ready && (
        <>
          <Corner v={v} d={director} />
          {screen === "sky" && <Sky v={v} d={director} />}
          {screen === "make" && <Make v={v} d={director} />}
          {screen === "lend" && <Lend v={v} d={director} />}
          {screen === "send" && <Send v={v} d={director} />}
          {screen === "gift" && <Arrived v={v} d={director} />}
          {screen === "book" && <MemoryBook v={v} d={director} />}
          {phase === "read" && <Read v={v} d={director} />}
          {phase === "heard" && <Heard v={v} d={director} />}
          {phase === "forget" && <Vanish v={v} d={director} />}
          {(phase === "recall" || phase === "ask" || phase === "told") && <Remember v={v} d={director} />}
          {phase === "alive" && !v.landing && <Alive v={v} d={director} />}
        </>
      )}
    </main>
  );
}

function Corner({ v, d }: { v: View; d: Director }) {
  return (
    <nav className="corner">
      {v.screen === "sky" ? (
        <button onClick={d.openBook}>Memory book</button>
      ) : v.screen === "title" || v.screen === "gift" ? (
        <span />
      ) : (
        <button onClick={d.back}>{v.screen === "send" ? "Go back" : "Back to the sky"}</button>
      )}
      {v.demo && <span className="tag">Demonstration. Voices made with Sarvam Bulbul</span>}
      <button onClick={d.toggleMute} aria-pressed={v.muted}>
        {v.muted ? "Sound off" : "Sound on"}
      </button>
    </nav>
  );
}

function Alive({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const total = world.beats.length;
  const own = ownWords(v.game);
  const telling = v.demo ? undefined : tellingsOf(v.journal, v.journal.reader).at(-1);
  return (
    <section className="alive">
      <h2>{own > 0 ? "It lives, because you remember." : "It lives again. Next time, from memory."}</h2>
      <p>
        {own === total ? `You brought back all ${total} parts yourself.` : `You brought back ${own} of ${total} parts yourself.`} {telling && `${dueText(v.memories[world.id], v.now)}.`}
      </p>
      {world.note && <p className="quiet">{world.note}</p>}
      <div className="row">
        <button className="main" onClick={d.back}>
          Back to the sky
        </button>
        <Onward v={v} d={d} />
        {telling && <button onClick={() => d.sendTelling(telling)}>{d.reader.group ? "Send it to your teacher" : "Show someone"}</button>}
      </div>
    </section>
  );
}
