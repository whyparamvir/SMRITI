"use client";

import { useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { groupsOf, NAME_MAX, nameOf, ownMarks, streak, tellingsOf, type Mark, type Reader, type Telling } from "@/lib/journal";
import { dueText } from "@/lib/review";
import { tagOf } from "@/lib/language";
import { sayIn, type Say } from "@/lib/say";
import { titleIn } from "@/lib/translations";
import { Act } from "./Icon";

/** Who remembered what, in whose words. For a family, or for a class. */
export function MemoryBook({ v, d }: { v: View; d: Director }) {
  const { journal } = v;
  const [group, setGroup] = useState<string | null>(null);
  const reader = d.reader;
  const t = sayIn(v.lang);
  const readers = (g?: string) => journal.readers.filter((r) => r.group === g);
  const pick = (r: Reader) => {
    setGroup(null);
    d.choose(r.id);
  };
  const names = (list: Reader[]) =>
    list.map((r) => (
      <li key={r.id}>
        <button className="tab" aria-pressed={!group && r.id === reader.id} onClick={() => pick(r)}>
          {t(nameOf(r))}
        </button>
      </li>
    ));

  return (
    <section className="book">
      <aside>
        <h2>{t("Memory book")}</h2>
        <ul>{names(readers())}</ul>
        {groupsOf(journal).map((g) => (
          <div key={g}>
            <button className="tab" aria-pressed={group === g} onClick={() => setGroup(g)}>
              {g}
            </button>
            <ul>{names(readers(g))}</ul>
          </div>
        ))}
        <NewReader t={t} add={(name) => d.addReader(name, group ?? undefined)} group={group} />
        <p className="quiet">{t("This book stays in this browser. Nobody else can open it.")}</p>
      </aside>
      {group ? <Class key={group} group={group} v={v} pick={pick} /> : <Person key={reader.id} reader={reader} v={v} d={d} />}
    </section>
  );
}

function NewReader({ t, add, group }: { t: Say; add: (name: string) => void; group: string | null }) {
  const [name, setName] = useState("");
  const clean = name.trim();
  const asked = group ? t("Add a pupil to {group}", { group }) : t("Add a reader");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!clean) return;
        add(clean);
        setName("");
      }}
    >
      <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder={asked} aria-label={asked} />
      {clean && <Act submit label={t("Add")} />}
    </form>
  );
}

function Person({ reader, v, d }: { reader: Reader; v: View; d: Director }) {
  const tellings = tellingsOf(v.journal, reader.id);
  const latest = [...new Map(tellings.map((t) => [t.world, t])).values()].sort((a, b) => b.at - a.at);
  const days = streak(tellings, v.now);
  const words = [...new Set(tellings.flatMap((t) => t.used))];
  const worlds = latest.length;
  const t = sayIn(v.lang);
  return (
    <article>
      <header>
        <NameLine t={t} reader={reader} rename={d.rename} />
        <p>
          {worlds === 0
            ? t("Nothing here yet. Read a book, then press Memorize.")
            : worlds === 1
              ? t("Keeps one book alive.")
              : t("Keeps {n} books alive.", { n: worlds })}{" "}
          {days > 1 && t("Has come back {n} days in a row.", { n: days })}
        </p>
      </header>
      {worlds === 0 && <Act main name="read" label={t("Choose a book")} onClick={d.goHome} />}
      <ol className="tellings">
        {latest.map((told) => (
          <Entry key={told.id} t={t} title={titleIn({ id: told.world, title: told.title }, v.lang)} telling={told} times={tellings.filter((o) => o.world === told.world).length} due={dueText(t, v.memories[told.world], v.now)}>
            <Act name="share" label={t(reader.group ? "Send to your teacher" : "Show someone")} onClick={() => d.sendTelling(told)} />
          </Entry>
        ))}
      </ol>
      {words.length > 0 && (
        <p className="words">
          <span className="quiet">{reader.name ? t("Words from these books that {name} now uses", { name: reader.name }) : t("Words from these books that you now use")}</span>
          {words.slice(-24).join(", ")}
        </p>
      )}
      {v.journal.readers.length > 1 && (
        <Act name="remove" label={t("Take {name} out of the book", { name: t(nameOf(reader)) })} onClick={() => d.removeReader(reader.id)} />
      )}
    </article>
  );
}

/** A name is written where it is read. */
function NameLine({ t, reader, rename }: { t: Say; reader: Reader; rename: (name: string) => void }) {
  const [name, setName] = useState(reader.name);
  return (
    <h3>
      <input value={name} maxLength={NAME_MAX} placeholder={t("Your name")} aria-label={t("The reader’s name")} onChange={(e) => setName(e.target.value)} onBlur={() => rename(name.trim())} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
    </h3>
  );
}

/** Everyone who was given a story, and how it came back. */
function Class({ group, v, pick }: { group: string; v: View; pick: (r: Reader) => void }) {
  const readers = v.journal.readers.filter((r) => r.group === group);
  const say = sayIn(v.lang);
  const all = readers.flatMap((r) => tellingsOf(v.journal, r.id));
  const books = [...new Map(all.map((t) => [t.world, t.title]))];
  return (
    <article>
      <header>
        <h3>{group}</h3>
        <p>{books.length === 0 ? say("Share a book with this class. What every pupil remembers comes back to this page.") : `${say("Pupils")}: ${readers.length}. ${say("Books")}: ${books.length}.`}</p>
      </header>
      {books.map(([world, title]) => {
        const last = readers.map((r) => ({ r, t: tellingsOf(v.journal, r.id).filter((t) => t.world === world).at(-1) }));
        const silent = last.filter((x) => !x.t).map((x) => nameOf(x.r));
        return (
          <div className="story" key={world}>
            <h4>{titleIn({ id: world, title }, v.lang)}</h4>
            <ol className="tellings">
              {last.map(({ r, t }) => t && <Entry key={r.id} t={say} title={say(nameOf(r))} open={() => pick(r)} telling={t} />)}
            </ol>
            {silent.length > 0 && <p className="quiet">{say("Still to come")}: {silent.join(", ")}</p>}
          </div>
        );
      })}
    </article>
  );
}

const MARKS: Record<Mark, string> = { own: "remembered", mended: "mixed up, then put right", told: "had to be told" };

function Entry({ t, title, open, telling, times, due, children }: { t: Say; title: string; open?: () => void; telling: Telling; times?: number; due?: string; children?: React.ReactNode }) {
  const own = ownMarks(telling);
  return (
    <li>
      <h4>{open ? <button className="link" onClick={open}>{title}</button> : title}</h4>
      <p className="how">
        <span className="marks" role="img" aria-label={telling.marks.map((m, i) => `${i + 1}: ${t(MARKS[m])}`).join(". ")}>
          {telling.marks.map((m, i) => (
            <i key={i} data-mark={m} title={t(MARKS[m])} />
          ))}
        </span>
        {t("{n} of {all} remembered", { n: own, all: telling.marks.length })}
      </p>
      {telling.words && <blockquote lang={tagOf(telling.words)}>“{telling.words}”</blockquote>}
      <p className="quiet">{[due, times && times > 1 && t("Told {n} times.", { n: times })].filter(Boolean).join(" · ")}</p>
      {children}
    </li>
  );
}
