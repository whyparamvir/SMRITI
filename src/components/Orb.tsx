"use client";

import { useRef } from "react";

const HOLD_MS = 350;

/** The one thing to press and speak into. Hold it, or tap once to start and once to stop. */
export function Orb({ on, disabled, start, stop, label }: { on: boolean; disabled?: boolean; start: () => void; stop: () => void; label: string }) {
  const pressed = useRef(0);
  return (
    <button
      type="button"
      className="orb"
      data-on={on ? "" : undefined}
      disabled={disabled && !on}
      aria-label={on ? "Stop" : label}
      onPointerDown={(e) => {
        if (e.button || on) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pressed.current = performance.now();
        start();
      }}
      onPointerUp={() => {
        const held = performance.now() - pressed.current;
        if (pressed.current && held < HOLD_MS) return void (pressed.current = 0);
        pressed.current = 0;
        stop();
      }}
      onKeyDown={(e) => {
        if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
        e.preventDefault();
        if (on) stop();
        else start();
      }}
    />
  );
}
