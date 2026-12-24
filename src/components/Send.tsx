"use client";

import { useEffect, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { linkTo, parcel } from "@/engine/shelf";
import type { Gift } from "@/lib/gift";
import { NAME_MAX, ownMarks } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { titleIn } from "@/lib/translations";

const saying = (g: Gift) => {
  if (g.kind === "telling") return `${g.reader.name} remembered ${ownMarks(g.telling)} of ${g.telling.marks.length} parts of “${g.telling.title}” on SMRITI.`;
  const who = g.from || "Someone";
  return g.group ? `${who} has a story for ${g.group}: “${g.world.title}”. Open it on a laptop, let it go, and tell it back.` : `${who} sent you a story: “${g.world.title}”. Open it on a laptop, and it grows into a world.`;
};

const signed = (g: Gift, from: string, group: string): Gift => (g.kind === "telling" ? { ...g, reader: { ...g.reader, name: from } } : { ...g, from, group: group || undefined });
const save = (file: File) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/** Sends a story, or shows how one was remembered. It travels in the link or the file itself, never through a server of ours. */
export function Send({ v, d }: { v: View; d: Director }) {
  const given = v.gift!;
  const telling = given.kind === "telling";
  const [name, setName] = useState(telling ? given.reader.name : given.from);
  const [group, setGroup] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const from = name.trim();
  const to = group.trim();

  useEffect(() => {
    let late = false;
    const gift = signed(given, from, to);
    void linkTo(gift).then((l) => {
      if (late) return;
      setLink(l);
      setCopied(false);
    });
    void parcel(gift).then((f) => !late && setFile(f));
    return () => void (late = true);
  }, [given, from, to]);

  const ready = !!link && (!telling || !!from);
  const sign = () => (telling ? d.rename(from) : d.signGift(from));
  const message = saying(signed(given, from, to));
  const share = file && navigator.canShare?.({ files: [file] });
  const words = `https://wa.me/?text=${encodeURIComponent(`${message}\n${link}`)}`;

  return (
    <section className="make send">
      <h2>{telling ? "Show how you remembered" : `Send “${titleIn(given.world, v.lang)}”`}</h2>
      <p>
        {telling
          ? "Your telling goes in a link. Whoever opens it finds it in their memory book."
          : file?.type.startsWith("audio")
            ? "It travels as a recording that anyone can play, on any phone. Opened in SMRITI, the world inside it grows again, told in the same voice."
            : file
              ? "It travels as the drawing itself. Opened in SMRITI, the world inside it grows again."
              : "The whole story travels inside a link. Nothing is kept anywhere else."}
      </p>
      <div className="fields">
        <label>
          {telling ? "Your name" : "From"}
          <input value={name} maxLength={NAME_MAX} autoFocus onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </label>
        {!telling && (
          <label>
            For a class, if you teach one
            <input value={group} maxLength={NAME_MAX} onChange={(e) => setGroup(e.target.value)} placeholder="Class 4B" />
          </label>
        )}
      </div>
      <div className="row">
        {file &&
          (share ? (
            <button
              className="main"
              onClick={() => {
                sign();
                void navigator.share({ files: [file], text: message }).catch(() => {});
              }}
            >
              {file.type.startsWith("audio") ? "Send the recording" : "Send the drawing"}
            </button>
          ) : (
            <button
              className="main"
              onClick={() => {
                sign();
                save(file);
              }}
            >
              {file.type.startsWith("audio") ? "Save the recording" : "Save the drawing"}
            </button>
          ))}
        <a className={file ? "" : "main"} aria-disabled={!ready} href={ready ? words : undefined} target="_blank" rel="noreferrer" onClick={sign}>
          {file ? "Only the words, on WhatsApp" : "Send it on WhatsApp"}
        </a>
        <button
          disabled={!ready}
          onClick={() => {
            sign();
            void navigator.clipboard.writeText(link).then(() => setCopied(true));
          }}
        >
          {copied ? "Copied" : "Copy the link"}
        </button>
      </div>
    </section>
  );
}

/** A story has arrived. */
export function Arrived({ v, d }: { v: View; d: Director }) {
  const gift = v.gift!;
  const [name, setName] = useState("");
  if (gift.kind !== "story") return null;
  const { from, group, world } = gift;
  return (
    <form
      className="make arrived"
      onSubmit={(e) => {
        e.preventDefault();
        void d.accept(name.trim());
      }}
    >
      <p className="line">{group ? `${from || "Your teacher"} has a story for ${group}` : `${from || "Someone"} sent you a story`}</p>
      <h2 lang={tagOf(titleIn(world, v.lang))}>{titleIn(world, v.lang)}</h2>
      {group && (
        <div className="fields">
          <label>
            What is your name?
            <input value={name} maxLength={NAME_MAX} autoFocus required onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
      )}
      <p className="quiet" role="status">
        {v.notice || (group ? "Read it, let it go, and tell it back. At the end you can send your telling to your teacher." : "It will hang in your sky, and stay in this browser.")}
      </p>
      <div className="row">
        <button className="main">Open it</button>
        <button type="button" onClick={d.decline}>
          Not now
        </button>
      </div>
    </form>
  );
}
