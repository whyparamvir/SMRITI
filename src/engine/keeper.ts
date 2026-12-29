import { reduce, type Event } from "@/lib/game";
import type { Gift } from "@/lib/gift";
import { forgetReader, memoriesOf, newReader, record, writeJournal, type Journal, type Reader, type Telling } from "@/lib/journal";
import type { Cover } from "@/lib/covers";
import { withNotes, type Notes } from "@/lib/notes";
import { finished, readProgress, saveProgress, without, type Progress } from "@/lib/progress";
import { haveRead, readResolution, saveResolution, type Resolution } from "@/lib/resolution";
import { DAY, vitality } from "@/lib/review";
import { learn } from "@/lib/say";
import { store } from "@/lib/store";
import { vault } from "@/lib/vault";
import type { Lang, World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";
import { openPicture } from "./scenes/drawing";
import { dropRest } from "./rest";
import { dropRecordings, saveShelf, SHELF_MAX, unpack } from "./shelf";
import { Sound } from "./sound";
import { Stage } from "./stage";
import { FIRST, SAY, type Shelf, type View } from "./view";

/** The book that a new visitor sees first. */

/**
 * Keeps what a reader has: the worlds on their shelves, the book of who remembered what, and the
 * stories that come and go between people.
 */
export abstract class Keeper {
  protected abstract leave: () => Promise<void>;
  protected view: View = FIRST;
  private watchers = new Set<() => void>();
  stage: Stage | null = null;
  /** Paints covers where the stage would be too slow. */
  protected painter: Stage | null = null;
  readonly sound = new Sound();
  protected opening = false;

  /** Changes whenever the reader goes somewhere else; late work checks it and stops. */
  protected visit = 0;

  subscribe = (f: () => void) => {
    this.watchers.add(f);
    return () => void this.watchers.delete(f);
  };

  snapshot = () => this.view;

  protected set(v: Partial<View>) {
    this.view = { ...this.view, ...v };
    this.watchers.forEach((f) => f());
  }

  protected send(e: Event) {
    const before = this.view.game;
    const game = reduce(before, e);
    this.set({ game });
    // A chapter is finished when the next one begins, or the story ends.
    if (before.phase === "read" && !this.view.demo && (game.step > before.step || game.phase === "heard")) this.keepProgress(finished(this.view.progress, before.world!.id, before.world!.beats[before.step].id, Date.now()));
    return game;
  }
  private keepProgress(progress: Progress) {
    saveProgress(this.view.journal.reader, progress);
    this.set({ progress });
  }

  private keepResolution(resolution: Resolution) {
    saveResolution(this.view.journal.reader, resolution);
    this.set({ resolution });
  }
  resolve = (minutes: number) => this.keepResolution({ ...this.view.resolution, minutes });
  /** So many words were read just now: aloud, in silence, or by the narrator. */
  protected count(words: number) {
    if (words > 0 && !this.view.demo) this.keepResolution(haveRead(this.view.resolution, words, Date.now()));
  }

  /** How loud the reader is: the letters stir, and the orb opens. */
  protected level = (v: number) => {
    this.stage?.setVoice(v);
    document.documentElement.style.setProperty("--voice", v.toFixed(2));
  };

  // ---- the shelves ----

  /** How well a world is remembered, today or as many days ahead as the reader looks. */
  protected vital(world = this.view.worlds[this.view.focus]) {
    return vitality(this.view.memories[world.id], Date.now() + this.view.ahead * DAY);
  }
  /** Hangs the painting of the world in focus behind the menu. */
  protected feature = () => this.stage?.feature(this.view.worlds[this.view.focus], this.vital());

  /** To the shelves, where every book is closed. One that was still on its way does not open any more. */
  goHome = () => {
    this.visit++;
    this.sound.wake();
    this.set({ screen: "home", notice: "", gift: null, moving: false, thinking: false, auto: false, now: Date.now() });
    void this.stage?.shelve();
  };

  arrange = (shelf: Shelf) => this.set({ shelf });

  /** Takes a book off the shelf, to see its chapters. */
  look = (i: number) => {
    if (this.view.moving) return;
    this.sound.wake();
    this.set({ screen: "cover", notice: "", focus: i });
    void this.feature();
  };

  /** Shows how the shelves will look some days from now, if nobody comes back. */
  lookAhead = (ahead: number) => {
    this.set({ ahead });
    this.stage?.setVital(this.vital());
  };

  /** The world that has faded most, or the first. */
  protected mostFaded(): number {
    const { worlds, memories, now } = this.view;
    const due = worlds.filter((w) => memories[w.id]?.due <= now).sort((a, b) => memories[a.id].due - memories[b.id].due);
    return due.length ? worlds.indexOf(due[0]) : 0;
  }

  /** Everything on the screen changes to this language, and stays in it. */
  setLang = async (lang: Lang) => {
    store.set("lang.v1", lang);
    await this.speakIn(lang);
  };
  protected async speakIn(lang: Lang) {
    // Without its words the books still change, and the rest stays in English.
    await learn(lang).catch(() => {});
    document.documentElement.lang = lang.slice(0, 2).replace("od", "or");
    this.set({ lang });
  }

  toggleMute = () => {
    this.sound.mute(!this.view.muted);
    this.set({ muted: !this.view.muted });
  };

  /** The painting is alive for everybody. Whose computer asks for less motion also gets a switch that calms it. */
  protected readMotion() {
    const asksCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.set({ asksCalm, calm: asksCalm && store.get("motion.v1") === "calm" });
    this.stage?.still(this.view.calm);
  }
  toggleMotion = () => {
    store.set("motion.v1", this.view.calm ? "full" : "calm");
    this.readMotion();
  };

  // ---- the shelf of own worlds ----

  /** A family's stories are never pushed out to make room. The reader decides which one goes. */
  protected full() {
    return this.view.worlds.length - WORLDS.length >= SHELF_MAX;
  }

  /** Puts a new world on the shelf, last. */
  protected async addWorld(world: World) {
    const worlds = [...this.view.worlds, world];
    saveShelf(worlds.filter((w) => w.madeByAI));
    await openPicture(world);
    this.set({ worlds, focus: worlds.length - 1 });
    await this.paintCover(world);
  }

  /** A world of the reader's own gets a cover once, and keeps it. */
  protected async paintCover(world: World) {
    const key = `cover:${world.id}`;
    const kept = (await vault.get<{ picture: Blob; looks: Cover["looks"] }>(key)) ?? (await (this.stage ?? this.painter)?.cover(world));
    if (!kept) return;
    void vault.put(key, kept);
    this.set({ covers: { ...this.view.covers, [world.id]: { src: URL.createObjectURL(kept.picture), looks: kept.looks } } });
  }

  removeWorld = (id: string) => {
    if (this.view.moving) return;
    const worlds = this.view.worlds.filter((w) => w.id !== id || !w.madeByAI);
    if (worlds.length === this.view.worlds.length) return;
    saveShelf(worlds.filter((w) => w.madeByAI));
    void dropRecordings(id);
    void dropRest(id);
    void vault.drop(`cover:${id}`);
    this.keepProgress(without(this.view.progress, id));
    this.keepNotes({ ...this.view.notes, [id]: [] });
    this.set({ worlds, focus: Math.min(this.view.focus, worlds.length - 1) });
    this.goHome();
  };

  protected keepNotes(notes: Notes) {
    store.set("notes.v1", JSON.stringify(notes));
    this.set({ notes });
  }

  // ---- the memory book ----

  protected keepJournal(journal: Journal) {
    writeJournal(journal);
    this.set({ journal, memories: memoriesOf(journal, journal.reader), progress: readProgress(journal.reader), resolution: readResolution(journal.reader) });
    this.stage?.setVital(this.vital());
  }

  get reader(): Reader {
    const { journal } = this.view;
    return journal.readers.find((r) => r.id === journal.reader)!;
  }

  openBook = () => this.set({ screen: "book", notice: "", now: Date.now() });
  choose = (reader: string) => this.keepJournal({ ...this.view.journal, reader });

  addReader = (name: string, group?: string) => {
    const { journal } = this.view;
    const known = journal.readers.find((r) => r.name === name && r.group === group);
    const reader = known ?? newReader(name, group);
    this.keepJournal({ ...record(journal, reader, []), reader: reader.id });
  };

  rename = (name: string) => this.keepJournal(record(this.view.journal, { ...this.reader, name }, []));
  removeReader = (id: string) => this.keepJournal(forgetReader(this.view.journal, id));

  // ---- sending and receiving ----

  private from: View["screen"] = "home";
  /** Goes aside for a moment. The painting stays where it is. */
  protected aside(v: Partial<View>) {
    this.from = this.view.screen;
    this.set({ notice: "", ...v });
  }
  protected comeBack = () => this.set({ screen: this.from, notice: "", gift: null });

  sendStory = (world: World) => this.offer({ kind: "story", from: store.get("from.v1") ?? "", world, notes: this.view.notes[world.id] });

  /** Shows somebody how a world was brought back: the teacher who asked, or a grandmother. */
  sendTelling = (telling: Telling) => this.offer({ kind: "telling", reader: this.view.journal.readers.find((r) => r.id === telling.reader)!, telling });

  private offer = (gift: Gift) => this.aside({ screen: "send", gift });
  signGift = (from: string) => store.set("from.v1", from);

  /** Opens whatever the address carries, and then clears it, so that a reload does not bring it twice. */
  protected arrive = async () => {
    if (!location.hash) return;
    const { fromLink } = await import("@/lib/gift");
    const gift = await fromLink(location.hash);
    if (!gift) return;
    history.replaceState(null, "", location.pathname);
    if (this.view.screen === "world") await this.leave();
    this.receive(gift);
  };

  private media: Blob | undefined;

  protected receive(gift: Gift, media?: Blob) {
    this.media = media;
    this.set({ thinking: false, notice: "" });
    if (gift.kind === "story") {
      void this.stage?.showMaking().then(() => this.stage?.warm(1));
      return this.set({ screen: "gift", gift });
    }
    // A telling needs no answer. It goes straight into the book, and the book opens at its page.
    const journal = record(this.view.journal, gift.reader, [gift.telling]);
    this.keepJournal({ ...journal, reader: gift.reader.id });
    this.openBook();
  }

  /** Puts the story that arrived on the shelf. A pupil signs with a name, so the teacher knows whose telling comes back. */
  accept = async (name?: string) => {
    const { gift, worlds } = this.view;
    if (gift?.kind !== "story") return;
    this.sound.wake();
    let focus = worlds.findIndex((w) => w.id === gift.world.id);
    if (focus < 0) {
      if (this.full()) return this.set({ notice: SAY.full });
      const world = gift.from ? { ...gift.world, subtitle: `${gift.world.clips ? "Told by" : "From"} ${gift.from}` } : gift.world;
      try {
        await unpack(world, this.media);
      } catch {
        world.clips = undefined;
      }
      await this.addWorld(world);
      focus = this.view.focus;
    }
    if (gift.notes?.length) this.keepNotes(withNotes(this.view.notes, gift.world.id, gift.notes));
    if (gift.group && name) this.addReader(name, gift.group);
    this.look(focus);
  };
}
