"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Director, type View } from "@/engine/director";
import type { Fonts } from "@/engine/glyphs";
import { ownWords } from "@/lib/game";
import { dueText, vitality } from "@/lib/review";
import { titleIn } from "@/lib/translations";
import { LANGS, type Lang } from "@/lib/types";
import { Lend, Make } from "./Make";
import { Remember } from "./Remember";

const WIDE = "(min-width: 900px)";
const watchWide = (f: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

export function Smriti({ fonts }: { fonts: Fonts }) {
  const wide = useSyncExternalStore(watchWide, () => matchMedia(WIDE).matches, () => true);
  return wide ? <Laptop fonts={fonts} /> : <Phone />;
}

function Phone() {
  return (
    <main className="phone">
      <p className="mark" lang="sa">स्मृति</p>
      <h1>SMRITI</h1>
      <p>A book that dies when you forget it.</p>
      <p className="quiet">This world is too large for a small screen. Open SMRITI on a laptop.</p>
    </main>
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
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      const s = director.snapshot();
      if (e.key === "Escape" && s.screen === "world") void director.leave();
      else if (e.key === "Escape" && s.screen === "make") director.closeMake();
      else if (e.key === "Escape" && s.screen === "lend") director.closeLend();
      else if (s.screen === "sky" && e.key === "ArrowRight") director.turn(1);
      else if (s.screen === "sky" && e.key === "ArrowLeft") director.turn(-1);
      else if (s.screen === "world" && s.game.phase === "read" && !s.demo && !s.auto && e.key === "ArrowRight") void director.next();
      else if (s.screen === "world" && s.auto && e.key === " ") {
        e.preventDefault();
        director.hold();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [director]);

  const phase = v.game.phase;
  // Ink on paper once the page is gone, until colour returns.
  const paper = v.screen === "world" && ["forget", "recall", "ask", "told"].includes(phase);
  return (
    <main className="stage" data-ground={paper ? "paper" : "paint"} data-screen={v.screen}>
      <canvas ref={canvas} aria-hidden="true" />
      {v.failed && (
        <p className="failed" role="alert">
          SMRITI needs WebGL to paint its worlds. Try Chrome or Edge, with hardware acceleration switched on.
        </p>
      )}
      {!v.ready && !v.failed && <p className="waking">Gathering the letters</p>}
      {v.ready && (
        <>
          <Corner v={v} d={director} />
          {v.screen === "title" && <Title d={director} />}
          {v.screen === "sky" && <Sky v={v} d={director} />}
          {v.screen === "make" && <Make v={v} d={director} />}
          {v.screen === "lend" && <Lend v={v} d={director} />}
          {v.screen === "world" && phase === "read" && <Read v={v} d={director} />}
          {v.screen === "world" && phase === "heard" && <Heard v={v} d={director} />}
          {v.screen === "world" && phase === "forget" && <Vanish v={v} />}
          {v.screen === "world" && ["recall", "ask", "told"].includes(phase) && <Remember v={v} d={director} />}
          {v.screen === "world" && phase === "alive" && <Alive v={v} d={director} />}
        </>
      )}
    </main>
  );
}

function Corner({ v, d }: { v: View; d: Director }) {
  return (
    <nav className="corner">
      {v.screen === "world" ? (
        <button onClick={() => void d.leave()}>Back to the sky</button>
      ) : (
        <span />
      )}
      {v.demo && <span className="tag">Demonstration. Voices made with Sarvam Bulbul</span>}
      <button onClick={d.toggleMute} aria-pressed={v.muted}>
        {v.muted ? "Sound off" : "Sound on"}
      </button>
    </nav>
  );
}

function Title({ d }: { d: Director }) {
  return (
    <section className="title">
      <h1>
        <span lang="sa">स्मृति</span>
        <small>SMRITI</small>
      </h1>
      <p className="line">In 2126, books don’t burn. They’re forgotten.</p>
      <p>
        Read a story and it becomes a world made of letters. Forget it, and the world falls apart. Say what you remember, in your own language, and it comes back.
      </p>
      <div className="row">
        <button className="main" onClick={d.enterSky} autoFocus>
          Enter
        </button>
        <button onClick={() => void d.watch()}>Watch it happen</button>
      </div>
    </section>
  );
}

function Sky({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  return (
    <section className="sky">
      <button className="side left" onClick={() => d.turn(-1)} disabled={v.focus === 0} aria-label="Previous world">
        ←
      </button>
      <button className="side right" onClick={() => d.turn(1)} disabled={v.focus === v.worlds.length - 1} aria-label="Next world">
        →
      </button>
      <div className="world" key={world.id} aria-live="polite">
        <h2>{titleIn(world, v.demo ? "en-IN" : v.lang)}</h2>
        <p className="line">{world.subtitle}</p>
        <p className="quiet" data-due={memory && vitality(memory, v.now) === 0 ? "" : undefined}>
          {dueText(memory, v.now)}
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
          {world.madeByAI && (
            <button disabled={v.moving} onClick={() => void d.removeWorld(world.id)}>
              Let it go
            </button>
          )}
        </div>
        {v.notice && (
          <p className="notice" role="status">
            {v.notice}
          </p>
        )}
      </div>
      <div className="tools">
        <label>
          Read in{" "}
          <select value={v.lang} onChange={(e) => d.setLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.own}
              </option>
            ))}
          </select>
        </label>
        <span className="teller">
          Told by{" "}
          <button aria-pressed={v.teller === "bulbul"} onClick={() => d.setTeller("bulbul")}>
            the storyteller
          </button>{" "}
          or{" "}
          <button aria-pressed={v.teller === "mine"} onClick={() => d.setTeller("mine")}>
            your own voice
          </button>
          {v.lent && (
            <button className="back" onClick={() => void d.takeBackVoice()}>
              Take my voice back
            </button>
          )}
        </span>
        <button className="new" onClick={d.openMake}>
          Make your own world
        </button>
      </div>
    </section>
  );
}

const Marks = ({ v }: { v: View }) => (
  <ol className="marks" aria-hidden="true">
    {v.game.world!.beats.map((b) => (
      <li key={b.id} data-part={v.game.parts[b.id]} />
    ))}
  </ol>
);

function Read({ v, d }: { v: View; d: Director }) {
  const page = useRef<HTMLParagraphElement>(null);
  const world = v.game.world!;
  const beat = world.beats[v.game.step];
  const words = (v.lines[beat.id]?.passage ?? beat.passage).split(" ");
  const last = v.game.step === world.beats.length - 1;
  useEffect(() => {
    if (page.current) d.stage?.setPage(page.current.getBoundingClientRect());
  }, [beat.id, d]);
  return (
    <section className="read">
      <h2>{titleIn(world, v.demo ? "en-IN" : v.lang)}</h2>
      <p className="passage" ref={page} key={beat.id}>
        {words.map((w, i) => (
          <span key={i} style={{ animationDelay: `${i * 85}ms` }}>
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
          <button className="main" disabled={v.moving} onClick={() => void d.next()}>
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

/** The story is over and nothing was asked. The world stays whole for as long as the listener likes. */
function Heard({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  return (
    <section className="alive heard-out">
      <h2>{titleIn(world, v.demo ? "en-IN" : v.lang)}</h2>
      <p>{v.lines[world.beats[world.beats.length - 1].id]?.passage}</p>
      {world.note && <p className="quiet">{world.note}</p>}
      <div className="row">
        <button className="main" disabled={v.moving} onClick={() => void d.again()}>
          Hear it again
        </button>
        <button disabled={v.moving} onClick={() => void d.next()}>
          Now remember it
        </button>
      </div>
    </section>
  );
}

/** The last passage comes apart in the reader's hands. */
function Vanish({ v }: { v: View }) {
  const world = v.game.world!;
  const beat = world.beats[world.beats.length - 1];
  return (
    <section className="read vanish" aria-hidden="true">
      <h2>{titleIn(world, v.demo ? "en-IN" : v.lang)}</h2>
      <p className="passage">
        {[...(v.lines[beat.id]?.passage ?? "").split(" ")].map((w, i) => (
          <span key={i} style={{ animationDelay: `${((i * 7) % 23) * 70}ms` }}>
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}

function Alive({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const total = world.beats.length;
  const own = ownWords(v.game);
  return (
    <section className="alive">
      <h2>{own > 0 ? "It lives, because you remember." : "It lives again. Next time, from memory."}</h2>
      <p>
        {own === total ? `You brought back all ${total} parts yourself.` : `You brought back ${own} of ${total} parts yourself.`}{" "}
        {!v.demo && `${dueText(v.memories[world.id], v.now)}.`}
      </p>
      {world.note && <p className="quiet">{world.note}</p>}
      <div className="row">
        <button className="main" onClick={() => void d.leave()}>
          Back to the sky
        </button>
      </div>
    </section>
  );
}
