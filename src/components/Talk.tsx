"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { guestOf } from "@/lib/guests";
import { tagOf } from "@/lib/language";
import { Act } from "./Icon";

/** In a book that is not built in, nobody knows yet who will answer. */
const whom = (v: View) => `Talk to ${guestOf(v.game.world!, v.game.step)?.name ?? "somebody here"}`;

/** What they said last stands beside the print, like a note in the margin. */
export const Said = ({ talk: { name, said, there } }: { talk: NonNullable<View["talk"]> }) => (
  <aside className="margin said-now" aria-live="polite">
    <p key={said}>
      {said ? <q lang={tagOf(said)}>{said}</q> : there ? "Just talk." : "One moment."} <cite>{name ? `${name}, an AI voice` : "An AI voice"}</cite>
    </p>
  </aside>
);

/** Calls whoever is on this page. While they are there, the same place says goodbye. */
export function Talk({ v, d, plain }: { v: View; d: Director; plain?: boolean }) {
  if (!v.canTalk) return null;
  if (v.talk) return <Act plain={plain} on name={v.talk.there ? "mic" : "chat"} label={v.talk.there ? "Say goodbye" : "Calling"} onClick={d.endTalk} />;
  return <Act plain={plain} name="chat" label={whom(v)} disabled={v.moving} onClick={() => void d.startTalk()} />;
}
