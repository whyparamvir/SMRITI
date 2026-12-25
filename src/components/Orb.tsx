"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

const HOLD_MS = 350;

type Props = { on: boolean; disabled?: boolean; start: () => void; stop: () => void; label: string; children?: ReactNode };

/** The one thing to press and speak into. Hold it, or tap once to start and once to stop. The words beside it answer too. */
export function Orb({ on, disabled, start, stop, label, children }: Props) {
  const pressed = useRef(0);
  const off = disabled && !on;
  return (
    <div className="tell">
      <button
        type="button"
        className="orb"
        data-on={on ? "" : undefined}
        disabled={off}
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
      >
        <Icon name="mic" />
      </button>
      {children && <p onClick={() => !off && (on ? stop() : start())}>{children}</p>}
    </div>
  );
}
