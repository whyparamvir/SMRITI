"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { wordsOf } from "@/lib/follow";
import { tagOf } from "@/lib/language";

/** Of a whole line that is read at once, only the last words are seen to fly. */
const MOST = 5;
/** Words land around the brush, each a little further round than the one before, so that none covers another. */
const around = (n: number, wide: number) => {
  const a = n * 2.4;
  return [Math.cos(a) * wide * 1.35, Math.sin(a) * wide * 0.75 - wide * 0.3];
};

/** Each word leaves the page as it is spoken, hangs in the picture for a moment, and bursts into what it describes. */
export function Flight({ v, d, page, text }: { v: View; d: Director; page: RefObject<HTMLElement | null>; text: string }) {
  const sky = useRef<HTMLDivElement>(null);
  const { step } = v.game;
  const flown = useRef({ step: -1, next: 0 });
  const busy = v.reading || v.auto;

  useEffect(() => {
    if (flown.current.step !== step) flown.current = { step, next: v.at };
    const words = wordsOf(text);
    // The word that is being spoken goes at once. Without a voice, only those that were pressed go.
    const until = Math.min(words.length, v.at + (busy ? 1 : 0));
    const from = Math.max(flown.current.next, until - MOST);
    flown.current.next = Math.max(flown.current.next, until);
    for (let n = from; n < until; n++) {
      const span = page.current?.querySelectorAll("[data-word]")[n];
      const to = d.stage?.spot(step, n, words.length);
      if (span && to && sky.current) fly(sky.current, words[n], span, to, n, (n - from) * 70, v.calm);
    }
  }, [step, v.at, busy, v.calm, text, page, d]);

  return <div className="flight" ref={sky} lang={tagOf(text)} aria-hidden="true" />;
}

function fly(sky: HTMLElement, word: string, span: Element, to: { x: number; y: number; names: boolean }, n: number, delay: number, calm: boolean) {
  const from = span.getBoundingClientRect();
  const page = span.parentElement!.getBoundingClientRect();
  const last = [...sky.querySelectorAll<HTMLElement>("[data-names]")].at(-1);
  const el = document.createElement("span");
  el.textContent = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
  // Two names in a row are written one above the other.
  if (to.names) el.dataset.names = last?.dataset.names === "high" ? "low" : "high";
  sky.append(el);
  const size = el.offsetHeight;
  const [dx, dy] = to.names ? [0, size * (el.dataset.names === "high" ? -0.75 : 0.3)] : around(n, size * 2.1);
  // Nothing may leave the window, or cover what is still to be read.
  const half = el.offsetWidth / 2 + 12;
  const x = Math.min(innerWidth - half, Math.max(page.right + half, to.x + dx));
  const y = Math.max(size, Math.min(innerHeight - size, to.y + dy));
  const at = (x: number, y: number, k: number, turn = 0) => `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg) scale(${k})`;
  const [x0, y0, k0] = [from.x + from.width / 2, from.y + from.height / 2, Math.min(1, from.height / size)];
  const tilt = ((n * 37) % 9) - 4;
  const start = calm ? { transform: at(x, y, 0.8, tilt), opacity: 0 } : { transform: at(x0, y0, k0), opacity: 1, easing: "cubic-bezier(.3,.1,.2,1)" };
  const life = el.animate(
    [
      start,
      { transform: at(x, y, 1, tilt), opacity: 1, offset: calm ? 0.16 : 0.27 },
      { transform: at(x, y, 1.03, tilt), opacity: 1, offset: 0.62, easing: "ease-in" },
      { transform: at(x, y, 1.5, tilt), opacity: 0 },
    ],
    { duration: to.names ? 1900 : 1550, delay, fill: "backwards" },
  );
  life.finished.finally(() => el.remove()).catch(() => {});
}
