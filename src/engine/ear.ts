/** Listens in pieces short enough for Saaras, with no gap between them. */
const PIECE_MS = 26_000;
const PEEK_MS = 3_000;
export const LISTEN_MAX_MS = 100_000;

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

  private constructor(
    private stream: MediaStream,
    private ctx: AudioContext,
    private heard: Heard,
    private onLimit: () => void,
  ) {}

  /** Throws if there is no microphone or the reader refuses it. */
  static async open(heard: Heard, onLimit: () => void): Promise<Ear> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ear = new Ear(stream, new AudioContext(), heard, onLimit);
    try {
      ear.meter();
      ear.piece();
    } catch (e) {
      // Never leave the microphone on behind the reader's back.
      ear.stopped = true;
      stream.getTracks().forEach((t) => t.stop());
      void ear.ctx.close();
      throw e;
    }
    ear.timers.push(setTimeout(onLimit, LISTEN_MAX_MS));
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
      this.heard.onLevel(Math.min(1, Math.sqrt(sum / data.length) / 34));
      this.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  private piece() {
    const n = this.count++;
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    const r = (this.recorder = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined));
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
    r.start(PEEK_MS);
    this.timers.push(
      setTimeout(() => {
        if (this.stopped) return;
        r.stop();
        this.piece();
      }, PIECE_MS),
    );
  }

  /** Resolves once the last piece has been handed over. */
  async close() {
    if (this.stopped) return;
    this.stopped = true;
    this.timers.forEach(clearTimeout);
    cancelAnimationFrame(this.raf);
    if (this.recorder?.state !== "inactive") this.recorder?.stop();
    await Promise.all(this.pieces);
    this.stream.getTracks().forEach((t) => t.stop());
    this.heard.onLevel(0);
    void this.ctx.close();
  }
}
