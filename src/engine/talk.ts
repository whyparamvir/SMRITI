import { callUp } from "@/lib/client";
import { wordsOf } from "@/lib/follow";
import { figureOf, guestOf } from "@/lib/guests";
import { READ_MAX } from "@/lib/page-limits";
import { Line } from "./line";
import { Margin } from "./margin";
import { explain } from "./view";

/** Somebody on the page talks with the reader. They know what has been read so far, and nothing more. */
export abstract class Talking extends Margin {
  private line: Line | null = null;

  startTalk = async () => {
    const { game, moving, lines, canTalk } = this.view;
    const { world, step, phase } = game;
    if (!canTalk || moving || !world || (phase !== "read" && phase !== "heard")) return;
    const { visit } = this;
    const turn = this.stopAll();
    const late = () => visit !== this.visit || turn !== this.turn;
    this.sound.wake();
    const guest = guestOf(world, step);
    const passages = world.beats.slice(0, step + 1).map((b) => lines[b.id]?.passage ?? b.passage);
    const page = passages.pop()!;
    this.set({ notice: "", talk: { name: guest?.name ?? "", said: "", there: false } });
    // Nobody talks to an empty sheet: whoever is on this page comes into the picture.
    const words = wordsOf(page).length;
    if (phase === "read") this.stage?.read(step, words, words);
    this.stage?.face(step, guest?.cues ?? []);
    const speaks = (said: string) => !late() && this.view.talk && this.set({ talk: { ...this.view.talk, said } });
    try {
      const { line, call } = await Line.open(() => callUp({ book: world.title, read: passages.join("\n\n").slice(-READ_MAX), page, guest, lang: this.speaksIn(world) }), {
        onWords: speaks,
        onSpeech: (samples, rate) => {
          // The picture moves with the voice, at the moment it is heard.
          const loud = Math.min(1, Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / Math.max(1, samples.length)) * 3);
          setTimeout(() => this.line && this.level(loud), this.sound.flow(samples, rate) * 1000);
        },
        onInterrupt: () => this.hush(),
        // The last word is still on its way to the loudspeaker.
        onEnd: () => setTimeout(() => !late() && this.endTalk(), 500),
      });
      if (late() || !this.view.talk) return line.close();
      this.line = line;
      if (!guest) this.stage?.face(step, figureOf(world, step, call.name));
      this.set({ talk: { name: call.name, said: this.view.talk.said || call.start.initial_bot_message || "", there: true } });
    } catch (e) {
      if (late()) return;
      this.hangUp();
      this.set({ notice: e instanceof DOMException ? "I can’t reach a microphone. Allow it in the address bar to talk." : explain(e) });
    }
  };

  endTalk = () => void this.stopAll();

  protected stopAll() {
    this.hangUp();
    return super.stopAll();
  }

  /** The reader goes on, and the line is let go. */
  protected hangUp() {
    this.line?.close();
    this.line = null;
    if (!this.view.talk) return;
    this.stage?.turnAway();
    this.level(0);
    this.set({ talk: null });
  }
}
