import { isBook, pagesOf, wordsOf, type Page } from "@/lib/follow";
import { Follower } from "./follower";
import { nextPages } from "./rest";
import { keepRecording, readingOf, saveReading } from "./shelf";
import { Speaker } from "./speaker";
import { pause } from "./view";

/** Opens a world and reads through it: page by page, aloud, or being read to. */
export abstract class Pages extends Speaker {
  /** Everything the reader has said about this world since it was opened. */
  protected said: string[] = [];

  open = async (mode: "read" | "recall" | "listen", inMyVoice = false) => {
    if (this.view.moving) return;
    const world = this.view.worlds[this.view.focus];
    const visit = ++this.visit;
    this.said = [];
    this.mine = inMyVoice || this.view.teller === "mine" ? readingOf(world.id, this.speaksIn(world)) : null;
    this.sound.wake();
    this.set({ moving: true, notice: "", heard: "", lines: {}, auto: mode === "listen", skipped: false, held: false, at: 0, readByYou: inMyVoice });
    const lines = await this.translated(world);
    if (visit !== this.visit) return;
    this.set({ screen: "world", lines, thinking: false });
    this.send({ type: "OPEN", world, recall: mode === "recall" });
    await this.stage?.enter(world, mode === "recall" ? "recall" : "read");
    if (visit !== this.visit) return;
    if (world.more) void nextPages(world, this.view.lang).catch(() => {});
    if (mode === "recall") return this.set({ moving: false });
    if (mode === "listen") {
      this.set({ moving: false });
      return this.playThrough();
    }
    // A book waits to be read. A child's world begins by itself.
    if (!isBook(world)) {
      void this.readAloud(world.beats[0]);
      this.prepare(world.beats[1]);
      void this.stage?.build(0);
    }
    this.set({ moving: false });
  };

  next = async () => {
    const { game, moving } = this.view;
    if ((game.phase !== "read" && game.phase !== "heard") || moving || !game.world || this.view.reading) return;
    // Someone who turns the pages quickly must not close the book by accident.
    const now = performance.now();
    if (game.phase === "read" && game.step === game.world.beats.length - 1 && now - this.turned < 1100) return;
    this.turned = now;
    this.hush();
    this.set({ at: 0, auto: false });
    const visit = this.visit;
    if (game.phase === "read" && isBook(game.world)) {
      const page = this.pages.findLast((p) => p.from <= game.step)!;
      const after = page.from + page.beats.length;
      for (let i = game.step; i < after; i++) void this.stage?.build(i);
      if (after < game.world.beats.length) {
        while (this.view.game.step < after) this.send({ type: "NEXT" });
        return;
      }
      while (this.view.game.step < after - 1) this.send({ type: "NEXT" });
    }
    // A quick reader may turn the page before its letters have landed.
    const g = this.send({ type: "NEXT" });
    if (g.phase === "read") {
      void this.stage?.build(g.step);
      void this.readAloud(game.world.beats[g.step]);
      this.prepare(game.world.beats[g.step + 1]);
      return;
    }
    this.set({ moving: true });
    await this.stage?.forget(game.world.beats.length);
    if (visit !== this.visit) return;
    this.send({ type: "GONE" });
    this.set({ moving: false });
  };

  /** When a page was last turned. */
  private turned = 0;

  again = async () => {
    if (this.view.game.phase !== "heard" && this.view.game.phase !== "alive") return;
    await this.open("listen", this.view.readByYou);
  };

  // ---- a page that is painted as it is read ----

  protected follower: Follower | null = null;

  private wordsIn(i: number) {
    return wordsOf(this.view.lines[this.view.game.world!.beats[i].id]?.passage ?? "");
  }

  /** The whole pages of the open book. */
  get pages(): Page[] {
    const { game, lines } = this.view;
    return pagesOf(game.world?.beats ?? [], (b) => lines[b.id]?.passage ?? "");
  }

  /** Everything up to this word has been read. Those words have left the page, and the picture has grown by as much. */
  private reach(step: number, at: number) {
    while (this.view.game.step < step) {
      this.stage?.grow(this.view.game.step, 1);
      this.send({ type: "NEXT" });
    }
    this.stage?.grow(step, at / Math.max(1, this.wordsIn(step).length));
    this.set({ at });
  }

  /** The reader reads aloud. SMRITI follows, and keeps the recording. */
  readMyself = async () => {
    const { game, moving } = this.view;
    if (this.opening || this.follower || moving || game.phase !== "read" || !game.world) return;
    this.opening = true;
    this.hush();
    this.sound.wake();
    this.set({ notice: "", auto: false });
    const visit = this.visit;
    const words = game.world.beats.map((_, i) => this.wordsIn(i));
    const starts = words.map((_, i) => words.slice(0, i).flat().length);
    const all = words.flat();
    const reach = (n: number) => {
      if (visit !== this.visit || this.view.game.phase !== "read") return;
      const step = starts.findLastIndex((s, i) => s <= n && (s < all.length || i === 0));
      this.reach(step, n - starts[step]);
      if (n >= all.length) void this.stopReading();
    };
    try {
      const follower = await Follower.start(all, starts[game.step] + this.view.at, {
        reach,
        level: this.level,
        limit: () => void this.stopReading(),
      });
      if (visit !== this.visit) return follower.cancel();
      this.follower = follower;
      this.set({ reading: true });
    } catch {
      this.set({ notice: "I can’t reach a microphone. Let the storyteller read it to you." });
    } finally {
      this.opening = false;
    }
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
    this.stage?.attend();
    this.send({ type: "END" });
  };

  // ---- being read to ----

  /** The storyteller takes over from the passage the reader is at. */
  readToMe = async () => {
    if (this.view.moving || this.view.reading || this.view.auto || this.view.game.phase !== "read") return;
    this.sound.wake();
    this.set({ auto: true, held: false, notice: "" });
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
    this.stage?.attend();
    this.send({ type: "END" });
    this.set({ auto: false });
  }

  /** Resolves to whether the story was told to its end. */
  protected async tellAll(): Promise<boolean> {
    const visit = this.visit;
    const cut = new Promise<void>((done) => (this.skip = done));
    const world = this.view.game.world!;
    const beats = world.beats;
    for (let i = this.view.game.step; i < beats.length; i++) {
      if (i > this.view.game.step) this.send({ type: "NEXT" });
      this.set({ at: 0 });
      if (!isBook(world)) void this.stage?.build(i);
      if (this.view.skipped) {
        await pause(600);
        if (visit !== this.visit) return false;
        continue;
      }
      const text = this.view.lines[beats[i].id]?.passage ?? "";
      this.prepare(beats[i + 1]);
      const slow = 1200 + text.length * 62;
      let silent = 0;
      const read = this.readAloud(beats[i]).then((spoke) => {
        if (spoke || !this.view.auto) return;
        silent = performance.now();
        return pause(slow);
      });
      const stop = isBook(world) ? this.paintAlong(i, () => (silent ? (performance.now() - silent) / slow : 0)) : () => {};
      await Promise.race([Promise.all([read, pause(3600)]), cut]);
      stop();
      if (visit !== this.visit || !this.view.auto) return false;
      if (isBook(world)) this.reach(i, this.wordsIn(i).length);
      while (this.view.held && visit === this.visit) await pause(120);
      await pause(i === beats.length - 1 ? 1500 : 650);
      if (visit !== this.visit || !this.view.auto) return false;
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
