import { listen } from "@/lib/client";
import type { Spoken } from "@/lib/clips";
import { Ear, SAMPLE, STORY } from "./ear";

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

  private constructor(private onText: (text: string) => void) {}

  static async start(on: { text: (soFar: string) => void; level: (v: number) => void; limit: () => void }): Promise<Teller> {
    const t = new Teller(on.text);
    t.ear = await Ear.open(
      {
        onLevel: on.level,
        onPeek: (blob, n) => void t.peek(blob, n),
        onPiece: (blob, n) => {
          const job = t.write(blob, n);
          job.catch(() => {});
          t.jobs.push(job);
        },
      },
      on.limit,
      STORY,
    );
    return t;
  }

  private get text() {
    return this.texts.filter(Boolean).join(" ").trim();
  }

  private async peek(blob: Blob, n: number) {
    if (this.busy) return;
    this.busy = true;
    try {
      const { text } = await listen(blob);
      if (this.whole.has(n)) return;
      this.texts[n] = text;
      this.onText(this.text);
    } catch {
      // The whole piece is written down when it ends.
    } finally {
      this.busy = false;
    }
  }

  private async write(blob: Blob, n: number) {
    this.pieces[n] = blob;
    if (blob.size < 800) return;
    const { text, words } = await listen(blob, true);
    this.whole.add(n);
    this.texts[n] = text;
    this.words[n] = (words ?? []).map((w) => ({ ...w, piece: n }));
    this.onText(this.text);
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

/** Records one short sample, up to fifteen seconds, and returns it as a plain WAV. */
export async function sampleVoice(on: { level: (v: number) => void; limit: () => void }): Promise<{ finish: () => Promise<Blob>; cancel: () => void }> {
  let whole: Blob | null = null;
  const ear = await Ear.open({ onLevel: on.level, onPeek: () => {}, onPiece: (b) => (whole = b) }, on.limit, SAMPLE);
  return {
    finish: async () => {
      await ear.close();
      if (!whole) throw new Error("nothing was recorded");
      return toWav(whole);
    },
    cancel: () => void ear.close(),
  };
}

const RATE = 22_050;
const LONGEST = 14.8;

export async function toWav(recording: Blob): Promise<Blob> {
  const ctx = new OfflineAudioContext(1, 1, RATE);
  const sound = await ctx.decodeAudioData(await recording.arrayBuffer());
  const n = Math.min(sound.length, Math.floor(LONGEST * RATE));
  const mono = new Float32Array(n);
  for (let c = 0; c < sound.numberOfChannels; c++) sound.getChannelData(c).subarray(0, n).forEach((v, i) => (mono[i] += v / sound.numberOfChannels));
  const out = new DataView(new ArrayBuffer(44 + n * 2));
  const tag = (at: number, s: string) => [...s].forEach((ch, i) => out.setUint8(at + i, ch.charCodeAt(0)));
  tag(0, "RIFF");
  out.setUint32(4, 36 + n * 2, true);
  tag(8, "WAVEfmt ");
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, 1, true);
  out.setUint32(24, RATE, true);
  out.setUint32(28, RATE * 2, true);
  out.setUint16(32, 2, true);
  out.setUint16(34, 16, true);
  tag(36, "data");
  out.setUint32(40, n * 2, true);
  mono.forEach((v, i) => out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return new Blob([out.buffer], { type: "audio/wav" });
}
