"use client";

import { useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { turnNote } from "@/lib/client";
import { langOf, tagOf } from "@/lib/language";
import { beside, type Note } from "@/lib/notes";
import { sayIn, type Say } from "@/lib/say";
import type { Lang } from "@/lib/types";
import { Act } from "./Icon";

/** What others said about the page that is open, in their own words. */
export function Margin({ v, d, page }: { v: View; d: Director; page: number[] }) {
  const world = v.game.world!;
  const notes = v.demo ? [] : page.flatMap((i) => beside(v.notes, world.id, world.beats[i].id));
  const saying = v.noting === "hearing";
  const t = sayIn(v.lang);
  if (!notes.length && !saying) return null;
  return (
    <aside className="margin" aria-label={t("Notes in the margin")}>
      {saying && <p role="status">{t("I am listening. What does this page make you think of?")}</p>}
      {notes.slice(saying ? -1 : -2).map((n) => (
        <Beside key={n.id} t={t} n={n} lang={v.lang} drop={() => d.dropNote(world.id, n.id)} />
      ))}
    </aside>
  );
}

/** A note in another language turns into the reader's own when it is pressed, and back again. */
function Beside({ t, n, lang, drop }: { t: Say; n: Note; lang: Lang; drop: () => void }) {
  const [own, setOwn] = useState<{ text: string; lang: Lang } | null>(null);
  const text = own?.lang === lang ? own.text : n.text;
  const foreign = langOf(n.text) !== lang;
  const turn = () => (text !== n.text ? setOwn(null) : void turnNote(n.text, lang).then((t) => setOwn({ text: t, lang })).catch(() => {}));
  return (
    <p>
      <q lang={tagOf(text)} onClick={foreign ? turn : undefined} data-turns={foreign ? "" : undefined} title={foreign ? t("Press to read it in your language") : undefined}>
        {text}
      </q>{" "}
      <cite>{n.by || t("You")}</cite>
      <Act quiet name="remove" label={t("Rub it out")} onClick={drop} />
    </p>
  );
}

/** Leaves a note. While it is being said, the same place keeps it, and the one beside it lets it go. */
export function LeaveNote({ v, d }: { v: View; d: Director }) {
  const t = sayIn(v.lang);
  return v.noting === "hearing" ? (
    <>
      <Act plain on name="mic" label={t("Keep it")} onClick={() => void d.endNote()} />
      <Act plain name="close" label={t("Cancel")} onClick={d.letNoteGo} />
    </>
  ) : (
    <Act plain name="pen" label={t(v.noting === "writing" ? "Writing it down" : "Leave a note")} disabled={v.moving || v.noting === "writing"} onClick={() => void d.startNote()} />
  );
}
