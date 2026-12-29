"use client";

import { useEffect, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { asked } from "@/lib/game";
import { tagOf } from "@/lib/language";
import { sayIn } from "@/lib/say";
import { Act } from "./Icon";
import { Notice } from "./Make";
import { Orb } from "./Orb";
import { Text } from "./Text";

const HOLD_MS = 350;

export function Remember({ v, d }: { v: View; d: Director }) {
  const { game } = v;
  const beat = game.world!.beats.find((b) => b.id === game.asking);
  const line = beat && v.lines[beat.id];
  const broken = beat && game.parts[beat.id] === "wrong";
  const lost = Object.values(game.parts).filter((p) => p === "lost" || p === "wrong").length;
  const science = game.world!.kind === "science";
  const t = sayIn(v.lang);

  if (game.phase === "told")
    return (
      <section className="page">
        <p className="ask-from">{t("This is how it was")}</p>
        <Text text={line?.passage ?? ""} />
        {!v.demo && (
          <div className="acts">
            <Act main name="check" label={t("I have it")} disabled={v.moving} onClick={() => void d.carryOn()} />
          </div>
        )}
      </section>
    );

  return (
    <section className="remember">
      {game.phase === "ask" && line ? (
        <>
          <p className="ask-from">
            {t(broken ? (science ? "The world broke here." : "That isn’t how it happened.") : game.tries ? "Not quite. Once more." : "Something is missing")}
          </p>
          <h2 key={beat.id} lang={tagOf(line.question)}>
            “{line.question}”
          </h2>
        </>
      ) : (
        <h2 className="said">{t(lost === asked(game).length ? "What do you remember?" : "It’s coming back.")}</h2>
      )}
      <div className="heard" data-thinking={v.thinking ? "" : undefined} aria-live="polite">
        <Notice v={v} />
        {!v.notice && <p>{v.heard || (v.thinking ? t("Remembering") : "")}</p>}
      </div>
      {!v.demo && <Voice v={v} d={d} />}
    </section>
  );
}

function Voice({ v, d }: { v: View; d: Director }) {
  const [text, setText] = useState("");
  const busy = v.moving || v.thinking;
  const t = sayIn(v.lang);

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
      <Orb on={v.listening} disabled={busy} start={() => void d.listen()} stop={() => void d.finish()} label={t(v.listening ? "Stop" : "Speak")}>
        {t(v.listening ? "Listening" : "Say it, in any language")}
      </Orb>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void d.tell(text).then((arrived) => arrived || setText(text));
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={busy || v.listening} maxLength={1500} placeholder={t("or type it")} aria-label={t("Type what you remember")} />
        {text.trim() ? (
          <Act submit label={t("Tell it")} disabled={busy} />
        ) : (
          <Act label={t(v.game.phase === "ask" ? "I don’t remember" : "Ask me")} disabled={busy || v.listening} onClick={() => void d.showMe()} />
        )}
      </form>
    </div>
  );
}
