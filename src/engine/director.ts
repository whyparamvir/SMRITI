import { answer, listen, recall, type Lent } from "@/lib/client";
import { DEMO } from "@/lib/demo";
import { asked, marksOf, type Event, type Game } from "@/lib/game";
import { readJournal, record, wordsUsed, type Telling } from "@/lib/journal";
import { readNotes } from "@/lib/notes";
import { store } from "@/lib/store";
import { toLang, type Score } from "@/lib/types";
import { vault } from "@/lib/vault";
import { WORLDS } from "@/lib/worlds";
import { Ear } from "./ear";
import type { Fonts } from "./glyphs";
import { LENT_KEY } from "./maker";
import { Pages } from "./pages";
import { openPicture } from "./scenes/drawing";
import { loadShelf } from "./shelf";
import { power, Stage } from "./stage";
import { explain, pause } from "./view";

/**
 * Runs the evening: remembering, and everything before it. It owns the picture, the sound, the
 * microphone and the rules, and gives React one plain object to draw.
 */
export class Director extends Pages {
  /** Changes when the app starts or stops, so that what was being prepared for an earlier start is let go. */
  private life = 0;

  async start(canvas: HTMLCanvasElement, fonts: Fonts, canTalk: boolean) {
    const life = ++this.life;
    const here = () => life === this.life;
    try {
      const can = power();
      this.readMotion();
      this.set({ still: can !== "full", canTalk, worlds: [...WORLDS, ...loadShelf()], notes: readNotes(), now: Date.now() });
      this.keepJournal(readJournal());
      await this.speakIn(toLang(store.get("lang.v1")));
      this.set({ focus: this.mostFaded() });
      await Promise.all(this.view.worlds.map(openPicture));
      if (!here()) return;
      if (can === "full") this.raising = this.raise(canvas, fonts, here);
      this.set({ ready: true, moving: false });
      addEventListener("hashchange", this.arrive);
      await this.arrive();
      this.lent = (await vault.get<Lent>(LENT_KEY)) ?? null;
      if (!here()) return;
      if (this.lent) this.set({ lent: true, teller: store.get("teller.v1") === "bulbul" ? "bulbul" : "mine" });
      await this.raising;
      if (can === "slow") this.painter = await Stage.painter(fonts);
      if (here()) void this.paintCovers();
    } catch (e) {
      console.error(e);
      this.set({ failed: true });
    }
  }

  /** The painting takes a moment to prepare. Until it hangs, everything can already be read and pressed. */
  private async raise(canvas: HTMLCanvasElement, fonts: Fonts, here: () => boolean) {
    try {
      const stage = await Stage.create(canvas, fonts);
      if (!here()) return stage.dispose();
      this.stage = stage;
      stage.onCue = (c) => this.sound.cue(c);
      stage.still(this.view.calm);
      const { screen } = this.view;
      if (screen === "title") void stage.showGlobe(this.view.worlds[this.view.focus], this.fades() ? this.vital() : undefined);
      else if (screen === "cover") void this.feature();
      else if (screen === "gift") void stage.showMaking().then(() => stage.warm(1));
      else if (screen === "make") void stage.showMaking().then(() => this.write(this.view.draft));
      else if (screen !== "world") void stage.shelve();
    } catch (e) {
      console.error(e);
      if (here()) this.set({ still: true });
    }
  }

  /** Covers that are missing are painted one after another, whenever the screen has nothing better to do. */
  private async paintCovers() {
    for (const w of this.view.worlds.filter((w) => w.madeByAI)) {
      await new Promise((idle) => requestIdleCallback(idle, { timeout: 4000 }));
      if (!this.stage && !this.painter) return;
      await this.paintCover(w).catch(() => {});
    }
  }

  stop() {
    this.life++;
    this.visit++;
    removeEventListener("hashchange", this.arrive);
    void this.ear?.close();
    this.teller?.cancel();
    this.sample?.cancel();
    this.letNoteGo();
    this.hangUp();
    this.follower?.cancel();
    this.sound.hush();
    this.stage?.dispose();
    this.painter?.dispose();
    this.stage = this.painter = null;
  }

  /** From the title: to the book that is fading, or to all of them. */
  begin = () => (this.fades() ? this.look(this.view.focus) : this.goHome());
  private fades = () => this.view.memories[this.view.worlds[this.view.focus].id]?.due <= this.view.now;

  /** One step back, from wherever the reader is. Whoever leaves a book has closed it. */
  back = () => {
    const { screen } = this.view;
    if (this.view.noting === "hearing") this.letNoteGo();
    else if (this.view.talk) this.endTalk();
    else if (screen === "world") void this.leave();
    else if (screen === "make" || screen === "library") this.closeMake();
    else if (screen === "lend") this.closeLend();
    else if (screen === "send") this.comeBack();
    else if (screen === "cover" || screen === "gift" || screen === "book") this.goHome();
  };

  leave = async (to: "home" | "cover" = "home") => {
    const visit = ++this.visit;
    const ear = this.ear;
    this.ear = null;
    void ear?.close();
    this.follower?.cancel();
    this.follower = null;
    this.letNoteGo();
    this.hangUp();
    this.sound.hush();
    this.sound.settle();
    this.level(0);
    this.set({ moving: true, landing: false, leaving: true, listening: false, thinking: false, notice: "", heard: "", reading: false });
    this.sound.hold(false);
    const shown = to === "home" ? this.stage?.shelve() : this.feature();
    await pause(700);
    if (visit !== this.visit) return;
    this.send({ type: "LEAVE" });
    this.set({ screen: to, leaving: false, demo: false, auto: false, held: false, now: Date.now() });
    await shown;
    if (visit === this.visit) this.set({ moving: false });
  };

  // ---- remembering ----

  private ear: Ear | null = null;
  private pieces: string[] = [];
  private jobs: Promise<void>[] = [];

  /** Pieces whose final transcript has arrived. */
  private wholes = new Set<number>();

  private peeking = false;

  listen = async () => {
    const { game, moving, listening, thinking } = this.view;
    if (this.opening || listening || thinking || moving || !["recall", "ask"].includes(game.phase)) return;
    this.sound.hush();
    this.sound.wake();
    this.opening = true;
    this.pieces = [];
    this.wholes = new Set();
    this.set({ heard: "", notice: "" });
    const visit = this.visit;
    try {
      const jobs: Promise<void>[] = [];
      const ear = await Ear.open(
        {
          onLevel: this.level,
          onPeek: (blob, n) => void this.peek(blob, n, visit),
          onPiece: (blob, n) => {
            if (visit !== this.visit) return;
            const job = this.hear(blob, n, true);
            // Failures are reported when the reader finishes, not in the middle of a sentence.
            job.catch(() => {});
            jobs.push(job);
          },
        },
        () => void this.finish(),
      );
      this.opening = false;
      if (visit !== this.visit) return void ear.close();
      this.ear = ear;
      this.jobs = jobs;
      this.set({ listening: true });
    } catch {
      this.opening = false;
      this.set({ notice: "I can’t reach a microphone. Type what you remember instead." });
    }
  };

  private async hear(blob: Blob, n: number, whole: boolean) {
    if (blob.size < 800) return;
    const pieces = this.pieces;
    const { text } = await listen(blob);
    // A glimpse sent earlier may answer later. It must never replace the whole piece.
    if (pieces !== this.pieces || (!whole && this.wholes.has(n))) return;
    if (whole) this.wholes.add(n);
    this.pieces[n] = text;
    this.set({ heard: this.pieces.filter(Boolean).join(" ") });
  }

  /** While the reader is still speaking, bring back whatever they have already remembered. */
  private async peek(blob: Blob, n: number, visit: number) {
    if (this.peeking || this.view.game.phase !== "recall") return;
    this.peeking = true;
    try {
      await this.hear(blob, n, false);
      const { game, heard } = this.view;
      if (visit !== this.visit || !this.view.listening || game.phase !== "recall" || !heard || !game.world) return;
      const scores = await recall(heard, asked(game));
      if (visit !== this.visit || !this.view.listening || this.view.game.phase !== "recall") return;
      const before = this.view.game;
      const whole = { ...before, parts: { ...before.parts } };
      const after = this.send({ type: "SCORES", scores, final: false });
      if (after.phase === "alive") void this.finish(true);
      await this.show(whole, after);
    } catch {
      // A missed glimpse does not matter; the full telling is judged at the end.
    } finally {
      this.peeking = false;
    }
  }

  finish = async (already = false) => {
    const ear = this.ear;
    if (!ear) return;
    this.ear = null;
    const visit = this.visit;
    this.set({ listening: false, thinking: !already });
    try {
      await ear.close();
      if (already) return;
      await Promise.all(this.jobs);
      if (visit !== this.visit) return;
      const text = this.pieces.filter(Boolean).join(" ").trim();
      if (!text) return this.set({ thinking: false, notice: "I didn’t hear any words. Try again, or type them." });
      await this.judge(text);
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
    }
  };

  /** Resolves to whether the words arrived. Otherwise the reader still has them, to send again. */
  tell = async (text: string): Promise<boolean> => {
    const clean = text.trim();
    const { game, moving, thinking } = this.view;
    if (!clean || moving || thinking || !["recall", "ask"].includes(game.phase)) return false;
    this.sound.hush();
    this.sound.wake();
    const visit = this.visit;
    this.set({ heard: clean, thinking: true, notice: "" });
    try {
      await this.judge(clean);
      return true;
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
      return false;
    }
  };

  private async judge(text: string, saved?: Record<string, Score>) {
    const visit = this.visit;
    const before = this.view.game;
    const world = before.world!;
    let event: Event;
    if (before.phase === "ask") {
      const beat = world.beats.find((b) => b.id === before.asking)!;
      const score = await answer(beat.question, text, { id: beat.id, text: beat.reply ?? beat.fact }).catch((e) => {
        if (saved) return saved[beat.id];
        throw e;
      });
      event = { type: "ANSWER", score };
    } else {
      const scores = await recall(text, asked(before)).catch((e) => {
        if (saved) return saved;
        throw e;
      });
      event = { type: "SCORES", scores, final: true };
    }
    if (visit !== this.visit) return;
    // Only now, or a telling that failed and was sent again would stand in the memory book twice.
    this.said.push(text);
    // A glimpse may still be landing. Let it finish before moving the world again.
    while (this.view.moving) await pause(60);
    if (visit !== this.visit) return;
    const from = this.view.game;
    const after = this.send(event);
    this.set({ thinking: false });
    await this.show(from, after);
    if (visit !== this.visit) return;
    this.set({ heard: "" });
    if (after.phase === "ask") this.ask();
    if (after.phase === "told") void this.readAloud(world.beats.find((b) => b.id === after.asking)!);
  }

  showMe = async () => {
    if (this.view.moving || this.view.thinking || this.view.listening) return;
    const before = this.view.game;
    const visit = this.visit;
    // From the open question there is nothing being asked yet, so ask about the first gap.
    if (before.phase === "recall") {
      this.send({ type: "SCORES", scores: {}, final: true });
      this.set({ notice: "" });
      return this.ask();
    }
    const after = this.send({ type: "SHOW" });
    this.set({ notice: "" });
    await this.show(before, after);
    if (visit === this.visit && after.phase === "told") void this.readAloud(after.world!.beats.find((b) => b.id === after.asking)!);
  };

  carryOn = async () => {
    const before = this.view.game;
    if (before.phase !== "told" || this.view.moving) return;
    this.sound.hush();
    const after = this.send({ type: "CONTINUE" });
    this.set({ heard: "" });
    await this.show(before, after);
    if (after.phase === "ask") this.ask();
  };

  /** Moves the picture from one set of parts to the next. */
  private async show(before: Game, after: Game) {
    const beats = after.world?.beats ?? [];
    const visit = this.visit;
    this.set({ moving: true, landing: true });
    const back: number[] = [];
    const mended: number[] = [];
    const broken: number[] = [];
    beats.forEach((b, i) => {
      if (before.parts[b.id] === after.parts[b.id]) return;
      if (after.parts[b.id] === "wrong") broken.push(i);
      else if (before.parts[b.id] === "wrong") mended.push(i);
      else back.push(i);
    });
    await this.stage?.restore(back);
    for (const i of mended) if (visit === this.visit) await this.stage?.mend(i);
    if (visit !== this.visit) return;
    await Promise.all(broken.map((i) => this.stage?.breakPart(i)));
    if (visit !== this.visit) return;
    if (after.phase === "alive" && before.phase !== "alive") {
      this.keep(after);
      void this.stage?.alive();
    }
    this.set({ moving: false, landing: false });
  }

  private keep(g: Game) {
    if (!g.world || this.view.demo) return;
    const { journal, lang, lines } = this.view;
    const words = this.said.join(" ").slice(0, 1500);
    const telling: Telling = {
      id: crypto.randomUUID(),
      reader: journal.reader,
      world: g.world.id,
      title: g.world.title,
      at: Date.now(),
      lang,
      marks: marksOf(g),
      words,
      used: wordsUsed(words, g.world.beats.map((b) => lines[b.id]?.passage ?? "")).slice(0, 80),
    };
    this.set({ now: telling.at, ahead: 0 });
    this.keepJournal(record(journal, this.reader, [telling]));
  }

  // ---- watch it happen ----

  /** The real game, played by recorded voices. Nothing on screen is faked: the same scoring runs. */
  watch = async () => {
    if (this.view.moving) return;
    this.sound.wake();
    const world = WORLDS[0];
    const visit = ++this.visit;
    const here = () => visit === this.visit;
    this.set({ screen: "world", paper: false, demo: true, auto: true, skipped: false, held: false, focus: 0, moving: true, notice: "", heard: "", lang: "en-IN", lines: await this.translated({ ...world, madeByAI: true }) });
    this.send({ type: "OPEN", world });
    await this.enter(world, "read", []);
    if (!here()) return;
    this.set({ moving: false });
    if (!(await this.tellAll())) return;
    this.set({ auto: false });
    this.end();
    await this.letGo();
    await pause(1400);
    for (const line of DEMO) {
      if (!here()) return;
      const g = this.view.game;
      if (g.phase !== "recall" && g.phase !== "ask") break;
      if (g.phase === "ask") await pause(2600);
      if (!here()) return;
      this.set({ heard: line.text, listening: true });
      const timer = setInterval(() => this.stage?.setVoice(0.25 + Math.random() * 0.5), 90);
      const data = await fetch(line.file).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      if (!here()) return clearInterval(timer);
      if (data) await this.sound.say(data).catch(() => {});
      else await pause(4000);
      clearInterval(timer);
      this.stage?.setVoice(0);
      if (!here()) return;
      this.set({ listening: false, thinking: true });
      if (line.partial) {
        // Between two tellings the world only gains; it is not questioned yet.
        const scores = await recall(line.text, world.beats).catch(() => line.saved);
        if (!here()) return;
        const before = this.view.game;
        const after = this.send({ type: "SCORES", scores, final: false });
        this.set({ thinking: false });
        await this.show(before, after);
        this.set({ heard: "" });
        await pause(500);
      } else await this.judge(line.text, line.saved);
    }
    // Live scoring can differ from the rehearsal. Whatever is left, the world tells.
    while (here() && ["recall", "ask", "told"].includes(this.view.game.phase)) {
      await pause(2200);
      if (!here()) return;
      if (this.view.game.phase === "told") await this.carryOn();
      else await this.showMe();
    }
  };
}
