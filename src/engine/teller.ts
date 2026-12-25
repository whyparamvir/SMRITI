import { listen } from "@/lib/client";
import type { Spoken } from "@/lib/clips";
import { Ear, NOTE, SAMPLE, STORY, type EarOptions } from "./ear";
import { breaths, RATE, samples, toWav } from "./wav";

/** All the words so far, then the newest piece: its number, its words, and when they were spoken. */
type OnText = (all: string, piece: number, text: string, saidAt: number) => void;
export type Told = { text: string; spoken: Spoken[]; pieces: Blob[] };

/** Writes a story down while it is being told, and keeps the recording it came from. */
export class Teller {
  private texts: string[] = [];
  private words: Spoken[][] = [];
  private pieces: Blob[] = [];
  private whole = new Set<number>();
  private jobs: Promise<void>[] = [];
  private busy = false;
  private ear: Ear | null = null;

  private constructor(
    private onText: OnText,
    private onFail: (e: unknown) => void,
  ) {}

  static async start(on: { text: OnText; level: (v: number) => void; limit: () => void; fail?: (e: unknown) => void }, options: EarOptions = STORY): Promise<Teller> {
    const t = new Teller(on.text, on.fail ?? (() => {}));
    t.ear = await Ear.open(
      {
        onLevel: on.level,
        onPeek: (blob, n) => void t.peek(blob, n),
        onPiece: (blob, n) => {
          const job = t.write(blob, n);
          job.catch(t.onFail);
          t.jobs.push(job);
        },
      },
      on.limit,
      options,
    );
    return t;
  }

  private get text() {
    return this.texts.filter(Boolean).join(" ").trim();
  }

  private async peek(blob: Blob, n: number) {
    if (this.busy) return;
    this.busy = true;
    const saidAt = performance.now();
    try {
      const { text } = await listen(blob);
      if (this.whole.has(n)) return;
      this.texts[n] = text;
      this.onText(this.text, n, text, saidAt);
    } catch (e) {
      // The whole piece is written down when it ends, so a glimpse may be lost.
      this.onFail(e);
    } finally {
      this.busy = false;
    }
  }

  private async write(blob: Blob, n: number) {
    this.pieces[n] = blob;
    if (blob.size < 800) return;
    const saidAt = performance.now();
    const { text, words } = await listen(blob, true);
    this.whole.add(n);
    this.texts[n] = text;
    this.words[n] = (words ?? []).map((w) => ({ ...w, piece: n }));
    this.onText(this.text, n, text, saidAt);
  }

  async finish(): Promise<Told> {
    await this.ear?.close();
    await Promise.all(this.jobs);
    return { text: this.text, spoken: this.words.filter(Boolean).flat(), pieces: this.pieces };
  }

  cancel() {
    void this.ear?.close();
  }
}

/** Writes down a story that somebody already recorded, such as a voice note from a grandmother. */
export async function writeDown(recording: Blob): Promise<Told> {
  const pieces = breaths((await samples(recording)).subarray(0, (STORY.maxMs / 1000) * RATE)).map(toWav);
  const heard = await Promise.all(pieces.map((p) => listen(p, true)));
  return {
    text: heard.map((h) => h.text).filter(Boolean).join(" ").trim(),
    spoken: heard.flatMap((h, piece) => (h.words ?? []).map((w) => ({ ...w, piece }))),
    pieces,
  };
}

export type Recorder = { finish: () => Promise<Blob>; cancel: () => void };
/** Records a few sentences in one piece, and returns them as a plain WAV. */
async function record(on: { level: (v: number) => void; limit: () => void }, options: EarOptions): Promise<Recorder> {
  let whole: Blob | null = null;
  const ear = await Ear.open({ onLevel: on.level, onPeek: () => {}, onPiece: (b) => (whole ??= b) }, on.limit, options);
  return {
    finish: async () => {
      await ear.close();
      if (!whole) throw new Error("nothing was recorded");
      return toWav((await samples(whole)).subarray(0, (options.maxMs / 1000 + 0.3) * RATE));
    },
    cancel: () => void ear.close(),
  };
}
/** A voice to lend, up to fifteen seconds. */
export const sampleVoice = (on: Parameters<typeof record>[0]) => record(on, SAMPLE);
/** A few words about a passage, up to half a minute. */
export const recordNote = (on: Parameters<typeof record>[0]) => record(on, NOTE);
