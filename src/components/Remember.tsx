"use client";

import { useEffect, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { tagOf } from "@/lib/language";
import { Notice } from "./Make";
import { Orb } from "./Orb";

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
      <section className="remember" data-told="">
        <p className="ask-from">This is how it was</p>
        <p className="told" lang={tagOf(line?.passage ?? "")}>
          {line?.passage}
        </p>
        {!v.demo && (
          <div className="row">
            <button className="main" disabled={v.moving} onClick={() => void d.carryOn()}>
              I have it now
            </button>
          </div>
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
          <h2 key={beat.id} lang={tagOf(line.question)}>
            “{line.question}”
          </h2>
        </>
      ) : (
        <h2 className="said">
          {lost === game.world!.beats.length ? (
            <>
              The page is gone.
              <br />
              What do you remember?
            </>
          ) : (
            "It’s coming back. Keep going."
          )}
        </h2>
      )}
      <div className="heard" data-thinking={v.thinking ? "" : undefined} aria-live="polite">
        <Notice v={v} />
        {!v.notice && <p>{v.heard || (v.thinking ? "Remembering" : "")}</p>}
      </div>
      {!v.demo && <Voice v={v} d={d} />}
    </section>
  );
}

function Voice({ v, d }: { v: View; d: Director }) {
  const [text, setText] = useState("");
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
      <Orb on={v.listening} disabled={busy} start={() => void d.listen()} stop={() => void d.finish()} label="Speak">
        <small>{v.listening ? "I am listening. Tap again when you have finished." : "Hold to speak, in any Indian language or English"}</small>
      </Orb>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void d.tell(text);
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={busy || v.listening} maxLength={1500} placeholder="or type what you remember" aria-label="Type what you remember" />
        {text.trim() ? (
          <button disabled={busy}>Tell it</button>
        ) : (
          <button type="button" disabled={busy || v.listening} onClick={() => void d.showMe()}>
            {v.game.phase === "ask" ? "I don’t remember" : "Ask me instead"}
          </button>
        )}
      </form>
    </div>
  );
}
