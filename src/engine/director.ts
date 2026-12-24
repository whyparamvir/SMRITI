import { answer, ApiFailure, listen, makeWorld, recall, translate, voice } from "@/lib/client";
import { DEMO } from "@/lib/demo";
import { ownWords, reduce, START, type Event, type Game } from "@/lib/game";
import { langOf } from "@/lib/language";
import { readMemories, remember, vitality, writeMemories, type Memories } from "@/lib/review";
import type { Beat, Lang, Score, Voice, World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";
import { Ear } from "./ear";
import type { Fonts } from "./glyphs";
import { Sound } from "./sound";
import { Stage } from "./stage";

export type Lines = Record<string, { passage: string; question: string }>;
export type View = {
  ready: boolean;
  screen: "title" | "sky" | "paste" | "world";
  game: Game;
  worlds: World[];
  focus: number;
  memories: Memories;
  now: number;
  lang: Lang;
  /** Passages and questions in the chosen language. */
  lines: Lines;
  /** What the reader has said, as it is understood. */
  heard: string;
  listening: boolean;
  thinking: boolean;
  /** True while the world is moving and input should wait. */
  moving: boolean;
  notice: string;
  muted: boolean;
  demo: boolean;
  failed: boolean;
};

const PAGES_KEY = "smriti.pages.v1";
const PAGES_MAX = 5;

const SAY: Record<string, string> = {
  offline: "The connection dropped. Check it, then try again.",
  busy: "Many readers are here at once. Wait a minute, then try again.",
  resting: "The listeners are resting. You can still read, and hear “Watch it happen”.",
  bad_input: "That didn’t come through. Try once more.",
  try_again: "Something slipped. Please try again.",
};
const explain = (e: unknown) => SAY[e instanceof ApiFailure ? e.code : "try_again"] ?? SAY.try_again;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs the evening: it owns the picture, the sound, the microphone and the rules,
 * and gives React one plain object to draw.
 */
export class Director {
  private view: View = {
    ready: false,
    screen: "title",
    game: START,
    worlds: WORLDS,
    focus: 0,
    memories: {},
    now: 0,
    lang: "en-IN",
    lines: {},
    heard: "",
    listening: false,
    thinking: false,
    moving: true,
    notice: "",
    muted: false,
    demo: false,
    failed: false,
  };
  private watchers = new Set<() => void>();
  stage: Stage | null = null;
  readonly sound = new Sound();
  private ear: Ear | null = null;
  private opening = false;
  private pieces: string[] = [];
  private peeking = false;
  /** Changes whenever the reader goes somewhere else; late work checks it and stops. */
  private visit = 0;
  private local = new Map<string, Lines>();

  subscribe = (f: () => void) => {
    this.watchers.add(f);
    return () => void this.watchers.delete(f);
  };
  snapshot = () => this.view;
  private set(v: Partial<View>) {
    this.view = { ...this.view, ...v };
    this.watchers.forEach((f) => f());
  }
  private send(e: Event) {
    this.set({ game: reduce(this.view.game, e) });
    return this.view.game;
  }

  async start(canvas: HTMLCanvasElement, fonts: Fonts) {
    const visit = ++this.visit;
    try {
      const stage = await Stage.create(canvas, fonts);
      if (visit !== this.visit) return stage.dispose();
      this.stage = stage;
      stage.onCue = (c) => this.sound.cue(c);
      this.set({ worlds: [...WORLDS, ...loadPages()], memories: readMemories(), now: Date.now() });
      void stage.showSky(this.view.worlds, this.vital(), 0, true);
      this.set({ ready: true, moving: false });
    } catch (e) {
      console.error(e);
      this.set({ failed: true });
    }
  }
  stop() {
    this.visit++;
    void this.ear?.close();
    this.sound.hush();
    this.stage?.dispose();
    this.stage = null;
  }

  private vital() {
    const { worlds, memories } = this.view;
    const now = Date.now();
    // Never read is not the same as fading: it waits, dim but whole.
    return worlds.map((w) => (memories[w.id] ? 0.25 + 0.75 * vitality(memories[w.id], now) : 0.86));
  }

  // ---- the sky ----

  enterSky = () => {
    this.sound.wake();
    this.set({ screen: "sky", notice: "" });
    this.stage?.focus(this.view.focus, this.view.worlds.length);
  };
  turn = (d: number) => this.look(this.view.focus + d);
  look = (i: number) => {
    if (this.view.screen !== "sky" || this.view.moving) return;
    const focus = Math.max(0, Math.min(this.view.worlds.length - 1, i));
    this.set({ focus });
    this.stage?.focus(focus, this.view.worlds.length);
  };
  setLang = (lang: Lang) => this.set({ lang });
  toggleMute = () => {
    this.sound.mute(!this.view.muted);
    this.set({ muted: !this.view.muted });
  };
  openPaste = () => this.set({ screen: "paste", notice: "" });
  closePaste = () => this.set({ screen: "sky", notice: "" });

  makePage = async (text: string) => {
    if (this.view.thinking) return;
    this.set({ thinking: true, notice: "" });
    try {
      const world = await makeWorld(text);
      const mine = [...this.view.worlds.filter((w) => w.madeByAI), world].slice(-PAGES_MAX);
      const worlds = [...WORLDS, ...mine];
      savePages(mine);
      this.set({ worlds, focus: worlds.length - 1, thinking: false, screen: "sky" });
      await this.open("read");
    } catch (e) {
      const unusable = e instanceof ApiFailure && e.code === "bad_input";
      this.set({ thinking: false, notice: unusable ? "I couldn’t build a world from that. Try a paragraph that tells a story or explains something." : explain(e) });
    }
  };

  // ---- inside a world ----

  open = async (mode: "read" | "recall") => {
    if (this.view.moving) return;
    const world = this.view.worlds[this.view.focus];
    const visit = ++this.visit;
    this.sound.wake();
    this.set({ moving: true, notice: "", heard: "", lines: {} });
    const lines = await this.translated(world);
    if (visit !== this.visit) return;
    this.set({ screen: "world", lines });
    this.send({ type: "OPEN", world, recall: mode === "recall" });
    await this.stage?.enter(world, mode);
    if (visit !== this.visit) return;
    if (mode === "recall") return this.set({ moving: false });
    this.readAloud(world.beats[0]);
    void this.stage?.build(0);
    this.set({ moving: false });
  };

  private speaksIn(world: World): Lang {
    return world.madeByAI ? langOf(world.beats.map((b) => b.passage).join(" ")) : this.view.lang;
  }

  private async translated(world: World): Promise<Lines> {
    const own: Lines = Object.fromEntries(world.beats.map((b) => [b.id, { passage: b.passage, question: b.question }]));
    const lang = this.speaksIn(world);
    if (world.madeByAI || lang === "en-IN") return own;
    const key = `${world.id}|${lang}`;
    const known = this.local.get(key);
    if (known) return known;
    try {
      const t = await translate(world.beats.flatMap((b) => [b.passage, b.question]), lang);
      const lines: Lines = Object.fromEntries(world.beats.map((b, i) => [b.id, { passage: t[i * 2], question: t[i * 2 + 1] }]));
      this.local.set(key, lines);
      return lines;
    } catch (e) {
      this.set({ notice: `${explain(e)} Reading in English for now.`, lang: "en-IN" });
      return own;
    }
  }

  private async speak(text: string, who: Voice, file?: string) {
    const world = this.view.game.world;
    if (!world || !text) return;
    const visit = this.visit;
    const lang = this.speaksIn(world);
    try {
      const data = await voice(text, lang, who, file);
      if (visit === this.visit && !this.view.listening && !this.opening) await this.sound.say(data);
    } catch {
      // The words are on the page. A missing voice never stops the reader.
    }
  }
  private file(beat: Beat, kind: "p" | "q") {
    const { world } = this.view.game;
    return world && !world.madeByAI && this.view.lang === "en-IN" ? `/voice/${world.id}-${beat.id}-${kind}.mp3` : undefined;
  }
  private readAloud(beat: Beat) {
    return this.speak(this.view.lines[beat.id]?.passage ?? "", "narrator", this.file(beat, "p"));
  }
  private ask() {
    const { world, asking } = this.view.game;
    const beat = world?.beats.find((b) => b.id === asking);
    if (beat) void this.speak(this.view.lines[beat.id]?.question ?? "", beat.asker, this.file(beat, "q"));
  }

  next = async () => {
    const { game, moving } = this.view;
    if (game.phase !== "read" || moving || !game.world) return;
    this.sound.hush();
    const visit = this.visit;
    // A quick reader may turn the page before its letters have landed.
    const g = this.send({ type: "NEXT" });
    if (g.phase === "read") {
      void this.stage?.build(g.step);
      void this.readAloud(game.world.beats[g.step]);
      return;
    }
    this.set({ moving: true });
    await this.stage?.forget(game.world.beats.length);
    if (visit !== this.visit) return;
    this.send({ type: "GONE" });
    this.set({ moving: false });
  };

  /** Moves the picture from one set of parts to the next. */
  private async show(before: Game, after: Game) {
    const beats = after.world?.beats ?? [];
    const visit = this.visit;
    this.set({ moving: true });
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
    for (const i of mended) await this.stage?.mend(i);
    await Promise.all(broken.map((i) => this.stage?.breakPart(i)));
    if (visit !== this.visit) return;
    if (after.phase === "alive" && before.phase !== "alive") {
      this.keep(after);
      void this.stage?.alive();
    }
    this.set({ moving: false });
  }

  private keep(g: Game) {
    if (!g.world || this.view.demo) return;
    const now = Date.now();
    const old = this.view.memories[g.world.id];
    // If the world had to tell most of it, it comes back tomorrow, whatever the schedule said.
    const next = remember(ownWords(g) * 2 >= g.world.beats.length ? old : undefined, now);
    const memories = { ...this.view.memories, [g.world.id]: next };
    writeMemories(memories);
    this.set({ memories, now });
  }

  // ---- remembering ----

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
          onLevel: (v) => this.stage?.setVoice(v),
          onPeek: (blob, n) => void this.peek(blob, n, visit),
          onPiece: (blob, n) => {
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
  private jobs: Promise<void>[] = [];
  /** Pieces whose final transcript has arrived. */
  private wholes = new Set<number>();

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
      const scores = await recall(heard, game.world);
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

  tell = async (text: string) => {
    const clean = text.trim();
    const { game, moving, thinking } = this.view;
    if (!clean || moving || thinking || !["recall", "ask"].includes(game.phase)) return;
    this.sound.hush();
    this.sound.wake();
    const visit = this.visit;
    this.set({ heard: clean, thinking: true, notice: "" });
    try {
      await this.judge(clean);
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
    }
  };

  private async judge(text: string, saved?: Record<string, Score>) {
    const visit = this.visit;
    const before = this.view.game;
    const world = before.world!;
    let event: Event;
    if (before.phase === "ask") {
      const beat = world.beats.find((b) => b.id === before.asking)!;
      const score = await answer(beat.question, text, { id: beat.id, text: beat.fact }).catch((e) => {
        if (saved) return saved[beat.id];
        throw e;
      });
      event = { type: "ANSWER", score };
    } else {
      const scores = await recall(text, world).catch((e) => {
        if (saved) return saved;
        throw e;
      });
      event = { type: "SCORES", scores, final: true };
    }
    if (visit !== this.visit) return;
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

  leave = async () => {
    const visit = ++this.visit;
    const ear = this.ear;
    this.ear = null;
    void ear?.close();
    this.sound.hush();
    this.set({ moving: true, listening: false, thinking: false, demo: false, notice: "", heard: "" });
    const shown = this.stage?.showSky(this.view.worlds, this.vital(), this.view.focus);
    await pause(700);
    if (visit !== this.visit) return;
    this.send({ type: "LEAVE" });
    this.set({ screen: "sky", now: Date.now() });
    await shown;
    if (visit === this.visit) this.set({ moving: false });
  };

  // ---- watch it happen ----

  /** The real game, played by recorded voices. Nothing on screen is faked: the same scoring runs. */
  watch = async () => {
    if (this.view.moving) return;
    this.sound.wake();
    const world = WORLDS[0];
    const visit = ++this.visit;
    const here = () => visit === this.visit;
    this.set({ screen: "world", demo: true, focus: 0, moving: true, notice: "", heard: "", lang: "en-IN", lines: await this.translated({ ...world, madeByAI: true }) });
    this.send({ type: "OPEN", world });
    await this.stage?.enter(world, "read");
    if (!here()) return;
    this.set({ moving: false });
    for (let i = 0; i < world.beats.length; i++) {
      if (i) this.send({ type: "NEXT" });
      void this.stage?.build(i);
      if (i === 0) void this.readAloud(world.beats[0]);
      await pause(i === 0 ? 7600 : 3300);
      if (!here()) return;
    }
    await this.next();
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
      if (data) await this.sound.say(data).catch(() => {});
      else await pause(4000);
      clearInterval(timer);
      this.stage?.setVoice(0);
      if (!here()) return;
      this.set({ listening: false, thinking: true });
      if (line.partial) {
        // Between two tellings the world only gains; it is not questioned yet.
        const scores = await recall(line.text, world).catch(() => line.saved);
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

function loadPages(): World[] {
  try {
    const v = JSON.parse(localStorage.getItem(PAGES_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((w) => w?.scene === "page" && w.madeByAI && Array.isArray(w.beats) && w.beats.length > 1).slice(-PAGES_MAX) : [];
  } catch {
    return [];
  }
}
function savePages(w: World[]) {
  try {
    localStorage.setItem(PAGES_KEY, JSON.stringify(w));
  } catch {
    // It still lives for this visit.
  }
}
