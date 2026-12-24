import { answer, ApiFailure, lend, listen, look, makeWorld, recall, translate, voice, type Lent } from "@/lib/client";
import { clipsFor, type Clip } from "@/lib/clips";
import { DEMO } from "@/lib/demo";
import { ownWords, reduce, START, type Event, type Game } from "@/lib/game";
import { langOf } from "@/lib/language";
import { readMemories, remember, vitality, writeMemories, type Memories } from "@/lib/review";
import type { Beat, Lang, Score, Voice, World } from "@/lib/types";
import { CannotOpen, openFile, type Opened } from "@/lib/files";
import { PAGE_MIN } from "@/lib/page-limits";
import { TOLD } from "@/lib/translations";
import { vault } from "@/lib/vault";
import { WORLDS } from "@/lib/worlds";
import { Ear } from "./ear";
import type { Fonts } from "./glyphs";
import { Sound } from "./sound";
import { openPicture } from "./scenes";
import { Stage } from "./stage";
import { sampleVoice, Teller, type Told } from "./teller";

export type Lines = Record<string, { passage: string; question: string }>;
export type View = {
  ready: boolean;
  screen: "title" | "sky" | "make" | "lend" | "world";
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
  /** The story being made: told aloud, typed, or both. */
  draft: string;
  telling: boolean;
  /** The draft has a recording behind it. */
  told: boolean;
  /** Pages in the book just opened, while the reader says where to start. */
  book: number;
  /** Who reads: Bulbul, or the voice lent in this browser. */
  teller: "bulbul" | "mine";
  lent: boolean;
  lending: "no" | "recording" | "checking";
  /** The pages turn by themselves. */
  auto: boolean;
  held: boolean;
  skipped: boolean;
};

const LENT_KEY = "voice:mine";
const TELLER_KEY = "smriti.teller.v1";
const PAGES_KEY = "smriti.pages.v1";
/** The sky holds eight worlds, and four are built in. */
const PAGES_MAX = 4;

const SAY: Record<string, string> = {
  offline: "The connection dropped. Check it, then try again.",
  busy: "Many readers are here at once. Wait a minute, then try again.",
  resting: "The listeners are resting. You can still read, and hear “Watch it happen”.",
  bad_input: "That didn’t come through. Try once more.",
  try_again: "Something slipped. Please try again.",
  nothing_seen: "I could not see a page or a drawing there. Hold it flat, in good light, and fill the picture with it.",
  no_consent: "I need to hear you say that this is your own voice, and that you lend it. Please read the whole line aloud.",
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
    draft: "",
    telling: false,
    told: false,
    book: 0,
    teller: "bulbul",
    lent: false,
    lending: "no",
    auto: false,
    held: false,
    skipped: false,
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
      await Promise.all(this.view.worlds.map(openPicture));
      if (visit !== this.visit) return;
      void stage.showSky(this.view.worlds, this.vital(), 0, true);
      this.set({ ready: true, moving: false });
      this.lent = (await vault.get<Lent>(LENT_KEY)) ?? null;
      if (this.lent && visit === this.visit) this.set({ lent: true, teller: readTeller() });
    } catch (e) {
      console.error(e);
      this.set({ failed: true });
    }
  }
  stop() {
    this.visit++;
    void this.ear?.close();
    this.teller?.cancel();
    this.sample?.cancel();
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

  // ---- making a world of your own ----

  private teller: Teller | null = null;
  private recorded: Told | null = null;
  openMake = () => this.set({ screen: "make", notice: "", book: 0 });
  closeMake = () => {
    this.teller?.cancel();
    this.teller = null;
    this.stage?.setVoice(0);
    this.set({ screen: "sky", notice: "", telling: false });
  };
  write = (draft: string) => this.set({ draft, told: this.view.told && draft.trim() !== "" });

  /** Tell a story aloud. It is written down as it is told, and the recording is kept with it. */
  tellStory = async () => {
    if (this.opening || this.teller || this.view.thinking) return;
    this.opening = true;
    this.sound.wake();
    this.set({ notice: "" });
    try {
      const teller = await Teller.start({ text: (draft) => this.set({ draft }), level: (v) => this.stage?.setVoice(v), limit: () => void this.endStory() });
      if (this.view.screen !== "make") return teller.cancel();
      this.teller = teller;
      this.recorded = null;
      this.set({ telling: true, draft: "", told: false });
    } catch {
      this.set({ notice: "I can’t reach a microphone. Type your story instead." });
    } finally {
      this.opening = false;
    }
  };
  endStory = async () => {
    const teller = this.teller;
    if (!teller) return;
    this.teller = null;
    this.set({ telling: false, thinking: true });
    try {
      const told = await teller.finish();
      this.stage?.setVoice(0);
      if (!told.text) return this.set({ thinking: false, notice: "I didn’t hear any words. Try again, or type your story." });
      this.recorded = told;
      this.set({ thinking: false, draft: told.text, told: true });
    } catch (e) {
      this.set({ thinking: false, notice: explain(e) });
    }
  };

  makePage = async (listen: boolean) => {
    const text = this.view.draft.trim();
    if (this.view.thinking || this.view.telling) return;
    this.set({ thinking: true, notice: "" });
    try {
      const world = await makeWorld(text);
      if (this.recorded && this.view.told) {
        world.subtitle = "Told by you";
        world.note = "Your story, in your words. AI chose the pictures.";
        await this.keepVoice(world, this.recorded);
      }
      this.recorded = null;
      this.set({ draft: "", told: false });
      await this.addWorld(world);
      await this.open(listen ? "listen" : "read");
    } catch (e) {
      const unusable = e instanceof ApiFailure && e.code === "bad_input";
      this.set({ thinking: false, notice: unusable ? "I couldn’t build a world from that. Try a paragraph that tells a story or explains something." : explain(e) });
    }
  };

  /** Puts a new world in the sky, last, and lets the oldest one go when the sky is full. */
  private async addWorld(world: World) {
    const all = [...this.view.worlds.filter((w) => w.madeByAI), world];
    const mine = all.slice(-PAGES_MAX);
    all.slice(0, -PAGES_MAX).forEach((w) => void vault.drop(`told:${w.id}:`));
    const worlds = [...WORLDS, ...mine];
    savePages(mine);
    await openPicture(world);
    this.set({ worlds, focus: worlds.length - 1, thinking: false, screen: "sky" });
  }

  // ---- showing a drawing, a page or a book ----

  private bookOpen: Extract<Opened, { kind: "book" }> | null = null;
  bring = async (file: Blob) => {
    if (this.view.thinking || this.view.telling) return;
    this.sound.wake();
    this.set({ thinking: true, notice: "", book: 0 });
    try {
      const it = await openFile(file);
      if (it.kind === "text") this.fill(it);
      else if (it.kind === "picture") await this.lookAt(it.send, it.keep);
      else if (it.pages <= 3) await this.lookAt(await it.from(1));
      else {
        this.bookOpen = it;
        this.set({ thinking: false, book: it.pages });
      }
    } catch (e) {
      this.set({ thinking: false, notice: cannotOpen(e) });
    }
  };
  readFrom = async (page: number) => {
    if (!this.bookOpen || this.view.thinking) return;
    this.set({ thinking: true, notice: "" });
    try {
      await this.lookAt(await this.bookOpen.from(page));
    } catch (e) {
      this.set({ thinking: false, notice: cannotOpen(e) });
    }
  };
  private async lookAt(file: Blob, picture?: string) {
    const seen = await look(file, this.view.lang);
    if (this.view.screen !== "make") return this.set({ thinking: false });
    if ("text" in seen) return this.fill(seen);
    await this.addWorld({ ...seen.world, picture });
    await this.open("listen");
  }
  /** Words that were read for the reader wait in the draft, to be checked first. */
  private fill({ text, cut }: { text: string; cut: boolean }) {
    this.recorded = null;
    const notice = text.length < PAGE_MIN ? "I found only a few words there. Add a little more." : cut ? "That is as much as one world can hold. Check the words, then make it." : "Here is what I read. Check the words, then make it.";
    this.set({ thinking: false, draft: text, told: false, book: 0, notice });
  }

  /** Files the teller's recording, and notes where each part of the story is in it. */
  private async keepVoice(world: World, told: Told) {
    const found = clipsFor(world.beats.map((b) => b.passage), told.spoken);
    const clips: Record<string, Clip[]> = {};
    world.beats.forEach((b, i) => {
      const c = found[i];
      if (c) clips[b.id] = c;
    });
    if (!Object.keys(clips).length) return;
    try {
      await Promise.all(told.pieces.map(async (p, n) => vault.put(`told:${world.id}:${n}`, await p.arrayBuffer())));
      world.clips = clips;
    } catch {
      this.set({ notice: "There was no room to keep the recording, so Bulbul will read this story." });
    }
  }

  removeWorld = async (id: string) => {
    if (this.view.moving) return;
    const worlds = this.view.worlds.filter((w) => w.id !== id || !w.madeByAI);
    if (worlds.length === this.view.worlds.length) return;
    const memories = { ...this.view.memories };
    delete memories[id];
    writeMemories(memories);
    savePages(worlds.filter((w) => w.madeByAI));
    void vault.drop(`told:${id}:`);
    const focus = Math.min(this.view.focus, worlds.length - 1);
    this.set({ worlds, memories, focus, moving: true });
    await this.stage?.showSky(worlds, this.vital(), focus);
    this.set({ moving: false });
  };

  // ---- lending a voice ----

  private lent: Lent | null = null;
  private sample: Awaited<ReturnType<typeof sampleVoice>> | null = null;
  private afterLending: "sky" | "make" = "sky";
  setTeller = (teller: "bulbul" | "mine") => {
    if (teller === "mine" && !this.lent) return this.openLend();
    this.set({ teller });
    writeTeller(teller);
  };
  openLend = () => {
    this.afterLending = this.view.screen === "make" ? "make" : "sky";
    this.set({ screen: "lend", notice: "" });
  };
  closeLend = () => {
    this.sample?.cancel();
    this.sample = null;
    this.stage?.setVoice(0);
    this.set({ screen: this.afterLending, notice: "", lending: "no" });
  };
  startSample = async () => {
    if (this.opening || this.sample || this.view.lending !== "no") return;
    this.opening = true;
    this.sound.wake();
    this.set({ notice: "" });
    try {
      const sample = await sampleVoice({ level: (v) => this.stage?.setVoice(v), limit: () => void this.endSample() });
      if (this.view.screen !== "lend") return sample.cancel();
      this.sample = sample;
      this.set({ lending: "recording" });
    } catch {
      this.set({ notice: "I can’t reach a microphone, and I need to hear you to borrow your voice." });
    } finally {
      this.opening = false;
    }
  };
  endSample = async () => {
    const sample = this.sample;
    if (!sample) return;
    this.sample = null;
    this.set({ lending: "checking" });
    try {
      const wav = await sample.finish();
      this.stage?.setVoice(0);
      const lent = await lend(wav);
      await vault.put(LENT_KEY, lent);
      this.lent = lent;
      writeTeller("mine");
      this.set({ lent: true, teller: "mine", lending: "no", screen: this.afterLending });
    } catch (e) {
      const short = e instanceof ApiFailure && e.code === "bad_input";
      this.set({ lending: "no", notice: short ? "That was too short. Read the whole line, slowly." : explain(e) });
    }
  };
  /** Deletes the sample and everything that was ever spoken with it in this browser. */
  takeBackVoice = async () => {
    const lent = this.lent;
    this.lent = null;
    writeTeller("bulbul");
    this.set({ lent: false, teller: "bulbul" });
    await vault.drop(LENT_KEY);
    if (lent) await vault.drop(`said:${lent.permit.slice(-16)}|`);
  };

  // ---- inside a world ----

  open = async (mode: "read" | "recall" | "listen") => {
    if (this.view.moving) return;
    const world = this.view.worlds[this.view.focus];
    const visit = ++this.visit;
    this.sound.wake();
    this.set({ moving: true, notice: "", heard: "", lines: {}, auto: mode === "listen", skipped: false, held: false });
    const lines = await this.translated(world);
    if (visit !== this.visit) return;
    this.set({ screen: "world", lines });
    this.send({ type: "OPEN", world, recall: mode === "recall" });
    await this.stage?.enter(world, mode === "recall" ? "recall" : "read");
    if (visit !== this.visit) return;
    if (mode === "recall") return this.set({ moving: false });
    if (mode === "listen") {
      this.set({ moving: false });
      return this.playThrough();
    }
    void this.readAloud(world.beats[0]);
    this.prepare(world.beats[1]);
    void this.stage?.build(0);
    this.set({ moving: false });
  };

  /** Story time: every page is read aloud, its picture grows, and the next one follows. */
  private async playThrough() {
    if (!(await this.tellAll())) return;
    this.send({ type: "END" });
    this.set({ auto: false });
  }
  private skip = () => {};
  /** For someone watching the demonstration who has heard enough of the story. */
  skipAhead = () => {
    this.set({ skipped: true });
    this.skip();
    this.sound.hush();
  };
  /** Resolves to whether the story was told to its end. */
  private async tellAll(): Promise<boolean> {
    const visit = this.visit;
    const cut = new Promise<void>((done) => (this.skip = done));
    const beats = this.view.game.world!.beats;
    for (let i = this.view.game.step; i < beats.length; i++) {
      if (i > this.view.game.step) this.send({ type: "NEXT" });
      void this.stage?.build(i);
      if (this.view.skipped) {
        await pause(600);
        if (visit !== this.visit) return false;
        continue;
      }
      const text = this.view.lines[beats[i].id]?.passage ?? "";
      this.prepare(beats[i + 1]);
      const read = this.readAloud(beats[i]).then((spoke) => (spoke ? undefined : pause(1200 + text.length * 62)));
      await Promise.race([Promise.all([read, pause(3600)]), cut]);
      while (this.view.held && visit === this.visit) await pause(120);
      await pause(i === beats.length - 1 ? 1500 : 650);
      if (visit !== this.visit || !this.view.auto) return false;
    }
    return true;
  }
  /** Fetches the next voice while this one is still speaking, so the story never waits. */
  private prepare(beat?: Beat) {
    const world = this.view.game.world;
    const text = beat && this.view.lines[beat.id]?.passage;
    if (!world || !beat || !text || world.clips?.[beat.id]) return;
    void voice(text, this.speaksIn(world), "narrator", this.source(beat, "p")).catch(() => {});
  }
  hold = () => {
    if (!this.view.auto) return;
    const held = !this.view.held;
    this.sound.hold(held);
    this.set({ held });
  };
  again = async () => {
    if (this.view.game.phase !== "heard" && this.view.game.phase !== "alive") return;
    await this.open("listen");
  };

  private speaksIn(world: World): Lang {
    return world.madeByAI ? langOf(world.beats.map((b) => b.passage).join(" ")) : this.view.lang;
  }

  private async translated(world: World): Promise<Lines> {
    const own: Lines = Object.fromEntries(world.beats.map((b) => [b.id, { passage: b.passage, question: b.question }]));
    const lang = this.speaksIn(world);
    if (world.madeByAI || lang === "en-IN") return own;
    const told = TOLD[lang]?.[world.id];
    if (told) return Object.fromEntries(world.beats.map((b) => [b.id, { passage: told.beats[b.id][0], question: told.beats[b.id][1] }]));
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

  /** Resolves to whether anything was heard. The words are on the page, so a missing voice never stops the reader. */
  private async speak(text: string, who: Voice, from: { file?: string; lent?: Lent }): Promise<boolean> {
    const world = this.view.game.world;
    if (!world || !text) return false;
    const visit = this.visit;
    const turn = ++this.turnToSpeak;
    const free = () => visit === this.visit && turn === this.turnToSpeak && !this.view.listening && !this.opening;
    const lang = this.speaksIn(world);
    try {
      // If a lent voice cannot be reached, the storyteller steps in.
      const data = await voice(text, lang, who, from).catch((e) => {
        if (from.lent) return voice(text, lang, who, { file: from.file });
        throw e;
      });
      if (!free()) return false;
      await this.sound.say(data);
      return true;
    } catch {
      return false;
    }
  }
  /** A page turned quickly leaves an older line still loading. Only the newest may speak. */
  private turnToSpeak = 0;

  private source(beat: Beat, kind: "p" | "q"): { file?: string; lent?: Lent } {
    const { world } = this.view.game;
    if (!world || this.view.demo) return { file: `/voice/${world?.id}-${beat.id}-${kind}.mp3` };
    // The lent voice tells the story. In the built-in worlds the characters keep their own.
    const lent = this.view.teller === "mine" && this.lent && (kind === "p" || world.madeByAI) ? this.lent : undefined;
    return { lent, file: !lent && !world.madeByAI && this.view.lang === "en-IN" ? `/voice/${world.id}-${beat.id}-${kind}.mp3` : undefined };
  }
  private async readAloud(beat: Beat): Promise<boolean> {
    const world = this.view.game.world;
    const clips = world?.clips?.[beat.id];
    if (world && clips && (await this.replay(world.id, clips))) return true;
    return this.speak(this.view.lines[beat.id]?.passage ?? "", "narrator", this.source(beat, "p"));
  }
  /** Plays the teller's own recording of a passage. */
  private async replay(id: string, clips: Clip[]): Promise<boolean> {
    const visit = this.visit;
    const turn = ++this.turnToSpeak;
    for (const c of clips) {
      const data = await vault.get<ArrayBuffer>(`told:${id}:${c.piece}`);
      if (visit !== this.visit || turn !== this.turnToSpeak || this.view.listening) return true;
      if (!data) return false;
      try {
        await this.sound.say(data, c);
      } catch {
        return false;
      }
    }
    return true;
  }
  private ask() {
    const { world, asking } = this.view.game;
    const beat = world?.beats.find((b) => b.id === asking);
    if (beat) void this.speak(this.view.lines[beat.id]?.question ?? "", beat.asker, this.source(beat, "q"));
  }

  next = async () => {
    const { game, moving } = this.view;
    if ((game.phase !== "read" && game.phase !== "heard") || moving || !game.world) return;
    this.turnToSpeak++;
    this.sound.hush();
    const visit = this.visit;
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
      const score = await answer(beat.question, text, { id: beat.id, text: beat.reply ?? beat.fact }).catch((e) => {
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
    this.set({ moving: true, listening: false, thinking: false, demo: false, notice: "", heard: "", auto: false, held: false });
    this.sound.hold(false);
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
    this.set({ screen: "world", demo: true, auto: true, skipped: false, held: false, focus: 0, moving: true, notice: "", heard: "", lang: "en-IN", lines: await this.translated({ ...world, madeByAI: true }) });
    this.send({ type: "OPEN", world });
    await this.stage?.enter(world, "read");
    if (!here()) return;
    this.set({ moving: false });
    if (!(await this.tellAll())) return;
    this.set({ auto: false });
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
const cannotOpen = (e: unknown) => (e instanceof CannotOpen ? "I can’t open that file. I can read photos, PNG, PDF and Word (.docx) files, or you can hold it up to the camera." : explain(e));
function readTeller(): "bulbul" | "mine" {
  try {
    return localStorage.getItem(TELLER_KEY) === "bulbul" ? "bulbul" : "mine";
  } catch {
    return "mine";
  }
}
function writeTeller(t: string) {
  try {
    localStorage.setItem(TELLER_KEY, t);
  } catch {
    // It still holds for this visit.
  }
}
function savePages(w: World[]) {
  try {
    localStorage.setItem(PAGES_KEY, JSON.stringify(w));
  } catch {
    // It still lives for this visit.
  }
}
