"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { tagOf } from "@/lib/language";

/** In times the size of other words: a page of a book, a page with only a line or two on it, and the least that is easy to read. */
const [PAGE, LINE, LEAST] = [1.45, 1.9, 0.85];

/** A passage, in letters as large as its place on the page allows. */
export function Text({ text, large, children = text }: { text: string; large?: boolean; children?: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = sheet.current!;
    // Its place grows and shrinks with the window, and with what stands beside the print.
    const fit = new ResizeObserver(() => {
      let size = large ? LINE : PAGE;
      delete el.dataset.more;
      do el.style.fontSize = `${size}em`;
      while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth) && (size -= 0.03) > LEAST);
      // Too much even so, as beside a long answer: the last line fades, and the page can be scrolled.
      if (el.scrollHeight > el.clientHeight + 1) el.dataset.more = "";
    });
    fit.observe(el);
    return () => fit.disconnect();
  }, [text, large]);
  return (
    <div className="text" ref={sheet} data-large={large ? "" : undefined} lang={tagOf(text)}>
      {children}
    </div>
  );
}
