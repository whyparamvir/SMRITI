/** Plain recordings that every player can open. */
export const RATE = 22_050;

/** Any recording the browser can play, as one channel of samples. */
export async function samples(recording: Blob): Promise<Float32Array> {
  const sound = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await recording.arrayBuffer());
  const mono = new Float32Array(sound.length);
  for (let c = 0; c < sound.numberOfChannels; c++) sound.getChannelData(c).forEach((v, i) => (mono[i] += v / sound.numberOfChannels));
  return mono;
}

export function toWav(mono: Float32Array): Blob {
  const n = mono.length;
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

/** Saaras hears at most thirty seconds at a time. */
const PIECE_S = 27;
const LOOK_BACK_S = 10;
const WINDOW = Math.round(RATE * 0.2);
/** Cuts a long recording where the teller takes a breath, so no word is split. */
export function breaths(mono: Float32Array): Float32Array[] {
  const out: Float32Array[] = [];
  let from = 0;
  while (mono.length - from > PIECE_S * RATE) {
    let [quietest, cut] = [Infinity, from + PIECE_S * RATE];
    for (let at = cut - WINDOW; at > from + (PIECE_S - LOOK_BACK_S) * RATE; at -= WINDOW >> 1) {
      let loud = 0;
      for (let i = at; i < at + WINDOW; i++) loud += mono[i] * mono[i];
      if (loud < quietest) [quietest, cut] = [loud, at + (WINDOW >> 1)];
    }
    out.push(mono.subarray(from, cut));
    from = cut;
  }
  if (from < mono.length) out.push(mono.subarray(from));
  return out;
}

/** Joins the pieces of a story into one recording, and tells where each piece begins, in seconds. */
export async function joined(pieces: Blob[]): Promise<{ wav: Blob; starts: number[] }> {
  const all = await Promise.all(pieces.map(samples));
  const whole = new Float32Array(all.reduce((n, p) => n + p.length, 0));
  const starts: number[] = [];
  let at = 0;
  for (const p of all) {
    starts.push(at / RATE);
    whole.set(p, at);
    at += p.length;
  }
  return { wav: toWav(whole), starts };
}
