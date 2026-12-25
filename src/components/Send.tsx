"use client";

import { useEffect, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { linkTo, parcel } from "@/engine/shelf";
import type { Gift } from "@/lib/gift";
import { NAME_MAX, ownMarks } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { titleIn } from "@/lib/translations";
import { Act, Icon } from "./Icon";

const saying = (g: Gift) => {
  if (g.kind === "telling") return `${g.reader.name} remembered ${ownMarks(g.telling)} of ${g.telling.marks.length} parts of “${g.telling.title}” on SMRITI.`;
  const who = g.from || "Someone";
  return g.group ? `${who} has a book for ${g.group}: “${g.world.title}”. Open it on a laptop, read it, and tell it back from memory.` : `${who} sent you a book: “${g.world.title}”. Open it on a laptop, and its scenes play as you read.`;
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
      <h2>{telling ? "Show how you remembered" : `Share “${titleIn(given.world, v.lang)}”`}</h2>
      <div className="fields">
        <label>
          {telling ? "Your name" : "From"}
          <input value={name} maxLength={NAME_MAX} autoFocus onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </label>
        {!telling && (
          <label>
            For a class
            <input value={group} maxLength={NAME_MAX} onChange={(e) => setGroup(e.target.value)} placeholder="Class 4B" />
          </label>
        )}
      </div>
      <div className="acts">
        {file && (
          <Act
            main
            name={share ? "share" : "save"}
            label={`${share ? "Send" : "Save"} the ${file.type.startsWith("audio") ? "recording" : "drawing"}`}
            onClick={() => {
              sign();
              if (share) void navigator.share({ files: [file], text: message }).catch(() => {});
              else save(file);
            }}
          />
        )}
        <a className={file ? "act" : "act main"} aria-disabled={!ready} href={ready ? words : undefined} target="_blank" rel="noreferrer" onClick={sign}>
          <Icon name="chat" />
          <span>WhatsApp</span>
        </a>
        <Act
          name={copied ? "check" : "link"}
          label={copied ? "Copied" : "Copy the link"}
          disabled={!ready}
          onClick={() => {
            sign();
            void navigator.clipboard.writeText(link).then(() => setCopied(true));
          }}
        />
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
      <p className="line">{group ? `${from || "Your teacher"} has a book for ${group}` : `${from || "Someone"} sent you a book`}</p>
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
        {v.notice || (group ? "Read it, then tell it back from memory. What you remember can go to your teacher." : "")}
      </p>
      <div className="acts">
        <Act main submit name="read" label="Open" />
        <Act name="back" label="Not now" onClick={d.back} />
      </div>
    </form>
  );
}
