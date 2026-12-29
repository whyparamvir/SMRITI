import { cueAt } from "@/lib/cues";
import { wordsOf } from "@/lib/follow";
import { nextChapter } from "@/lib/progress";
import { wasRead } from "@/lib/resolution";
import type { World } from "@/lib/types";
import { Follower } from "./follower";
import { nextPages } from "./rest";
import { keepRecording, readingOf, saveReading } from "./shelf";
import { Talking } from "./talk";
import { pause, SAY } from "./view";

/** Opens a world and reads through it: page by page, aloud, or being read to. */
export abstract class Pages extends Talking {
  /** Everything the reader has said about this world since it was opened. */
  protected said: string[] = [];

  /** Opens the world in focus at a chapter: the one that comes next, unless another is asked for. */
  open = async (mode: "read" | "listen", from?: number, inMyVoice = false) => {
    if (this.view.moving) return;
    const world = this.view.worlds[this.view.focus];
    const chapter = from ?? nextChapter(this.view.progress, world);
    this.stopAll();
    this.mine = inMyVoice || this.view.teller === "mine" ? readingOf(world.id, this.speaksIn(world)) : null;
    this.set({ auto: mode === "listen", readByYou: inMyVoice });
    const here = await this.dive(world, () => this.send({ type: "OPEN", world, from: chapter }), "read", world.beats.map((_, i) => i < chapter));
    if (!here) return;
    if (world.more) void nextPages(world, this.view.lang).catch(() => {});
    this.set({ moving: false });
    this.shown = performance.now();
    if (mode === "listen") return this.playThrough();
  };

  /** Memory mode: the page is gone, and so are the parts of the picture that the reader has read, or the one chapter that is asked for. */
  recallIt = async (chapter?: string) => {
    if (this.view.moving) return;
    const world = this.view.worlds[this.view.focus];
    const known = chapter ? [chapter] : this.known(world);
    this.stopAll();
    this.set({ readByYou: false });
    if (await this.dive(world, () => this.send({ type: "RECALL", world, known }), "recall", world.beats.map((b) => known.includes(b.id)))) this.set({ moving: false });
  };

  /** Goes into a world. Resolves to whether the reader is still there when it is ready. */
  private async dive(world: World, begin: () => void, mode: "read" | "recall", there: boolean[]): Promise<boolean> {
    const visit = ++this.visit;
    this.said = [];
    this.sound.wake();
    this.set({ moving: true, notice: "", heard: "", lines: {}, skipped: false, held: false, at: 0 });
    // Most books are there at once. Whoever has to wait is told why.
    const slow = setTimeout(() => visit === this.visit && this.set({ thinking: true, doing: "Putting this book into your language." }), 400);
    const lines = await this.translated(world);
    clearTimeout(slow);
    if (visit !== this.visit) return false;
    this.set({ screen: "world", paper: this.view.screen === "world" && this.view.paper, lines, thinking: false });
    begin();
    await this.enter(world, mode, there);
    return visit === this.visit;
  }

  /** The painting, while it is still being prepared. A book waits for it. */
  protected raising: Promise<void> | undefined;

  protected async enter(world: World, mode: "read" | "recall", there: boolean[]) {
    await this.raising;
    const lay = () => this.set({ paper: true });
    if (!this.stage) return lay();
    const at = (i: number, cue: string | number) => {
      const beat = world.beats[i];
      const line = this.view.lines[beat?.id];
      return beat ? cueAt(cue, beat.passage, line?.passage, line?.places) : 0;
    };
    return this.stage.enter(world, mode, there, at, lay);
  }

  /** The chapters that somebody can be asked about: those they have read. In the demonstration, all of them. */
  protected known(world: World): string[] {
    const ids = world.beats.map((b) => b.id);
    const done = this.view.progress[world.id]?.done.filter((id) => ids.includes(id)) ?? [];
    return this.view.demo || !done.length ? ids : done;
  }

  /** A voice, a microphone or a talk ends where it is. What was read stays read. */
  protected stopAll() {
    if (this.view.auto) {
      this.set({ auto: false, held: false });
      this.sound.hold(false);
      this.skip();
    }
    if (this.follower) {
      this.follower.cancel();
      this.follower = null;
      this.level(0);
      this.set({ reading: false });
    }
    return super.stopAll();
  }

  /**
   * On to the next chapter. After the last one the picture is whole, and nothing more is asked.
   * Whoever was reading aloud, or being read to, goes on doing so there.
   */
  next = async () => {
    const { game, moving, reading, auto, demo } = this.view;
    const { world, step } = game;
    if (game.phase !== "read" || moving || !world || demo) return;
    // Someone who turns the pages quickly must not close the book by accident.
    const now = performance.now();
    const last = step === world.beats.length - 1;
    if (last && now - this.turned < 1100) return;
    this.turned = now;
    if (reading) return this.readTo(step, this.wordsIn(step).length);
    // Somebody who reads in silence turns the page when they have read it.
    const left = this.wordsIn(step).length - this.view.at;
    if (!auto && wasRead(left, now - this.shown)) this.count(left);
    this.shown = now;
    this.stopAll();
    this.set({ at: 0 });
    // Whoever turns the page early still gets the whole picture.
    this.stage?.skip(step);
    if (last) return this.end();
    this.send({ type: "NEXT" });
    if (auto) await this.readToMe();
  };
  protected end() {
    void this.stage?.whole();
    this.send({ type: "END" });
  }

  /** From the finished picture into memory mode: the wind takes it, before the reader's eyes. */
  letGo = async () => {
    const { game, moving } = this.view;
    if (game.phase !== "heard" || moving || !game.world) return;
    this.hangUp();
    this.hush();
    const visit = this.visit;
    const known = this.known(game.world);
    this.said = [];
    this.set({ moving: true });
    this.send({ type: "FORGET", known });
    await this.stage?.forget(game.world.beats.map((b) => known.includes(b.id)));
    if (visit !== this.visit) return;
    this.send({ type: "GONE" });
    this.set({ moving: false });
  };

  /** When a page was last turned. */
  private turned = 0;
  /** Since when this page has been open. */
  private shown = 0;

  again = async () => {
    if (this.view.game.phase !== "heard" && this.view.game.phase !== "alive") return;
    const { world } = this.view.game;
    const mine = this.view.readByYou ? readingOf(world!.id, this.speaksIn(world!)) : null;
    await this.open("listen", mine ? Math.max(0, world!.beats.findIndex((b) => mine.clips[b.id])) : 0, !!mine);
  };

  // ---- a page that is painted as it is read ----

  protected follower: Follower | null = null;

  private wordsIn(i: number) {
    return wordsOf(this.view.lines[this.view.game.world!.beats[i].id]?.passage ?? "");
  }

  /** Everything up to this word has been read. Those words have left the page, and the picture has grown by as much. */
  private reach(step: number, at: number) {
    let from = this.view.at;
    while (this.view.game.step < step) {
      const all = this.wordsIn(this.view.game.step).length;
      this.stage?.read(this.view.game.step, all, all);
      this.count(all - from);
      from = 0;
      this.shown = performance.now();
      this.send({ type: "NEXT" });
    }
    this.count(at - from);
    this.stage?.read(step, at, this.wordsIn(step).length);
    this.set({ at });
  }

  /** All the words of the open book, and which of them each passage begins with. */
  private get wording() {
    const words = this.view.game.world!.beats.map((_, i) => this.wordsIn(i));
    return { all: words.flat(), starts: words.map((_, i) => words.slice(0, i).flat().length) };
  }
  /** So many words of the book have been read. What was painted earlier stays. Tells whether that was the last of them. */
  private cover(words: number): boolean {
    const { all, starts } = this.wording;
    const step = starts.findLastIndex((s, i) => s <= words && (s < all.length || i === 0));
    if (step >= this.view.game.step) this.reach(step, words - starts[step]);
    return words >= all.length;
  }

  /** The reader reads aloud. SMRITI follows, and keeps the recording. */
  readMyself = async () => {
    const { game, moving } = this.view;
    if (moving || game.phase !== "read" || !game.world) return;
    const { visit } = this;
    const turn = this.stopAll();
    const late = () => visit !== this.visit || turn !== this.turn;
    this.sound.wake();
    this.set({ notice: "" });
    const { all, starts } = this.wording;
    const reach = (n: number) => {
      if (late() || this.view.game.phase !== "read") return;
      if (this.cover(n)) void this.stopReading();
    };
    try {
      const ends = [...starts.slice(1), all.length];
      const follower = await Follower.start(all, starts[game.step] + this.view.at, ends, {
        reach,
        level: this.level,
        limit: () => void this.stopReading(),
        deaf: () => {
          if (late() || !this.view.reading) return;
          this.follower?.cancel();
          this.follower = null;
          this.level(0);
          this.set({ reading: false, notice: SAY.deaf });
        },
      });
      if (late()) return follower.cancel();
      this.follower = follower;
      this.reach(this.view.game.step, this.view.at);
      this.set({ reading: true });
    } catch {
      if (!late()) this.set({ notice: "I can’t reach a microphone. Let the narrator read it to you." });
    }
  };

  /** The reader presses a word: everything up to it has been read. It works with or without a microphone. */
  readTo = (step: number, word: number) => {
    const { game, moving, auto, noting, talk } = this.view;
    if (moving || auto || talk || noting === "hearing" || game.phase !== "read" || step < game.step) return;
    const words = this.wording.starts[step] + word;
    this.follower?.move(words);
    if (!this.cover(words)) return;
    if (this.follower) return void this.stopReading();
    this.end();
  };

  stopReading = async () => {
    const { follower, visit } = this;
    const { world } = this.view.game;
    if (!follower || !world) return;
    this.follower = null;
    this.set({ reading: false });
    this.level(0);
    const { told, at } = await follower.finish();
    if (visit !== this.visit || this.view.game.phase !== "read") return;
    const last = world.beats.length - 1;
    const total = world.beats.reduce((n, _, i) => n + this.wordsIn(i).length, 0);
    // The very last word is easily lost to a falling voice.
    if (at < total - 2) return;
    this.reach(last, this.wordsIn(last).length);
    const lang = this.speaksIn(world);
    const passages = world.beats.map((b): [string, string] => [b.id, this.view.lines[b.id]?.passage ?? ""]);
    const kept = told && (await keepRecording("read", world.id, passages, told).catch(() => null));
    if (kept) saveReading(kept, lang);
    if (visit !== this.visit) return;
    this.set({ readByYou: !!kept });
    this.end();
  };

  // ---- being read to ----

  /** The narrator takes over from the passage the reader is at. */
  readToMe = async () => {
    if (this.view.moving || this.view.game.phase !== "read") return;
    this.stopAll();
    this.sound.wake();
    this.set({ auto: true, notice: "" });
    await this.playThrough();
  };

  /** The words leave the page in time with the voice that reads them. Without a voice, at a reader's pace. */
  private paintAlong(step: number, silentFor: () => number): () => void {
    const words = this.wordsIn(step);
    const ends = words.map((_, i) => words.slice(0, i + 1).join(" ").length);
    const timer = setInterval(() => {
      const heard = Math.max(this.sound.progress() ?? 0, silentFor()) * (ends.at(-1) ?? 0);
      const at = ends.filter((e) => e <= heard).length;
      if (at > this.view.at && this.view.game.step === step) this.reach(step, at);
    }, 100);
    return () => clearInterval(timer);
  }

  /** Story time: every page is read aloud, its picture grows, and the next one follows. */
  private async playThrough() {
    if (!(await this.tellAll())) return;
    this.end();
    this.set({ auto: false });
  }

  /** Resolves to whether the story was told to its end. */
  protected async tellAll(): Promise<boolean> {
    const { visit, turn } = this;
    const here = () => visit === this.visit && turn === this.turn;
    const cut = new Promise<void>((done) => (this.skip = done));
    const world = this.view.game.world!;
    const beats = world.beats;
    for (let i = this.view.game.step; i < beats.length; i++) {
      if (i > this.view.game.step) this.send({ type: "NEXT" });
      this.set({ at: 0 });
      if (this.view.skipped) {
        this.stage?.skip(i);
        await pause(600);
        if (!here()) return false;
        continue;
      }
      const text = this.view.lines[beats[i].id]?.passage ?? "";
      this.prepare(beats[i + 1]);
      const slow = 1200 + text.length * 62;
      let silent = 0;
      const read = this.readAloud(beats[i]).then((spoke) => {
        if (spoke || !here()) return;
        silent = performance.now();
        return pause(slow);
      });
      this.reach(i, 0);
      const stop = this.paintAlong(i, () => (silent ? (performance.now() - silent) / slow : 0));
      await Promise.race([Promise.all([read, pause(3600)]), cut]);
      stop();
      if (!here()) return false;
      this.reach(i, this.wordsIn(i).length);
      while (this.view.held && here()) await pause(120);
      await pause(i === beats.length - 1 ? 1500 : 650);
      if (!here()) return false;
    }
    return true;
  }

  hold = () => {
    if (!this.view.auto || this.view.demo || this.view.moving) return;
    const held = !this.view.held;
    this.sound.hold(held);
    this.set({ held });
  };

  private skip = () => {};

  /** For someone watching the demonstration who has heard enough of the story. */
  skipAhead = () => {
    this.set({ skipped: true, held: false });
    this.sound.hold(false);
    this.skip();
    this.sound.hush();
  };
}
