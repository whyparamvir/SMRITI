"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { guestOf } from "@/lib/guests";
import { tagOf } from "@/lib/language";
import { sayIn, type Say } from "@/lib/say";
import { Act } from "./Icon";

/** In a book that is not built in, nobody knows yet who will answer. */
const whom = (v: View, t: Say) => t("Talk to {name}", { name: t(guestOf(v.game.world!, v.game.step)?.name ?? "somebody here") });

/** What they said last stands beside the print, like a note in the margin. */
export const Said = ({ talk: { name, said, there }, t }: { talk: NonNullable<View["talk"]>; t: Say }) => (
  <aside className="margin said-now" aria-live="polite">
    <p key={said}>
      {said ? <q lang={tagOf(said)}>{said}</q> : t(there ? "Just talk." : "One moment.")} <cite>{name ? t("{name}, an AI voice", { name: t(name) }) : t("An AI voice")}</cite>
    </p>
  </aside>
);

/** Calls whoever is on this page. While they are there, the same place says goodbye. */
export function Talk({ v, d, plain }: { v: View; d: Director; plain?: boolean }) {
  if (!v.canTalk) return null;
  const t = sayIn(v.lang);
  if (v.talk) return <Act plain={plain} on name={v.talk.there ? "mic" : "chat"} label={t(v.talk.there ? "Say goodbye" : "Calling")} onClick={d.endTalk} />;
  return <Act plain={plain} name="chat" label={whom(v, t)} disabled={v.moving} onClick={() => void d.startTalk()} />;
}
