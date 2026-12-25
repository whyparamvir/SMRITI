import { writeNote } from "@/lib/client";
import { NOTE_MAX, withNotes, withoutNote } from "@/lib/notes";
import { Speaker } from "./speaker";
import { recordNote, type Recorder } from "./teller";
import { explain } from "./view";

/** Notes in the margin: said aloud beside a passage, written down, and handed on with the book. */
export abstract class Margin extends Speaker {
  private noting: { recorder: Recorder; book: string; beat: string } | null = null;

  startNote = async () => {
    const { game, moving, noting } = this.view;
    if (moving || noting !== "no" || game.phase !== "read" || !game.world) return;
    const { visit } = this;
    const turn = this.stopAll();
    const late = () => visit !== this.visit || turn !== this.turn;
    this.sound.wake();
    this.set({ notice: "" });
    const [book, beat] = [game.world.id, game.world.beats[game.step].id];
    try {
      const recorder = await recordNote({ level: this.level, limit: () => void this.endNote() });
      if (late()) return recorder.cancel();
      this.noting = { recorder, book, beat };
      this.set({ noting: "hearing" });
    } catch {
      if (!late()) this.set({ notice: "I can’t reach a microphone. Allow it in the address bar to leave a note." });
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

  /** The note is not wanted after all, or the reader walks away while still speaking. */
  letNoteGo = () => {
    this.noting?.recorder.cancel();
    this.noting = null;
    this.level(0);
    this.set({ noting: "no" });
  };

  /** Whoever goes on without a word about the note wants to keep it. */
  protected stopAll() {
    void this.endNote();
    return super.stopAll();
  }
}
