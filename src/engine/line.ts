import type { Call } from "@/lib/client";

/** Sarvam ends a conversation after about this long, and so does the app. */
const LONGEST_MS = 180_000;
/** The other side must be there within this time. */
const PATIENCE_MS = 12_000;
const OPEN = 1;

export type Talk = {
  /** What the other side says, in words. */
  onWords: (text: string) => void;
  /** What the other side says, as sound: samples from -1 to 1, so many a second. Nothing comes while they are silent. */
  onSpeech: (samples: Float32Array<ArrayBuffer>, rate: number) => void;
  /** The reader has begun to speak, so the other side falls silent. */
  onInterrupt: () => void;
  /** The conversation is over, whoever ended it. */
  onEnd: () => void;
};
type Message = { type: string; status?: string; audio_base64?: string; sample_rate?: number; role?: string; content?: string; event_id?: number };

/** So many samples a second are speech. Between two sentences Sarvam sends silence, at another rate. */
const SPEECH_RATE = 22_050;
const [RIFF, HEADER] = [0x52494646, 44];
/** Speech arrives as 16-bit samples, now and then with the header of a file before them. */
export function samplesOf(base64: string): Float32Array<ArrayBuffer> {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const data = new DataView(bytes.buffer);
  const from = bytes.length >= HEADER && data.getUint32(0) === RIFF ? HEADER : 0;
  return Float32Array.from({ length: (bytes.length - from) >> 1 }, (_, i) => data.getInt16(from + i * 2, true) / 32768);
}
const base64 = (samples: Int16Array) => btoa(String.fromCharCode(...new Uint8Array(samples.buffer)));

/** A live conversation with one of Sarvam's Voice Agents. Both can speak at any time. */
export class Line {
  private over = false;
  private timers: ReturnType<typeof setTimeout>[] = [];

  private constructor(
    private mic: MediaStream,
    private ctx: AudioContext,
    private socket: WebSocket,
    private talk: Talk,
  ) {}

  /** Asks for the microphone before anybody is called. Throws a DOMException if there is none. */
  static async open(call: () => Promise<Call>, talk: Talk): Promise<{ line: Line; call: Call }> {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ctx = new AudioContext();
    let line: Line | undefined;
    try {
      const [called] = await Promise.all([call(), ctx.audioWorklet.addModule("/mic.js")]);
      line = new Line(mic, ctx, new WebSocket(called.address), talk);
      await line.begin(called.start);
      return { line, call: called };
    } catch (e) {
      line?.close();
      mic.getTracks().forEach((t) => t.stop());
      if (ctx.state !== "closed") void ctx.close();
      throw e;
    }
  }

  private begin(start: Call["start"]): Promise<void> {
    const { socket } = this;
    return new Promise((there, gone) => {
      const lost = () => gone(new Error("The line went dead"));
      this.timers.push(setTimeout(lost, PATIENCE_MS), setTimeout(this.end, LONGEST_MS));
      // Sarvam says that somebody is there only once it hears the reader's side, even if that is silence.
      socket.onopen = () => {
        this.send("client.action.interaction_start", start);
        this.listen();
      };
      socket.onerror = lost;
      socket.onclose = () => {
        lost();
        this.end();
      };
      socket.onmessage = ({ data }) => {
        const m = JSON.parse(data) as Message;
        if (m.type === "server.action.interaction_connected") there();
        else this.hear(m);
      };
    });
  }

  private send(type: string, more: object) {
    if (this.socket.readyState === OPEN) this.socket.send(JSON.stringify({ type, origin: "client", timestamp: Date.now() / 1000, ...more }));
  }

  /** From now on, everything the reader says is sent. */
  private listen() {
    const ear = new AudioWorkletNode(this.ctx, "mic", { numberOfOutputs: 0 });
    ear.port.onmessage = ({ data }: MessageEvent<Int16Array>) => this.send("client.media.audio_chunk", { audio_base64: base64(data), format: "audio/wav", sample_rate: 16_000 });
    this.ctx.createMediaStreamSource(this.mic).connect(ear);
  }

  private hear(m: Message) {
    if (this.over) return;
    if (m.type === "server.system.ping") this.send("client.system.pong", { event_id: m.event_id });
    else if (m.type === "server.media.audio_chunk" && m.audio_base64 && m.sample_rate === SPEECH_RATE) this.talk.onSpeech(samplesOf(m.audio_base64), SPEECH_RATE);
    else if (m.type === "server.event.transcription" && m.role === "bot" && m.content) this.talk.onWords(m.content);
    else if (m.type === "server.event.user_interrupt") this.talk.onInterrupt();
    else if (m.type === "server.action.interaction_end") this.end();
  }

  private end = () => {
    if (this.over) return;
    this.close();
    this.talk.onEnd();
  };

  /** Hangs up, and lets go of the microphone at once. */
  close() {
    if (this.over) return;
    this.over = true;
    this.timers.forEach(clearTimeout);
    this.mic.getTracks().forEach((t) => t.stop());
    void this.ctx.close();
    this.socket.close();
  }
}
