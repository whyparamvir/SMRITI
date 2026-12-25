import type { Cue } from "./stage";

/** Mohanam / Bhupali: five notes that never clash, so chance melodies stay sweet. */
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
const SA = 138.59;

/** Every sound except the voices is made here, live, and only when something happens. Between events it is quiet. */
export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private room!: ConvolverNode;
  /** Everything that is not a voice passes through here, so that it can be let go when a world is left. */
  private effects!: GainNode;
  private hiss!: AudioBuffer;
  private now: { source: AudioBufferSourceNode; done: () => void; began: number; length: number } | null = null;
  muted = false;

  /** Browsers only allow sound after a click, so this is called from one. */
  wake() {
    if (this.ctx) return void this.ctx.resume();
    const c = (this.ctx = new AudioContext());
    this.out = c.createGain();
    this.out.gain.value = this.muted ? 0 : 0.9;
    const limit = c.createDynamicsCompressor();
    this.out.connect(limit).connect(c.destination);

    this.hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const h = this.hiss.getChannelData(0);
    for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    const tail = c.createBuffer(2, c.sampleRate * 3.4, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = tail.getChannelData(ch);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2);
    }
    this.room = c.createConvolver();
    this.room.buffer = tail;
    const wet = c.createGain();
    wet.gain.value = 0.5;
    this.room.connect(wet).connect(this.out);
    this.effects = c.createGain();
    this.effects.connect(this.out);
    this.effects.connect(this.room);
  }

  mute(on: boolean) {
    this.muted = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.9, this.ctx.currentTime, 0.08);
  }

  private pluck(note: number, at = 0, level = 0.09, length = 2.2) {
    const c = this.ctx!;
    const t = c.currentTime + at;
    const f = SA * Math.pow(2, Math.floor(note / 5)) * SCALE[((note % 5) + 5) % 5];
    for (const [m, l] of [[1, 1], [2.003, 0.42], [3.01, 0.2], [4.98, 0.07]]) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level * l, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length / m);
      o.connect(g).connect(this.effects);
      o.start(t);
      o.stop(t + length);
    }
  }

  private wind(length: number, from: number, to: number, level: number) {
    const c = this.ctx!;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.hiss;
    s.loop = true;
    f.type = "bandpass";
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(from, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(to, c.currentTime + length);
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(level, c.currentTime + length * 0.4);
    g.gain.linearRampToValueAtTime(0, c.currentTime + length);
    s.connect(f).connect(g).connect(this.effects);
    s.start();
    s.stop(c.currentTime + length);
  }

  cue(cue: Cue) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    this.effects.gain.cancelScheduledValues(t);
    this.effects.gain.setValueAtTime(1, t);
    if (cue === "lift") {
      this.wind(3, 500, 2600, 0.05);
      for (let i = 0; i < 7; i++) this.pluck(5 + Math.floor(Math.random() * 10), 0.3 + i * 0.36 + Math.random() * 0.12, 0.028);
    } else if (cue === "crumble") {
      this.wind(6, 1800, 220, 0.13);
      for (let i = 0; i < 9; i++) this.pluck(12 - i, 0.4 + i * 0.5, 0.04, 2.8);
    } else if (cue === "hush") {
      this.wind(1.7, 260, 3600, 0.06);
    } else if (cue === "land") {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.setValueAtTime(118, t);
      o.frequency.exponentialRampToValueAtTime(34, t + 0.5);
      g.gain.setValueAtTime(0.62, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      o.connect(g).connect(this.effects);
      o.start(t);
      o.stop(t + 1.4);
      this.wind(0.5, 900, 160, 0.2);
      [0, 3, 5, 7, 10].forEach((n, i) => this.pluck(n, i * 0.035, 0.085, 3.4));
    } else if (cue === "break") {
      for (const f of [SA, SA * 1.06, SA * 1.41]) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t);
        o.frequency.linearRampToValueAtTime(f * 0.92, t + 2);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(g).connect(this.effects);
        o.start(t);
        o.stop(t + 2.5);
      }
    } else if (cue === "mend") [2, 3, 5].forEach((n, i) => this.pluck(n, i * 0.12, 0.07));
    else [0, 2, 3, 5, 7, 8, 10, 12, 13, 15].forEach((n, i) => this.pluck(n, 0.2 + i * 0.2, 0.075, 4));
  }

  /** Lets the sounds of a world die away as it is left. */
  settle() {
    if (this.ctx) this.effects.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
  }

  /** Changes whenever a voice is called for or cut off. One that is still being unpacked then stays silent. */
  private turn = 0;
  /** Plays one voice at a time. Resolves when it ends or is cut off. */
  async say(data: ArrayBuffer, stretch?: { from: number; to: number }): Promise<void> {
    this.hush();
    const { ctx: c, turn } = this;
    if (!c) return;
    const buffer = await c.decodeAudioData(data.slice(0));
    if (turn !== this.turn) return;
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.connect(this.voice());
    await new Promise<void>((resolve) => {
      const done = () => {
        if (this.now?.source === source) this.now = null;
        resolve();
      };
      const { from, to } = stretch ?? { from: 0, to: buffer.duration };
      const length = Math.max(0.05, to - from);
      this.now = { source, done, began: c.currentTime, length };
      source.onended = done;
      source.start(0, from, length);
    });
  }

  /** A voice that arrives piece by piece: when its next piece begins, and the pieces that wait or sound. */
  private live = { next: 0, pieces: new Set<AudioBufferSourceNode>() };
  /** Adds a piece to that voice. Tells in how many seconds it will be heard. */
  flow(samples: Float32Array<ArrayBuffer>, rate: number): number {
    const { ctx: c, live } = this;
    if (!c || !samples.length) return 0;
    const buffer = c.createBuffer(1, samples.length, rate);
    buffer.copyToChannel(samples, 0);
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.connect(this.voice());
    // A little ahead, so that a late piece leaves no gap.
    if (live.next < c.currentTime) live.next = c.currentTime + 0.2;
    source.onended = () => live.pieces.delete(source);
    live.pieces.add(source);
    source.start(live.next);
    live.next += buffer.duration;
    return live.next - buffer.duration - c.currentTime;
  }

  /** The way out for voices, with a little of the room around them. */
  private voice(): GainNode {
    const g = this.ctx!.createGain();
    const send = this.ctx!.createGain();
    g.gain.value = 1.15;
    send.gain.value = 0.12;
    g.connect(this.out);
    g.connect(send).connect(this.room);
    return g;
  }

  /** How much of the current voice has been heard, from 0 to 1. */
  progress(): number | null {
    return this.now && this.ctx ? Math.min(1, (this.ctx.currentTime - this.now.began) / this.now.length) : null;
  }

  /** Holds everything where it is, voice included, until it is let go. */
  hold(on: boolean) {
    void (on ? this.ctx?.suspend() : this.ctx?.resume());
  }

  /** Stops the voice that is speaking, if any. */
  hush() {
    this.turn++;
    for (const piece of this.live.pieces) piece.stop();
    this.live = { next: 0, pieces: new Set() };
    const n = this.now;
    this.now = null;
    if (!n) return;
    n.source.onended = null;
    n.source.stop();
    n.done();
  }
}
