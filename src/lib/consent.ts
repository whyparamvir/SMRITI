import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { decide, transcribe } from "./sarvam";

/**
 * A voice can only be used if its owner says so, out loud, in the same recording the voice
 * is copied from. The server signs that recording; without the signature nothing is cloned.
 */
export const SAMPLE_MIN = 5;
export const SAMPLE_MAX = 15;
const VALID_MS = 90 * 86_400_000;

const sign = (audio: Uint8Array, until: number) => {
  const key = createHash("sha256").update(`smriti-voice:${process.env.SARVAM_API_KEY?.trim() ?? ""}`).digest();
  return createHmac("sha256", key).update(createHash("sha256").update(audio).digest()).update(String(until)).digest("hex");
};

export const permit = (audio: Uint8Array, now: number) => `${now + VALID_MS}.${sign(audio, now + VALID_MS)}`;

export function permitted(audio: Uint8Array, token: string, now: number): boolean {
  const [until, mark] = token.split(".");
  if (!/^\d{10,16}$/.test(until ?? "") || Number(until) < now || !/^[0-9a-f]{64}$/.test(mark ?? "")) return false;
  return timingSafeEqual(Buffer.from(mark, "hex"), Buffer.from(sign(audio, Number(until)), "hex"));
}

/** Length in seconds of a plain 16-bit mono WAV, or 0 if it is anything else. */
export function wavSeconds(b: Uint8Array): number {
  if (b.length < 44) return 0;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (i: number) => String.fromCharCode(...b.subarray(i, i + 4));
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE" || tag(12) !== "fmt " || tag(36) !== "data") return 0;
  if (v.getUint16(20, true) !== 1 || v.getUint16(22, true) !== 1 || v.getUint16(34, true) !== 16) return 0;
  return (b.length - 44) / 2 / v.getUint32(24, true);
}

export async function saysYes(audio: Blob): Promise<boolean> {
  const { text } = await transcribe(audio);
  if (!text) return false;
  const p = await decide(text, {
    own: "Does the speaker say that this is their own voice?",
    agree: "Does the speaker agree to lend this voice, or allow it to be used, for books or stories?",
  });
  return p.own >= 0.6 && p.agree >= 0.6;
}
