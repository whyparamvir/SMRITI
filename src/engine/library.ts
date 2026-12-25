import { ApiFailure, findBooks, makeWorld, takeBook } from "@/lib/client";
import type { Found } from "@/lib/librarian";
import { onePage } from "@/lib/page-text";
import { WISH } from "./ear";
import { Maker } from "./maker";
import { goesOn, keepRest, nameOf, type Volume } from "./rest";
import { Teller } from "./teller";
import { SAY, explain } from "./view";

const NONE = "I looked, and found nothing free to read that suits. Try a writer you love, or a feeling.";
/** What the librarian is most likely doing after so many milliseconds. */
const STEPS: [number, string][] = [[6_000, "Taking a few books down"], [13_000, "Opening each of them, to be sure"]];
/** Names on a cover are never longer than this. */
const NAME = 72;

/** Finds any classic for whoever asks, in whatever language, and opens it as a painted book. */
export abstract class Library extends Maker {
  openLibrary = () => {
    this.set({ screen: "library", notice: "", wish: "", found: [] });
    void this.stage?.showMaking().then(() => this.stage?.warm(0.4));
  };

  wishFor = (wish: string) => this.set({ wish, notice: "" });

  speakWish = async () => {
    if (this.opening || this.teller || this.view.thinking) return;
    this.opening = true;
    this.sound.wake();
    this.set({ notice: "" });
    try {
      const teller = await Teller.start({ text: this.wishFor, level: this.level, limit: () => void this.endWish() }, WISH);
      if (this.view.screen !== "library") return teller.cancel();
      this.teller = teller;
      this.set({ telling: true, wish: "" });
    } catch {
      this.set({ notice: "I can’t reach a microphone. Allow it in the address bar, or write your wish below." });
    } finally {
      this.opening = false;
    }
  };

  endWish = async () => {
    const teller = this.teller;
    if (!teller) return;
    this.teller = null;
    const visit = this.visit;
    this.set({ telling: false, thinking: true, doing: "Walking along the shelves" });
    this.level(0);
    try {
      const { text } = await teller.finish();
      if (visit !== this.visit) return;
      this.set({ thinking: false, wish: text });
      if (text) await this.findBooks();
      else this.set({ notice: "I didn’t hear any words. Try again, or write your wish." });
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
    }
  };

  findBooks = async () => {
    const wish = this.view.wish.trim();
    if (wish.length < 2 || this.view.thinking) return;
    const visit = this.visit;
    this.set({ thinking: true, doing: "Walking along the shelves", notice: "", found: [] });
    const say = ([after, doing]: [number, string]) => setTimeout(() => visit === this.visit && this.view.thinking && this.set({ doing }), after);
    const words = STEPS.map(say);
    try {
      const found = await findBooks(wish.slice(0, 500));
      if (visit === this.visit) this.set({ thinking: false, found, notice: found.length ? "" : NONE });
    } catch (e) {
      if (visit === this.visit) this.set({ thinking: false, notice: explain(e) });
    } finally {
      words.forEach(clearTimeout);
    }
  };

  /** Opens a book at its first page. The next pages are painted while this one is being read. */
  readFound = async (book: Found) => {
    if (this.view.thinking) return;
    const title = book.title.slice(0, NAME);
    const author = book.author.slice(0, NAME);
    const known = this.view.worlds.findIndex((w) => w.madeByAI && w.title === title && w.subtitle === author);
    if (known >= 0) return this.look(known);
    if (this.full()) return this.set({ notice: SAY.full });
    const visit = this.visit;
    this.set({ thinking: true, doing: "Opening the first page", notice: "" });
    try {
      const { text } = await takeBook(book.address);
      const page = onePage(text);
      const world = await makeWorld(page.text);
      if (visit !== this.visit) return;
      const note = `${/wikisource/.test(book.address) ? "From Wikisource, the free library." : "An old book that belongs to everybody."} AI chose the pictures.`;
      const volume: Volume = { title, author, note, part: 1 };
      Object.assign(world, nameOf(volume));
      const rest = { text: page.rest, book: volume };
      if (goesOn(rest)) {
        world.more = true;
        await keepRest(world.id, rest);
      }
      await this.addWorld(world);
      await this.open("read");
    } catch (e) {
      if (visit !== this.visit) return;
      this.set({ thinking: false, notice: e instanceof ApiFailure && e.code !== "offline" && e.code !== "busy" ? "That book will not open today. Try one of the others." : explain(e) });
    }
  };
}
