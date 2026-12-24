import { reduce, type Event } from "@/lib/game";
import type { Gift } from "@/lib/gift";
import { forgetReader, memoriesOf, newReader, record, writeJournal, type Journal, type Reader, type Telling } from "@/lib/journal";
import { DAY, vitality } from "@/lib/review";
import { store } from "@/lib/store";
import type { Lang, World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";
import { openPicture } from "./scenes";
import { dropRecordings, saveShelf, SHELF_MAX, unpack } from "./shelf";
import { Sound } from "./sound";
import { Stage } from "./stage";
import { FIRST, SAY, type View } from "./view";

/**
 * Keeps what a reader has: the worlds in their sky, the book of who remembered what, and the
 * stories that come and go between people.
 */
export abstract class Keeper {
  protected abstract leave: () => Promise<void>;
  protected view: View = FIRST;
  private watchers = new Set<() => void>();
  stage: Stage | null = null;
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
    this.set({ game: reduce(this.view.game, e) });
    return this.view.game;
  }

  /** How loud the reader is: the letters stir, and the orb opens. */
  protected level = (v: number) => {
    this.stage?.setVoice(v);
    document.documentElement.style.setProperty("--voice", v.toFixed(2));
  };

  // ---- the sky ----

  protected vital() {
    const { worlds, memories, ahead } = this.view;
    return worlds.map((w) => vitality(memories[w.id], Date.now() + ahead * DAY));
  }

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

  /** Shows how the sky will look some days from now, if nobody comes back. */
  lookAhead = (ahead: number) => {
    this.set({ ahead });
    this.stage?.setVital(this.vital());
  };

  /** The world that has faded most, among those that are due. */
  protected neediest() {
    const { worlds, memories, now, focus } = this.view;
    const due = worlds.map((w, i) => ({ i, m: memories[w.id] })).filter(({ m }) => m && m.due <= now);
    return due.sort((a, b) => a.m.due - b.m.due)[0]?.i ?? focus;
  }

  protected toSky() {
    this.set({ screen: "sky", notice: "", gift: null });
    void this.stage?.showSky(this.view.worlds, this.vital(), this.view.focus);
  }

  setLang = (lang: Lang) => this.set({ lang });

  toggleMute = () => {
    this.sound.mute(!this.view.muted);
    this.set({ muted: !this.view.muted });
  };

  // ---- the shelf of own worlds ----

  /** A family's stories are never pushed out to make room. The reader decides which one goes. */
  protected full() {
    return this.view.worlds.length - WORLDS.length >= SHELF_MAX;
  }

  /** Puts a new world in the sky, last. */
  protected async addWorld(world: World) {
    const worlds = [...this.view.worlds, world];
    saveShelf(worlds.filter((w) => w.madeByAI));
    await openPicture(world);
    this.set({ worlds, focus: worlds.length - 1, thinking: false, screen: "sky" });
  }

  removeWorld = async (id: string) => {
    if (this.view.moving) return;
    const worlds = this.view.worlds.filter((w) => w.id !== id || !w.madeByAI);
    if (worlds.length === this.view.worlds.length) return;
    saveShelf(worlds.filter((w) => w.madeByAI));
    void dropRecordings(id);
    const focus = Math.min(this.view.focus, worlds.length - 1);
    this.set({ worlds, focus, moving: true });
    await this.stage?.showSky(worlds, this.vital(), focus);
    this.set({ moving: false });
  };

  // ---- the memory book ----

  protected keepJournal(journal: Journal) {
    writeJournal(journal);
    this.set({ journal, memories: memoriesOf(journal, journal.reader) });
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

  private sentFrom: View["screen"] = "sky";
  sendStory = (world: World) => this.offer({ kind: "story", from: store.get("from.v1") ?? "", world });

  /** Shows somebody how a world was brought back: the teacher who asked, or a grandmother. */
  sendTelling = (telling: Telling) => this.offer({ kind: "telling", reader: this.view.journal.readers.find((r) => r.id === telling.reader)!, telling });

  private offer(gift: Gift) {
    this.sentFrom = this.view.screen;
    this.set({ screen: "send", notice: "", gift });
    if (this.sentFrom === "sky") this.stage?.focus(this.view.focus, this.view.worlds.length, true);
  }

  protected fromAside() {
    this.set({ screen: "sky", notice: "", gift: null });
    this.stage?.focus(this.view.focus, this.view.worlds.length);
  }

  signGift = (from: string) => store.set("from.v1", from);
  protected closeSend = () => (this.sentFrom === "sky" ? this.fromAside() : this.set({ screen: this.sentFrom, notice: "", gift: null }));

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

  /** Hangs the story that arrived in the sky. A pupil signs with a name, so the teacher knows whose telling comes back. */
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
    if (gift.group && name) this.addReader(name, gift.group);
    this.set({ focus });
    this.toSky();
  };

  decline = () => this.toSky();
}
