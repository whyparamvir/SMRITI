"use client";

import type { Director } from "@/engine/director";
import { aside, type View } from "@/engine/view";
import { guestOf } from "@/lib/guests";
import { tagOf } from "@/lib/language";
import { Icon } from "./Icon";
import { Orb } from "./Orb";

/** In a book that is not built in, nobody knows yet who will answer. */
export const whom = (v: View) => `Talk to ${guestOf(v.game.world!, v.game.step)?.name ?? "somebody here"}`;

/** It lies at the end of a passage, beside the pen, for whoever wants to talk to somebody on the page. */
export const Ask = ({ v, d }: { v: View; d: Director }) =>
  v.canTalk && !v.demo && !v.reading && !v.auto && !aside(v) && (
    <button className="pen" aria-label={whom(v)} title={whom(v)} disabled={v.moving} onClick={() => void d.startTalk()}>
      <Icon name="chat" />
    </button>
  );

/** What they said last stands beside the print, like a note in the margin. */
export const Said = ({ v }: { v: View }) =>
  v.talk?.said && (
    <aside className="margin said-now" aria-live="polite">
      <p key={v.talk.said}>
        <q lang={tagOf(v.talk.said)}>{v.talk.said}</q> <cite>{v.talk.name}</cite>
      </p>
    </aside>
  );

/** Both can speak whenever they like, so there is only one thing to press. */
export const Talking = ({ v, d }: { v: View; d: Director }) => (
  <div className="acts">
    {v.talk!.there ? (
      <Orb on start={() => {}} stop={d.endTalk} label="Talk">
        Just talk
        <small>An AI voice. Tap to say goodbye</small>
      </Orb>
    ) : (
      <p className="busy" role="status">
        {v.talk!.name ? `Calling ${v.talk!.name}` : "Somebody is coming"}
      </p>
    )}
  </div>
);
