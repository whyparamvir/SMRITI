"use client";

import { useEffect, useState } from "react";
import type { Gift } from "@/lib/gift";
import { ownMarks } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { Act } from "./Icon";

/** Links are opened on phones first. The words can be read there, and the film can be watched; the world waits for a laptop. */
export function Phone() {
  const [gift, setGift] = useState<Gift | null>(null);
  const [sent, setSent] = useState(false);
  const send = async () => {
    const link = { title: "SMRITI", url: location.href };
    if (navigator.share) return navigator.share(link).catch(() => {});
    await navigator.clipboard.writeText(link.url);
    setSent(true);
  };
  useEffect(() => {
    void import("@/lib/gift").then((m) => m.fromLink(location.hash)).then(setGift);
  }, []);
  if (gift?.kind === "story")
    return (
      <main className="phone" lang={tagOf(gift.world.beats[0].passage)}>
        <p className="quiet" lang="en">
          {gift.group ? `${gift.from || "Your teacher"} has a book for ${gift.group}` : `${gift.from || "Someone"} sent you a book`}
        </p>
        <h1 className="letter">{gift.world.title}</h1>
        {gift.world.beats.map((b) => (
          <p key={b.id}>{b.passage}</p>
        ))}
        <p className="quiet" lang="en">
          Open this link on a laptop, and every scene paints itself as you read.
        </p>
      </main>
    );
  if (gift?.kind === "telling")
    return (
      <main className="phone">
        <p className="quiet">{gift.reader.name} remembered this book</p>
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
      <p className="line">Books you watch as you read.</p>
      <video src="/demo.mp4" poster="/still/film.webp" preload="none" controls playsInline aria-label="A film about SMRITI, a little over two minutes long" />
      <p>Read a page aloud, in English or any of ten Indian languages, and the painting beside it plays every word. Talk to the people in it. Then tell the book back, and it stays with you.</p>
      <p className="quiet">The books need a wider window than this one.</p>
      <Act main name="share" label={sent ? "Link copied" : "Send it to my laptop"} onClick={() => void send()} />
    </main>
  );
}
