import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { chatJson, decide, MAX_SPOKEN, SarvamError, speak, transcribe, translate } from "@/lib/sarvam";

const KEY = "sk-secret-test-key";
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const reply = (content: string | null) => ok({ choices: [{ message: { content } }] });
let fetchMock: ReturnType<typeof vi.fn>;
const sent = (i = 0) => {
  const [url, init] = fetchMock.mock.calls[i];
  return { url: url as string, headers: init.headers, body: init.body };
};

beforeEach(() => {
  vi.stubEnv("SARVAM_API_KEY", ` ${KEY}\n`);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Sarvam client", () => {
  it("sends speech to Saaras v4 and lets it detect the language", async () => {
    fetchMock.mockResolvedValue(ok({ transcript: " बंदर ", language_code: "hi-IN" }));
    expect(await transcribe(new Blob(["x"], { type: "audio/webm;codecs=opus" }))).toEqual({ text: "बंदर", lang: "hi-IN" });
    const { url, headers, body } = sent();
    expect(url).toBe("https://api.sarvam.ai/speech-to-text");
    expect(headers["api-subscription-key"]).toBe(KEY);
    expect(body.get("model")).toBe("saaras:v4");
    expect(body.get("language_code")).toBe("unknown");
    expect(body.get("file").name).toBe("speech.webm");
  });

  it("asks Prism yes/no questions and returns the probabilities", async () => {
    fetchMock.mockResolvedValue(ok({ answers: { a: { noul: 0.9 } } }));
    expect(await decide("text", { a: "Is it?" })).toEqual({ a: 0.9 });
    const body = JSON.parse(sent().body);
    expect(sent().url).toBe("https://api.sarvam.ai/v2/systemone");
    expect(body).toMatchObject({ model: "sarvam-prism", questions: { a: { type: "noul", instructions: "Is it?" } } });
  });

  it("refuses a Prism reply with a missing answer", async () => {
    fetchMock.mockResolvedValue(ok({ answers: {} }));
    await expect(decide("text", { a: "Is it?" })).rejects.toBeInstanceOf(SarvamError);
  });

  it("holds Sarvam 105B to the schema and asks again once", async () => {
    fetchMock.mockResolvedValueOnce(reply(null)).mockResolvedValueOnce(reply('{"n":2}'));
    const r = await chatJson({ system: "s", user: "u", name: "n", schema: z.object({ n: z.number() }) });
    expect(r).toEqual({ n: 2 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const body = JSON.parse(sent().body);
    expect(body.model).toBe("sarvam-105b");
    expect(body.response_format.json_schema).toMatchObject({ strict: true, schema: { additionalProperties: false } });
  });

  it("gives up after the second unusable reply", async () => {
    fetchMock.mockImplementation(async () => reply("not json"));
    await expect(chatJson({ system: "s", user: "u", name: "n", schema: z.object({ n: z.number() }) })).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("speaks with Bulbul and refuses long text without calling it", async () => {
    fetchMock.mockResolvedValue(ok({ audios: [Buffer.from("mp3").toString("base64")] }));
    expect((await speak("hello", "en-IN", "monkey")).toString()).toBe("mp3");
    expect(JSON.parse(sent().body)).toMatchObject({ model: "bulbul:v3", output_audio_codec: "mp3", language_code: "en-IN" });
    await expect(speak("x".repeat(MAX_SPOKEN + 1), "en-IN", "monkey")).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not pay to translate into the same language", async () => {
    expect(await translate("hello", "en-IN")).toBe("hello");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [402, true],
    [403, true],
    [429, true],
    [400, false],
    [500, false],
  ])("status %i: out of service is %s, and the key never leaks", async (status, out) => {
    fetchMock.mockResolvedValue(new Response(`bad key ${KEY}`, { status }));
    const e = await decide("t", { a: "q" }).catch((x) => x);
    expect(e).toBeInstanceOf(SarvamError);
    expect(e.outOfService).toBe(out);
    expect(String(e)).not.toContain(KEY);
  });
});
