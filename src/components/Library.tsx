"use client";

import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { tagOf } from "@/lib/language";
import { Act, Icon } from "./Icon";
import { Notice } from "./Make";

/** What people ask for: a person, a writer, a mood, a night. */
const EXAMPLES = ["Sherlock Holmes", "Premchand", "A ghost story", "A sea adventure"];

/** Somebody says what kind of story they want, and old title pages come off the shelves. */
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
  const busy = v.thinking || v.telling;
  return (
    <form
      className="make find"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.telling) void d.findBooks();
      }}
    >
      <h2>Find any classic</h2>
      <p>Say what kind of story you want. SMRITI finds a real, famous book that suits, and opens it as a painted book.</p>
      <div className="field">
        <Icon name="search" />
        <input autoFocus aria-label="What kind of story you want" value={v.wish} readOnly={busy} maxLength={500} onChange={(e) => d.wishFor(e.target.value)} placeholder={v.telling ? "I am listening" : "What kind of story do you want?"} />
        {!v.thinking && <Act plain on={v.telling} name="mic" label={v.telling ? "Done" : "Say it"} onClick={() => void (v.telling ? d.endWish() : d.speakWish())} />}
      </div>
      <Notice v={v} />
      {v.thinking ? (
        <p className="busy" role="status">
          {v.doing}
        </p>
      ) : (
        <div className="acts">
          <Act main submit name="search" label="Find it" disabled={v.telling || v.wish.trim().length < 2} />
        </div>
      )}
      {!busy && (
        <div className="examples">
          <p className="quiet">Or try one of these</p>
          <div className="acts">
            {EXAMPLES.map((wish) => (
              <Act
                key={wish}
                label={wish}
                onClick={() => {
                  d.wishFor(wish);
                  void d.findBooks();
                }}
              />
            ))}
          </div>
        </div>
      )}
      <p className="quiet">The books come from Project Gutenberg and Wikisource, two free libraries. You choose from up to three.</p>
    </form>
  );
}
