"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { FURTHEST_DAYS, nameOf } from "@/lib/journal";
import { tagOf } from "@/lib/language";
import { DAY, dueText, vitality } from "@/lib/review";
import { titleIn } from "@/lib/translations";
import { LANGS, type Lang } from "@/lib/types";

export function Title({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const fading = memory && memory.due <= v.now;
  return (
    <section className="title">
      <h1>
        <span lang="sa">स्मृति</span>
        <small>SMRITI</small>
      </h1>
      <p className="line">In 2126, books don’t burn. They’re forgotten.</p>
      <p>
        {fading
          ? `“${world.title}” is fading. Tell it once more, and its colours will come back.`
          : "Read a story and it becomes a world made of letters. Forget it, and the world falls apart. Say what you remember, in your own language, and it comes back."}
      </p>
      {v.ready ? (
        <div className="row">
          <button className="main" onClick={d.enterSky} autoFocus>
            {fading ? "Bring it back" : "Enter"}
          </button>
          <button onClick={() => void d.watch()}>Watch it happen</button>
        </div>
      ) : (
        <p className="busy">Gathering the letters</p>
      )}
    </section>
  );
}

/** All the worlds there are, each hanging in space, as bright as it is remembered. */
export function Sky({ v, d }: { v: View; d: Director }) {
  const world = v.worlds[v.focus];
  const memory = v.memories[world.id];
  const life = vitality(memory, v.now + v.ahead * DAY);
  const title = titleIn(world, v.lang);
  const beside = (step: -1 | 1) => {
    const w = v.worlds[v.focus + step];
    return (
      w && (
        <button className="beside" data-side={step} onClick={() => d.turn(step)}>
          {titleIn(w, v.lang)}
        </button>
      )
    );
  };
  return (
    <section className="sky">
      {beside(-1)}
      {beside(1)}
      <div className="world" key={world.id} aria-live="polite">
        <h2 lang={tagOf(title)} data-long={title.length > 34 ? "" : undefined}>
          <Fading text={title} life={life} />
        </h2>
        <p className="line" role="status">
          {v.notice || (memory ? dueText(memory, v.now, v.ahead) : world.subtitle)}
        </p>
        <div className="row">
          {memory && (
            <button className="main" disabled={v.moving} onClick={() => void d.open("recall")}>
              Remember it
            </button>
          )}
          <button className={memory ? "" : "main"} disabled={v.moving} onClick={() => void d.open("read")}>
            {memory ? "Read again" : "Read it"}
          </button>
          <button disabled={v.moving} onClick={() => void d.open("listen")}>
            Just listen
          </button>
          <button disabled={v.moving} onClick={() => d.sendStory(world)}>
            Send it
          </button>
          {world.madeByAI && (
            <button disabled={v.moving} onClick={() => void d.removeWorld(world.id)}>
              Let it go
            </button>
          )}
        </div>
      </div>
      <div className="foot">
        <p>
          {v.journal.readers.length > 1 ? (
            <>
              <select aria-label="Who is reading" value={v.journal.reader} onChange={(e) => d.choose(e.target.value)}>
                {v.journal.readers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {nameOf(r)}
                  </option>
                ))}
              </select>{" "}
              reads in{" "}
            </>
          ) : (
            "Read in "
          )}
          <select aria-label="Language" value={v.lang} onChange={(e) => d.setLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.own}
              </option>
            ))}
          </select>
          , told by{" "}
          <select aria-label="Who tells the stories" value={v.teller} onChange={(e) => (e.target.value === "back" ? void d.takeBackVoice() : d.setTeller(e.target.value as View["teller"]))}>
            <option value="bulbul">the storyteller</option>
            <option value="mine">your own voice</option>
            {v.lent && <option value="back">nobody, take my voice back</option>}
          </select>
        </p>
        {Object.keys(v.memories).length > 0 && (
          <label className="ahead">
            Look ahead
            <input type="range" min={0} max={FURTHEST_DAYS} value={v.ahead} onChange={(e) => d.lookAhead(Number(e.target.value))} />
            <output>{v.ahead === 0 ? "Today" : v.ahead === 1 ? "Tomorrow" : `In ${v.ahead} days`}</output>
          </label>
        )}
        <button onClick={d.openMake}>Make your own world</button>
      </div>
    </section>
  );
}

const letters = new Intl.Segmenter("en", { granularity: "grapheme" });
/** A title loses its letters as its world is forgotten. */
function Fading({ text, life }: { text: string; life: number | undefined }) {
  if (life === undefined || life > 0.98) return text;
  return (
    <span role="img" aria-label={text}>
      {[...letters.segment(text)].map(({ segment, index }) => (
        <span key={index} style={{ opacity: Math.max(0.3, Math.min(1, 1 + (life * 1.25 - ((index * 7 + 3) % 11) / 11) * 4)) }}>
          {segment}
        </span>
      ))}
    </span>
  );
}
