import { translate, voice, type Lent } from "@/lib/client";
import type { Places } from "@/lib/cues";
import { langOf } from "@/lib/language";
import { TOLD } from "@/lib/translations";
import type { Beat, Lang, Voice, World } from "@/lib/types";
import { Library } from "./library";
import { pieceOf, type Recording } from "./shelf";
import { explain, type Lines } from "./view";

/** Finds the right words and the right voice for every line, and lets only one speak at a time. */
export abstract class Speaker extends Library {
  /** The reader's own reading of this world, when that is the voice to hear. */
  protected mine: Recording | null = null;

  private local = new Map<string, Lines>();

  /** A page turned quickly leaves an older line still loading. Only the newest may speak. */
  private turnToSpeak = 0;

  protected hush() {
    this.turnToSpeak++;
    this.sound.hush();
  }

  /** Changes whenever the reader turns to something else. Whatever was still on its way then comes too late. */
  protected turn = 0;
  /** The reader has pressed something, so whatever was going on at this page makes room for it. */
  protected stopAll(): number {
    this.hush();
    return ++this.turn;
  }

  protected speaksIn(world: World): Lang {
    return world.madeByAI ? langOf(world.beats.map((b) => b.passage).join(" ")) : this.view.lang;
  }

  protected async translated(world: World): Promise<Lines> {
    const own: Lines = Object.fromEntries(world.beats.map((b) => [b.id, { passage: b.passage, question: b.question }]));
    const lang = this.speaksIn(world);
    if (world.madeByAI || lang === "en-IN") return own;
    const key = `${world.id}|${lang}`;
    const known = this.local.get(key);
    if (known) return known;
    try {
      const told = (await TOLD[lang]?.())?.told[world.id];
      if (told) {
        const places: Places = (((await import("@/lib/told/places.json")).default as Partial<Record<Lang, Places>>)[lang]) ?? {};
        return Object.fromEntries(world.beats.map((b) => [b.id, { passage: told[b.id][0], question: told[b.id][1], places: places[world.id]?.[b.id] }]));
      }
      const t = await translate(world.beats.flatMap((b) => [b.passage, b.question]), lang);
      const lines: Lines = Object.fromEntries(world.beats.map((b, i) => [b.id, { passage: t[i * 2], question: t[i * 2 + 1] }]));
      this.local.set(key, lines);
      return lines;
    } catch (e) {
      this.set({ notice: `${explain(e)} Reading in English for now.`, lang: "en-IN" });
      return own;
    }
  }

  private source(beat: Beat, kind: "p" | "q"): { file?: string; lent?: Lent } {
    const { world } = this.view.game;
    if (!world || this.view.demo) return { file: `/voice/${world?.id}-${beat.id}-${kind}.mp3` };
    // The lent voice tells the story. In the built-in worlds the characters keep their own.
    const lent = this.view.teller === "mine" && this.lent && (kind === "p" || world.madeByAI) ? this.lent : undefined;
    return { lent, file: !lent && !world.madeByAI && this.view.lang === "en-IN" ? `/voice/${world.id}-${beat.id}-${kind}.mp3` : undefined };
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
      // If a lent voice cannot be reached, the narrator steps in.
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

  protected async readAloud(beat: Beat): Promise<boolean> {
    const world = this.view.game.world;
    const recording = world && this.recordingOf(world, beat);
    if (recording && (await this.replay(recording, beat.id))) return true;
    return this.speak(this.view.lines[beat.id]?.passage ?? "", "narrator", this.source(beat, "p"));
  }

  /** A recording of this passage, if there is one: the reader's own reading, or the voice the story was told in. */
  private recordingOf(world: World, beat: Beat): Recording | null {
    if (this.mine?.clips[beat.id]) return this.mine;
    return world.clips?.[beat.id] ? { kind: "told", world: world.id, clips: world.clips } : null;
  }

  private async replay(recording: Recording, beat: string): Promise<boolean> {
    const visit = this.visit;
    const turn = ++this.turnToSpeak;
    for (const c of recording.clips[beat]) {
      const data = await pieceOf(recording, c.piece);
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

  /** Fetches the next voice while this one is still speaking, so the story never waits. */
  protected prepare(beat?: Beat) {
    const world = this.view.game.world;
    const text = beat && this.view.lines[beat.id]?.passage;
    if (!world || !beat || !text || this.recordingOf(world, beat)) return;
    void voice(text, this.speaksIn(world), "narrator", this.source(beat, "p")).catch(() => {});
  }

  protected ask() {
    const { world, asking } = this.view.game;
    const beat = world?.beats.find((b) => b.id === asking);
    if (beat) void this.speak(this.view.lines[beat.id]?.question ?? "", beat.asker, this.source(beat, "q"));
  }
}
