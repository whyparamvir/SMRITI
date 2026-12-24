"use client";

import { useEffect, useRef, useState } from "react";
import type { Director, View } from "@/engine/director";

const HOLD_MS = 350;

export function Remember({ v, d }: { v: View; d: Director }) {
  const { game } = v;
  const beat = game.world!.beats.find((b) => b.id === game.asking);
  const line = beat && v.lines[beat.id];
  const broken = beat && game.parts[beat.id] === "wrong";
  const lost = Object.values(game.parts).filter((p) => p !== "whole").length;
  const science = game.world!.kind === "science";

  if (game.phase === "told")
    return (
      <section className="remember">
        <p className="ask-from">This is how it was</p>
        <p className="told">{line?.passage}</p>
        {!v.demo && (
          <button className="main" disabled={v.moving} onClick={() => void d.carryOn()}>
            I have it now
          </button>
        )}
      </section>
    );

  return (
    <section className="remember">
      {game.phase === "ask" && line ? (
        <>
          <p className="ask-from">
            {broken ? (science ? "The world broke here. Look." : "That isn’t how it happened. Look.") : game.tries ? "Not quite. Try once more." : "Something is still missing"}
          </p>
          <h2 key={beat.id}>“{line.question}”</h2>
        </>
      ) : (
        <h2>{lost === game.world!.beats.length ? (
            <>
              The page is gone.
              <br />
              What do you remember?
            </>
          ) : (
            "It’s coming back. Keep going."
          )}</h2>
      )}
      <p className="heard" data-thinking={v.thinking ? "" : undefined} aria-live="polite">
        {v.heard || (v.listening ? "Listening" : v.thinking ? "Remembering" : "")}
      </p>
      {!v.demo && <Voice v={v} d={d} />}
      {v.notice && (
        <p className="notice" role="alert">
          {v.notice}
        </p>
      )}
    </section>
  );
}

function Voice({ v, d }: { v: View; d: Director }) {
  const [text, setText] = useState("");
  const pressed = useRef(0);
  const busy = v.moving || v.thinking;

  // The space bar speaks too: hold it, or tap once to start and once to stop.
  useEffect(() => {
    let at = 0;
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && !!e.target.closest("input, textarea, select, button");
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || typing(e)) return;
      e.preventDefault();
      if (d.snapshot().listening) return void d.finish();
      at = performance.now();
      void d.listen();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== "Space" || typing(e) || !at) return;
      if (performance.now() - at > HOLD_MS) void d.finish();
      at = 0;
    };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
    };
  }, [d]);

  return (
    <div className="voice">
      <button
        className="orb"
        data-on={v.listening ? "" : undefined}
        disabled={busy && !v.listening}
        aria-label={v.listening ? "Stop speaking" : "Speak"}
        onPointerDown={(e) => {
          if (e.button || v.listening) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pressed.current = performance.now();
          void d.listen();
        }}
        onPointerUp={() => {
          const held = performance.now() - pressed.current;
          if (pressed.current && held < HOLD_MS) return void (pressed.current = 0);
          pressed.current = 0;
          void d.finish();
        }}
        onKeyDown={(e) => {
          if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
          e.preventDefault();
          void (v.listening ? d.finish() : d.listen());
        }}
      />
      <p className="quiet">{v.listening ? "Tap again when you have finished" : "Hold to speak, in any Indian language or English"}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void d.tell(text);
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={busy || v.listening} maxLength={1500} placeholder="or type what you remember" aria-label="Type what you remember" />
        {text.trim() && <button disabled={busy}>Tell it</button>}
        {!text.trim() && !v.listening && (
          <button type="button" disabled={busy} onClick={() => void d.showMe()}>
            {v.game.phase === "ask" ? "I don’t remember" : "Ask me instead"}
          </button>
        )}
      </form>
    </div>
  );
}
