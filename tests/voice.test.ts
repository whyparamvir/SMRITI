import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clipsFor, type Spoken } from "@/lib/clips";

const { decide, transcribe } = vi.hoisted(() => ({ decide: vi.fn(), transcribe: vi.fn() }));
vi.mock("@/lib/sarvam", () => ({ decide, transcribe }));
const { permit, permitted, saysYes, wavSeconds } = await import("@/lib/consent");

const say = (text: string, piece = 0, from = 0): Spoken[] => text.split(" ").map((t, i) => ({ text: t, start: from + i, end: from + i + 0.8, piece }));

describe("finding a passage in the recording", () => {
  it("gives each passage its own stretch", () => {
    const [a, b] = clipsFor(["एक बंदर था।", "वह खुश था।"], say("एक बंदर था वह खुश था"));
    expect(a).toEqual([{ piece: 0, from: 0, to: 3 }]);
    expect(b![0].from).toBeCloseTo(2.88);
    expect(b![0].to).toBeCloseTo(6);
  });
  it("follows a passage across two recorded pieces", () => {
    const [a] = clipsFor(["The fox ran home fast"], [...say("The fox ran"), ...say("home fast", 1)]);
    expect(a!.map((c) => c.piece)).toEqual([0, 1]);
  });
  it("forgives small corrections and drops rewritten passages", () => {
    const spoken = say("the little fox ran to the old house and slept");
    expect(clipsFor(["The little fox ran to the red house"], spoken)[0]).not.toBeNull();
    expect(clipsFor(["A brave tiger swam across the river"], spoken)[0]).toBeNull();
  });
  it("never plays words the teller has cut out", () => {
    const spoken = say("the fox slept um sorry wait let me say that again okay so then he woke up");
    expect(clipsFor(["The fox slept woke up"], spoken)[0]).toBeNull();
  });
});

function wav(seconds: number, rate = 16000) {
  const b = new Uint8Array(44 + Math.round(seconds * rate) * 2);
  const v = new DataView(b.buffer);
  [..."RIFF"].forEach((c, i) => (b[i] = c.charCodeAt(0)));
  [..."WAVEfmt "].forEach((c, i) => (b[8 + i] = c.charCodeAt(0)));
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint16(34, 16, true);
  [..."data"].forEach((c, i) => (b[36 + i] = c.charCodeAt(0)));
  return b;
}

describe("a lent voice", () => {
  beforeEach(() => vi.stubEnv("SARVAM_API_KEY", "k1"));
  afterEach(() => vi.unstubAllEnvs());

  it("measures only the plain recordings it accepts", () => {
    expect(wavSeconds(wav(12))).toBeCloseTo(12);
    expect(wavSeconds(new Uint8Array(5000))).toBe(0);
  });
  it("works for the signed recording and nothing else", () => {
    const mine = wav(6);
    const other = wav(6);
    other[100] = 7;
    const token = permit(mine, 1_800_000_000_000);
    expect(permitted(mine, token, 1_800_000_000_001)).toBe(true);
    expect(permitted(other, token, 1_800_000_000_001)).toBe(false);
    expect(permitted(mine, token, 1_900_000_000_000)).toBe(false);
    for (const bad of ["", ".", "1.2", "9999999999999." + "0".repeat(64), token.replace(/^\d/, "9")]) expect(permitted(mine, bad, 1_800_000_000_001)).toBe(false);
    vi.stubEnv("SARVAM_API_KEY", "k2");
    expect(permitted(mine, token, 1_800_000_000_001)).toBe(false);
  });
  it("needs both: my own voice, and I lend it", async () => {
    transcribe.mockResolvedValue({ text: "words" });
    decide.mockResolvedValueOnce({ own: 0.95, agree: 0.9 });
    expect(await saysYes(new Blob())).toBe(true);
    decide.mockResolvedValueOnce({ own: 0.95, agree: 0.2 });
    expect(await saysYes(new Blob())).toBe(false);
    transcribe.mockResolvedValue({ text: "" });
    expect(await saysYes(new Blob())).toBe(false);
  });
});
