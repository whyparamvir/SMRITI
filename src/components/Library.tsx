"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { tagOf } from "@/lib/language";
import { Act } from "./Icon";
import { Notice } from "./Make";
import { Orb } from "./Orb";

/** Somebody says what they feel like reading, and old title pages come off the shelves. */
export function Library({ v, d }: { v: View; d: Director }) {
  if (v.found.length)
    return (
      <section className="found" data-busy={v.thinking ? "" : undefined}>
        <h2 lang={tagOf(v.wish)}>“{v.wish}”</h2>
        <ul>
          {v.found.map((b) => (
            <li key={b.address}>
              <button disabled={v.thinking} onClick={() => void d.readFound(b)}>
                <strong lang={tagOf(b.title)}>{b.title}</strong>
                <span lang={tagOf(b.author)}>{b.author}</span>
              </button>
              <p lang={tagOf(b.why)}>{b.why}</p>
            </li>
          ))}
        </ul>
        {v.thinking ? (
          <p className="busy" role="status">
            {v.doing}
          </p>
        ) : (
          <div className="acts">
            <Act name="search" label="Something else" onClick={d.openLibrary} />
            <Notice v={v} />
          </div>
        )}
      </section>
    );
  return (
    <form
      className="make"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.telling) void d.findBooks();
      }}
    >
      <h2>What do you feel like reading?</h2>
      {!v.thinking && (
        <Orb on={v.telling} start={() => void d.speakWish()} stop={() => void d.endWish()} label="Say what you feel like reading">
          {v.telling ? "Listening" : "Say it"}
          <small>{v.telling ? "Tap when you have said it" : "in any language"}</small>
        </Orb>
      )}
      <Notice v={v} />
      <input className="wish" aria-label="What you feel like reading" value={v.wish} readOnly={v.thinking || v.telling} maxLength={500} onChange={(e) => d.wishFor(e.target.value)} placeholder="or write it: a ghost story for a stormy night" />
      {v.thinking ? (
        <p className="busy" role="status">
          {v.doing}
        </p>
      ) : (
        !v.telling && v.wish.trim().length > 1 && (
          <div className="acts">
            <Act main submit name="search" label="Find it" />
          </div>
        )
      )}
      <p className="quiet">A Sarvam agent looks through free libraries, and opens every book before it offers one.</p>
    </form>
  );
}
