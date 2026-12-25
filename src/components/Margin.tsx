"use client";

import { useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { turnNote } from "@/lib/client";
import { langOf, tagOf } from "@/lib/language";
import { beside, type Note } from "@/lib/notes";
import type { Lang } from "@/lib/types";
import { Act } from "./Icon";

/** What others said about the passage that is open, in their own words. */
export function Margin({ v, d }: { v: View; d: Director }) {
  const world = v.game.world!;
  const notes = v.demo ? [] : beside(v.notes, world.id, world.beats[v.game.step].id);
  const saying = v.noting === "hearing";
  if (!notes.length && !saying) return null;
  return (
    <aside className="margin" aria-label="Notes in the margin">
      {saying && <p role="status">I am listening. What does this page make you think of?</p>}
      {notes.slice(saying ? -1 : -2).map((n) => (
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

/** Leaves a note. While it is being said, the same place keeps it, and the one beside it lets it go. */
export const LeaveNote = ({ v, d }: { v: View; d: Director }) =>
  v.noting === "hearing" ? (
    <>
      <Act plain on name="mic" label="Keep it" onClick={() => void d.endNote()} />
      <Act plain name="close" label="Cancel" onClick={d.letNoteGo} />
    </>
  ) : (
    <Act plain name="pen" label={v.noting === "writing" ? "Writing it down" : "Leave a note"} disabled={v.moving || v.noting === "writing"} onClick={() => void d.startNote()} />
  );
