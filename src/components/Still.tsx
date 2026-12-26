import type { CSSProperties } from "react";
import type { View } from "@/engine/view";
import { coverOf } from "@/lib/covers";
import { wordsOf } from "@/lib/follow";
import { piece } from "./Home";

/**
 * Stands in for the living painting where a browser has no graphics card to move it with. The finished
 * pictures come instead: a chapter's piece fades in with the words that are read, and the whole of it
 * has as much colour as was remembered.
 */
export function Still({ v }: { v: View }) {
  const { screen, game, at } = v;
  const world = screen === "world" ? game.world : screen === "cover" ? v.worlds[v.focus] : null;
  const cover = world && coverOf(world, v.covers);
  if (screen === "world" && !cover) return <div className="still" data-of="paper" />;
  if (!world || !cover) return <div className="still" data-of={screen === "title" ? "title" : screen === "make" ? "make" : "home"} />;
  if (screen === "cover") return <div className="still" data-of="cover" style={{ backgroundImage: `url(${cover.src})` }} />;
  const beat = world.beats[game.step];
  const reading = game.phase === "read";
  const known = world.beats.filter((b) => game.parts[b.id] === "whole").length / world.beats.length;
  const share = reading ? at / Math.max(1, wordsOf(v.lines[beat.id]?.passage ?? beat.passage).length) : 1;
  const colour = ["recall", "ask", "told"].includes(game.phase) ? known : 1;
  return (
    <div className="still" data-of="paper">
      <b key={reading ? beat.id : "whole"} style={{ ...(reading ? piece(cover.src, cover.looks[game.step]) : { backgroundImage: `url(${cover.src})` }), "--share": share, "--colour": colour } as CSSProperties} />
    </div>
  );
}
