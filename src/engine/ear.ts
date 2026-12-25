const BREATH_MS = 260;
const QUIET = 0.055;
/** Plenty for speech, and a quarter of the usual size, so every piece arrives sooner. */
const SPEECH_BITS = 32_000;

/** Listening happens in pieces short enough for Saaras, with no gap between them. */
export type EarOptions = {
  /** How often a glimpse of the unfinished piece is handed over. */
  peekMs: number;
  /** After this long, a piece ends at the next breath, so that no word is cut in two. */
  breathAfterMs: number;
  pieceMs: number;
  maxMs: number;
};
const RECALL: EarOptions = { peekMs: 3_000, breathAfterMs: 17_000, pieceMs: 27_000, maxMs: 100_000 };
export const STORY: EarOptions = { ...RECALL, peekMs: 9_000, maxMs: 200_000 };
export const SAMPLE: EarOptions = { ...RECALL, peekMs: 60_000, maxMs: 14_500 };
/** Sarvam Dictate takes half a minute at a time. */
export const NOTE: EarOptions = { peekMs: 60_000, breathAfterMs: 60_000, pieceMs: 60_000, maxMs: 28_000 };
/** A wish is said in a breath or two. */
export const WISH: EarOptions = { ...RECALL, peekMs: 2_000, maxMs: 25_000 };
/** Short pieces, so that the page keeps up with the reader. */
export const FOLLOW: EarOptions = { peekMs: 1_500, breathAfterMs: 4_000, pieceMs: 13_000, maxMs: 600_000 };

export type Heard = {
  /** Loudness, 0 to 1, many times a second. */
  onLevel: (v: number) => void;
  /** Everything said in the current piece so far. Called while still speaking. */
  onPeek: (soFar: Blob, piece: number) => void;
  onPiece: (whole: Blob, piece: number) => void;
};

export class Ear {
  private stopped = false;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private recorder: MediaRecorder | null = null;
  private raf = 0;
  private pieces: Promise<void>[] = [];
  private count = 0;
  private since = 0;
  private quiet = 0;
  private cut: ReturnType<typeof setTimeout> | undefined;

  private constructor(
    private stream: MediaStream,
    private ctx: AudioContext,
    private heard: Heard,
    private options: EarOptions,
  ) {}

  /** Throws if there is no microphone or the reader refuses it. */
  static async open(heard: Heard, onLimit: () => void, options = RECALL): Promise<Ear> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ear = new Ear(stream, new AudioContext(), heard, options);
    try {
      // The first piece must be running before the meter may end it.
      ear.piece();
      ear.meter();
    } catch (e) {
      // Never leave the microphone on behind the reader's back.
      ear.stopped = true;
      stream.getTracks().forEach((t) => t.stop());
      void ear.ctx.close();
      throw e;
    }
    ear.timers.push(setTimeout(onLimit, options.maxMs));
    return ear;
  }

  private meter() {
    const node = this.ctx.createAnalyser();
    node.fftSize = 512;
    this.ctx.createMediaStreamSource(this.stream).connect(node);
    const data = new Uint8Array(node.fftSize);
    const tick = () => {
      if (this.stopped) return;
      node.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += (v - 128) ** 2;
      const level = Math.min(1, Math.sqrt(sum / data.length) / 34);
      this.heard.onLevel(level);
      const now = performance.now();
      if (level > QUIET) this.quiet = now;
      if (now - this.since > this.options.breathAfterMs && now - this.quiet > BREATH_MS) this.next();
      this.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  private next() {
    clearTimeout(this.cut);
    if (this.stopped) return;
    this.recorder?.stop();
    this.piece();
  }

  private piece() {
    const n = this.count++;
    this.since = this.quiet = performance.now();
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    const r = (this.recorder = new MediaRecorder(this.stream, { mimeType: type, audioBitsPerSecond: SPEECH_BITS }));
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => {
      if (!e.data.size) return;
      chunks.push(e.data);
      if (r.state === "recording") this.heard.onPeek(new Blob(chunks, { type: r.mimeType }), n);
    };
    this.pieces.push(
      new Promise((resolve) => {
        r.onstop = () => {
          this.heard.onPiece(new Blob(chunks, { type: r.mimeType }), n);
          resolve();
        };
      }),
    );
    r.start(this.options.peekMs);
    this.cut = setTimeout(() => this.next(), this.options.pieceMs);
  }

  /** Resolves once the last piece has been handed over. */
  async close() {
    if (this.stopped) return;
    this.stopped = true;
    this.timers.forEach(clearTimeout);
    clearTimeout(this.cut);
    cancelAnimationFrame(this.raf);
    if (this.recorder?.state !== "inactive") this.recorder?.stop();
    await Promise.all(this.pieces);
    this.stream.getTracks().forEach((t) => t.stop());
    this.heard.onLevel(0);
    void this.ctx.close();
  }
}
