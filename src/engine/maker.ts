import { ApiFailure, lend, look, makeWorld, type Lent } from "@/lib/client";
import { CannotOpen, openFile, PAGES_SENT, type Opened } from "@/lib/files";
import { PAGE_MIN } from "@/lib/page-limits";
import { onePage } from "@/lib/page-text";
import { store } from "@/lib/store";
import { vault } from "@/lib/vault";
import { Keeper } from "./keeper";
import { after, goesOn, keepRest, nextPages, type Rest } from "./rest";
import { keepRecording } from "./shelf";
import { sampleVoice, Teller, writeDown, type Recorder, type Told } from "./teller";
import { SAY, explain } from "./view";

export const LENT_KEY = "voice:mine";
/** A story this long, in letters, has filled the empty book. */
const PAGE_WARM = 300;
const cannotOpen = (e: unknown) => (e instanceof CannotOpen ? "I can’t open that file. I can read photos, PNG, PDF and Word (.docx) files, or you can hold it up to the camera." : explain(e));

/** Makes a book of the reader's own: told, typed, drawn, photographed or recorded, and in a lent voice. */
export abstract class Maker extends Keeper {
  protected abstract open: (mode: "read" | "listen", from?: number) => Promise<void>;

  protected teller: Teller | null = null;
  private recorded: Told | null = null;
  /** What the file in hand still holds after the words in the draft. */
  private rest: Rest | null = null;

  openMake = () => {
    this.set({ screen: "make", notice: "", book: 0, writing: false });
    void this.stage?.showMaking().then(() => this.write(this.view.draft));
  };

  /** One step back: whatever was still being made is let go, then the page is, and then the screen. */
  protected closeMake = () => {
    const { screen, writing, telling, thinking, book } = this.view;
    this.visit++;
    this.teller?.cancel();
    this.teller = null;
    this.level(0);
    this.set({ telling: false, thinking: false });
    if (screen === "make" && (writing || thinking || book)) this.set({ writing: writing && thinking && !telling, book: 0, notice: "" });
    else this.goHome();
  };

  /** Opens the page, to type or paste a story. */
  startWriting = () => this.set({ writing: true, notice: "" });

  write = (draft: string) => {
    if (!draft.trim()) this.rest = null;
    this.set({ draft, told: this.view.told && draft.trim() !== "", notice: "" });
    this.stage?.warm(Math.min(1, draft.length / PAGE_WARM));
  };

  /** Tell a story aloud. It is written down as it is told, and the recording is kept with it. */
  tellStory = async () => {
    if (this.opening || this.teller || this.view.thinking) return;
    this.opening = true;
    this.sound.wake();
    this.set({ notice: "" });
    try {
      const teller = await Teller.start({
        text: this.write,
        level: this.level,
        limit: () => void this.endStory().then(() => this.set({ notice: "That is as much as one book can hold. Read it through, then make it." })),
      });
      if (this.view.screen !== "make") return teller.cancel();
      this.teller = teller;
      this.recorded = null;
      this.set({ telling: true, writing: true, draft: "", told: false });
    } catch {
      this.set({ notice: "I can’t reach a microphone. Allow it in the address bar, or write your story instead." });
    } finally {
      this.opening = false;
    }
  };

  endStory = async () => {
    const teller = this.teller;
    if (!teller) return;
    this.teller = null;
    const visit = this.visit;
    this.set({ telling: false, thinking: true, doing: "Writing down your last words" });
    this.level(0);
    try {
      const told = await teller.finish();
      if (visit !== this.visit) return;
      if (!told.text) return this.set({ thinking: false, writing: false, notice: "I didn’t hear any words. Try again, or write it." });
      this.recorded = told;
      this.write(told.text);
      this.set({ thinking: false, told: true });
    } catch (e) {
      this.set({ thinking: false, notice: explain(e) });
    }
  };

  makePage = async () => {
    const text = this.view.draft.trim();
    if (this.view.thinking || this.view.telling) return;
    if (this.full()) return this.set({ notice: SAY.full });
    const visit = this.visit;
    this.set({ thinking: true, doing: "Reading it, and choosing what to paint", notice: "" });
    try {
      // A long text is a book. Its first pages open now, and the others follow while they are being read.
      const page = onePage(text);
      const world = await makeWorld(page.text);
      if (visit !== this.visit) return;
      const rest = { ...this.rest, text: `${page.rest} ${this.rest?.text ?? ""}`.trim() };
      if (goesOn(rest)) {
        world.more = true;
        await keepRest(world.id, rest);
      }
      if (this.recorded && this.view.told) {
        world.subtitle = "Told by you";
        world.note = "Your book, in your words. AI chose the pictures.";
        const passages = world.beats.map((b): [string, string] => [b.id, b.passage]);
        world.clips = (await keepRecording("told", world.id, passages, this.recorded).catch(() => null))?.clips;
      }
      this.recorded = null;
      this.rest = null;
      this.set({ draft: "", told: false });
      await this.addWorld(world);
      await this.open(world.picture || world.clips ? "listen" : "read");
    } catch (e) {
      if (visit !== this.visit) return;
      const unusable = e instanceof ApiFailure && e.code === "bad_input";
      this.set({ thinking: false, notice: unusable ? "I couldn’t make a book of that. Try a paragraph in which something happens, or is explained." : explain(e) });
    }
  };

  /** Opens the next pages of a book. They are usually ready by now. */
  readOn = async () => {
    const { world } = this.view.game;
    if (!world?.more || this.view.thinking || this.view.moving) return;
    const visit = this.visit;
    this.set({ thinking: true, doing: "Painting the next pages", notice: "" });
    try {
      const next = await nextPages(world, this.view.lang);
      if (visit !== this.visit) return;
      if (!next) return this.set({ thinking: false, notice: "That was the end of the book." });
      const known = this.view.worlds.findIndex((w) => w.id === next.id);
      if (known < 0 && this.full()) return this.set({ thinking: false, notice: SAY.full });
      if (known < 0) await this.addWorld(next);
      else this.set({ focus: known, thinking: false });
      await this.open("read");
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
    }
  };

  // ---- showing a drawing, a page, a book or a recording ----

  private bookOpen: { it: Extract<Opened, { kind: "book" }>; file: Blob } | null = null;

  bring = async (file: Blob) => {
    if (this.view.thinking || this.view.telling) return;
    this.sound.wake();
    const visit = this.visit;
    this.set({ thinking: true, doing: "Opening it", notice: "", book: 0 });
    try {
      const it = await openFile(file);
      if (visit !== this.visit) return;
      if (it.kind === "gift") this.receive(it.gift, it.media);
      else if (it.kind === "text") this.fill(it);
      else if (it.kind === "sound") await this.writeDown(it.recording);
      else if (it.kind === "picture") await this.lookAt(it.send, it.keep);
      else {
        this.bookOpen = { it, file };
        if (it.pages <= PAGES_SENT) await this.takePages(1);
        else this.set({ thinking: false, book: it.pages });
      }
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: cannotOpen(e) });
    }
  };

  readFrom = async (page: number) => {
    if (!this.bookOpen || this.view.thinking) return;
    const visit = this.visit;
    this.set({ thinking: true, notice: "" });
    try {
      await this.takePages(page);
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: cannotOpen(e) });
    }
  };

  private async takePages(page: number) {
    const { it, file } = this.bookOpen!;
    await this.lookAt(await it.from(page));
    const next = after(page, it.pages);
    if (next && this.view.draft) this.rest = { text: this.rest?.text ?? "", file, page: next };
  }

  private async lookAt(file: Blob, picture?: string) {
    const visit = this.visit;
    this.set({ doing: picture ? "Looking closely at your picture" : "Reading the page" });
    const seen = await look(file, this.view.lang);
    if (visit !== this.visit) return;
    if ("text" in seen) return this.fill(seen);
    if (this.full()) return this.set({ thinking: false, notice: SAY.full });
    await this.addWorld({ ...seen.world, picture });
    await this.open("listen");
  }

  /** A story that somebody recorded elsewhere, such as a voice note, is treated as if it had been told here. */
  private async writeDown(recording: Blob) {
    const visit = this.visit;
    this.set({ doing: "Listening to the recording" });
    const told = await writeDown(recording);
    if (visit !== this.visit) return;
    if (!told.text) return this.set({ thinking: false, notice: "I didn’t hear any words in that recording." });
    this.recorded = told;
    this.write(told.text);
    this.set({ thinking: false, writing: true, told: true });
  }

  /** Words that were read for the reader wait in the draft, to be checked first. */
  private fill({ text, rest }: { text: string; rest: string }) {
    this.recorded = null;
    const notice = text.length < PAGE_MIN ? "I found only a few words there. Add a little more." : rest ? "Here are the first pages. Check the words, then make it a book. The next pages will follow while you read." : "Here is what I read. Check the words, then make it.";
    this.write(text);
    this.rest = { text: rest };
    this.set({ thinking: false, writing: true, told: false, book: 0, notice });
  }

  // ---- lending a voice ----

  protected lent: Lent | null = null;
  protected sample: Recorder | null = null;

  setTeller = (teller: "bulbul" | "mine") => {
    if (teller === "mine" && !this.lent) return this.openLend();
    this.set({ teller });
    store.set("teller.v1", teller);
  };

  openLend = () => this.aside({ screen: "lend" });

  protected closeLend = () => {
    this.sample?.cancel();
    this.sample = null;
    this.level(0);
    this.set({ lending: "no" });
    this.comeBack();
  };

  startSample = async () => {
    if (this.opening || this.sample || this.view.lending !== "no") return;
    this.opening = true;
    this.sound.wake();
    this.set({ notice: "" });
    try {
      const sample = await sampleVoice({ level: this.level, limit: () => void this.endSample() });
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
      this.level(0);
      const lent = await lend(wav);
      await vault.put(LENT_KEY, lent);
      this.lent = lent;
      store.set("teller.v1", "mine");
      this.set({ lent: true, teller: "mine", lending: "no" });
      this.comeBack();
    } catch (e) {
      const short = e instanceof ApiFailure && e.code === "bad_input";
      this.set({ lending: "no", notice: short ? "That was too short. Read the whole line, slowly." : explain(e) });
    }
  };

  /** Deletes the sample and everything that was ever spoken with it in this browser. */
  takeBackVoice = async () => {
    const lent = this.lent;
    this.lent = null;
    store.set("teller.v1", "bulbul");
    this.set({ lent: false, teller: "bulbul" });
    await vault.drop(LENT_KEY);
    if (lent) await vault.drop(`said:${lent.permit.slice(-16)}|`);
  };
}
