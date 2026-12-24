"use client";

import { useEffect, useState } from "react";
import type { Gift } from "@/lib/gift";
import { ownMarks } from "@/lib/journal";
import { tagOf } from "@/lib/language";

/** Links are opened on phones first. The words can be read there; the world waits for a laptop. */
export function Phone() {
  const [gift, setGift] = useState<Gift | null>(null);
  useEffect(() => {
    void import("@/lib/gift").then((m) => m.fromLink(location.hash)).then(setGift);
  }, []);
  if (gift?.kind === "story")
    return (
      <main className="phone" lang={tagOf(gift.world.beats[0].passage)}>
        <p className="quiet" lang="en">
          {gift.group ? `${gift.from || "Your teacher"} has a story for ${gift.group}` : `${gift.from || "Someone"} sent you a story`}
        </p>
        <h1 className="letter">{gift.world.title}</h1>
        {gift.world.beats.map((b) => (
          <p key={b.id}>{b.passage}</p>
        ))}
        <p className="quiet" lang="en">
          Open this link on a laptop, and the story grows into a world made of letters.
        </p>
      </main>
    );
  if (gift?.kind === "telling")
    return (
      <main className="phone">
        <p className="quiet">{gift.reader.name} told this story back</p>
        <h1 className="letter">{gift.telling.title}</h1>
        <p>
          {ownMarks(gift.telling)} of {gift.telling.marks.length} parts remembered.
        </p>
        {gift.telling.words && <p lang={tagOf(gift.telling.words)}>“{gift.telling.words}”</p>}
        <p className="quiet">Open this link on your laptop to keep it in your memory book.</p>
      </main>
    );
  return (
    <main className="phone">
      <p className="mark" lang="sa">
        स्मृति
      </p>
      <h1>SMRITI</h1>
      <p>A book that dies when you forget it.</p>
      <p className="quiet">This world is too large for this window. Make it wider, or open SMRITI on a laptop.</p>
    </main>
  );
}
