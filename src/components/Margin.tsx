"use client";

import { useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { turnNote } from "@/lib/client";
import { langOf, tagOf } from "@/lib/language";
import { beside, type Note } from "@/lib/notes";
import type { Lang } from "@/lib/types";
import { Act, Icon } from "./Icon";
import { Orb } from "./Orb";

/** What others said about the passage that is open, in their own words. */
export function Margin({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const notes = v.demo ? [] : beside(v.notes, world.id, world.beats[v.game.step].id);
  if (!notes.length) return null;
  return (
    <aside className="margin" aria-label="Notes in the margin">
      {notes.slice(-2).map((n) => (
        <Beside key={n.id} n={n} lang={v.lang} drop={() => d.dropNote(world.id, n.id)} />
      ))}
    </aside>
  );
}

/** A note in another language turns into the reader's own when it is pressed, and back again. */
function Beside({ n, lang, drop }: { n: Note; lang: Lang; drop: () => void }) {
  const [own, setOwn] = useState<{ text: string; lang: Lang } | null>(null);
  const text = own?.lang === lang ? own.text : n.text;
  const foreign = langOf(n.text) !== lang;
  const turn = () => (text !== n.text ? setOwn(null) : void turnNote(n.text, lang).then((t) => setOwn({ text: t, lang })).catch(() => {}));
  return (
    <p>
      <q lang={tagOf(text)} onClick={foreign ? turn : undefined} data-turns={foreign ? "" : undefined} title={foreign ? "Press to read it in your language" : undefined}>
        {text}
      </q>{" "}
      <cite>{n.by || "You"}</cite>
      <Act quiet name="remove" label="Rub it out" onClick={drop} />
    </p>
  );
}

/** It lies at the end of a passage, for whoever has something to say about it. */
export const Pen = ({ v, d }: { v: View; d: Director }) =>
  !v.demo && !v.reading && !v.auto && v.noting === "no" && (
    <button className="pen" aria-label="Leave a note here" title="Leave a note here" disabled={v.moving} onClick={() => void d.startNote()}>
      <Icon name="pen" />
    </button>
  );

/** Somebody is saying a note, or it is being written down. */
export const Noting = ({ v, d }: { v: View; d: Director }) => (
  <div className="acts">
    {v.noting === "hearing" ? (
      <Orb on start={() => {}} stop={() => void d.endNote()} label="Leave a note">
        Your note
        <small>Tap when you have said it</small>
      </Orb>
    ) : (
      <p className="busy" role="status">
        Writing it in the margin
      </p>
    )}
  </div>
);
