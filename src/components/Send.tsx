"use client";

import { useEffect, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { linkTo, parcel } from "@/engine/shelf";
import type { Gift } from "@/lib/gift";
import { NAME_MAX, ownMarks } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { sayIn, type Say } from "@/lib/say";
import { titleIn } from "@/lib/translations";
import type { Lang } from "@/lib/types";
import { Act, Icon } from "./Icon";

const saying = (g: Gift, t: Say, lang: Lang) => {
  if (g.kind === "telling") return t("{name} remembered {n} of {all} parts of “{title}” on SMRITI.", { name: g.reader.name, n: ownMarks(g.telling), all: g.telling.marks.length, title: g.telling.title });
  const about = { name: g.from || t("Someone"), group: g.group ?? "", title: titleIn(g.world, lang) };
  return g.group ? t("{name} has a book for {group}: “{title}”. Open it on a laptop, read it, and tell it back from memory.", about) : t("{name} sent you a book: “{title}”. Open it on a laptop, and its scenes play as you read.", about);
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
  const t = sayIn(v.lang);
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
  const message = saying(signed(given, from, to), t, v.lang);
  const share = file && navigator.canShare?.({ files: [file] });
  const words = `https://wa.me/?text=${encodeURIComponent(`${message}\n${link}`)}`;

  return (
    <section className="make send">
      <h2>{telling ? t("Show how you remembered") : t("Share “{title}”", { title: titleIn(given.world, v.lang) })}</h2>
      <div className="fields">
        <label>
          {t(telling ? "Your name" : "From")}
          <input value={name} maxLength={NAME_MAX} autoFocus onChange={(e) => setName(e.target.value)} placeholder={t("Your name")} />
        </label>
        {!telling && (
          <label>
            {t("For a class")}
            <input value={group} maxLength={NAME_MAX} onChange={(e) => setGroup(e.target.value)} placeholder={t("Class 4B")} />
          </label>
        )}
      </div>
      <div className="acts">
        {file && (
          <Act
            main
            name={share ? "share" : "save"}
            label={t(file.type.startsWith("audio") ? (share ? "Send the recording" : "Save the recording") : share ? "Send the drawing" : "Save the drawing")}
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
          label={t(copied ? "Copied" : "Copy the link")}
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
  const t = sayIn(v.lang);
  return (
    <form
      className="make arrived"
      onSubmit={(e) => {
        e.preventDefault();
        void d.accept(name.trim());
      }}
    >
      <p className="line">{group ? t("{name} has a book for {group}", { name: from || t("Your teacher"), group }) : t("{name} sent you a book", { name: from || t("Someone") })}</p>
      <h2 lang={tagOf(titleIn(world, v.lang))}>{titleIn(world, v.lang)}</h2>
      {group && (
        <div className="fields">
          <label>
            {t("What is your name?")}
            <input value={name} maxLength={NAME_MAX} autoFocus required onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
      )}
      <p className="quiet" role="status">
        {v.notice ? t(v.notice) : group ? t("Read it, then tell it back from memory. What you remember can go to your teacher.") : ""}
      </p>
      <div className="acts">
        <Act main submit name="read" label={t("Open")} />
        <Act name="back" label={t("Not now")} onClick={d.back} />
      </div>
    </form>
  );
}
