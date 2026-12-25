import { writeNote } from "@/lib/client";
import { NOTE_MAX, withNotes, withoutNote } from "@/lib/notes";
import { Speaker } from "./speaker";
import { recordNote, type Recorder } from "./teller";
import { aside, explain } from "./view";

/** Notes in the margin: said aloud beside a passage, written down, and handed on with the book. */
export abstract class Margin extends Speaker {
  private noting: { recorder: Recorder; book: string; beat: string } | null = null;

  startNote = async () => {
    const { game, moving, reading, auto } = this.view;
    if (this.opening || moving || reading || auto || aside(this.view) || game.phase !== "read" || !game.world) return;
    this.opening = true;
    this.hush();
    this.sound.wake();
    this.set({ notice: "" });
    const visit = this.visit;
    const [book, beat] = [game.world.id, game.world.beats[game.step].id];
    try {
      const recorder = await recordNote({ level: this.level, limit: () => void this.endNote() });
      if (visit !== this.visit) return recorder.cancel();
      this.noting = { recorder, book, beat };
      this.set({ noting: "hearing" });
    } catch {
      this.set({ notice: "I can’t reach a microphone. Allow it in the address bar to leave a note." });
    } finally {
      this.opening = false;
    }
  };

  endNote = async () => {
    const { noting, visit } = this;
    if (!noting) return;
    this.noting = null;
    this.level(0);
    this.set({ noting: "writing" });
    try {
      const text = (await writeNote(await noting.recorder.finish())).slice(0, NOTE_MAX);
      if (text) this.keepNotes(withNotes(this.view.notes, noting.book, [{ id: crypto.randomUUID().slice(0, 13), beat: noting.beat, by: this.reader.name, text }]));
      if (visit === this.visit) this.set({ noting: "no", notice: text ? "" : "I didn’t hear any words. Try again." });
    } catch (e) {
      if (visit === this.visit) this.set({ noting: "no", notice: explain(e) });
    }
  };

  dropNote = (book: string, id: string) => this.keepNotes(withoutNote(this.view.notes, book, id));

  /** The reader walks away while still speaking. */
  protected letNoteGo() {
    this.noting?.recorder.cancel();
    this.noting = null;
    this.set({ noting: "no" });
  }
}
