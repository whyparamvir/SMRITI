import "server-only";
import { SPEAKERS } from "./speakers";
import type { Lang, Voice } from "./types";

/** The only file that talks to Sarvam. The key never leaves the server. */
const BASE = "https://api.sarvam.ai";
const TIMEOUT_MS = 40_000;

export class SarvamError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "SarvamError";
  }
  /** No credit, no access, or too many requests: retrying at once will not help. */
  get outOfService() {
    return [401, 402, 403, 429].includes(this.status);
  }
}

async function post(path: string, body: FormData | object): Promise<unknown> {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw new SarvamError("SARVAM_API_KEY is not set", 401);
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: "POST",
      headers: { "api-subscription-key": key, ...(form ? {} : { "content-type": "application/json" }) },
      body: form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new SarvamError(`No reply from ${path}`, 504);
  }
  if (!res.ok) throw new SarvamError(`${path} answered ${res.status}`, res.status);
  return res.json();
}

/** Saaras: speech in any supported language to text. */
export async function transcribe(audio: Blob): Promise<{ text: string; lang: string | null }> {
  const type = audio.type.split(";")[0];
  const ext = type.includes("mp4") ? "mp4" : type.includes("mpeg") ? "mp3" : type.includes("wav") ? "wav" : "webm";
  const form = new FormData();
  form.append("file", new Blob([audio], { type: type || "audio/webm" }), `speech.${ext}`);
  form.append("model", "saaras:v4");
  form.append("mode", "transcribe");
  form.append("language_code", "unknown");
  const r = (await post("/speech-to-text", form)) as { transcript?: string; language_code?: string | null };
  return { text: (r.transcript ?? "").trim(), lang: r.language_code ?? null };
}

/** Prism: the probability that each statement about `state` is true. */
export async function decide(state: unknown, questions: Record<string, string>): Promise<Record<string, number>> {
  const r = (await post("/v2/systemone", {
    model: "sarvam-prism",
    state,
    questions: Object.fromEntries(
      Object.entries(questions).map(([id, instructions]) => [id, { type: "noul", instructions }]),
    ),
  })) as { answers?: Record<string, { noul?: number }> };
  return Object.fromEntries(
    Object.keys(questions).map((id) => {
      const p = r.answers?.[id]?.noul;
      if (typeof p !== "number") throw new SarvamError(`Prism gave no answer for ${id}`, 502);
      return [id, p];
    }),
  );
}

/**
 * Sarvam 105B, in its conversational form. It answers without a hidden reasoning
 * phase, so a page becomes a world in about a second instead of twenty.
 */
export async function chat(system: string, user: string): Promise<string> {
  const r = (await post("/v2/chat/completions", {
    model: "sarvam-105b-conversations",
    temperature: 0.1,
    max_tokens: 1500,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  })) as { choices?: { message?: { content?: string | null } }[] };
  return r.choices?.[0]?.message?.content ?? "";
}

export { SPEAKERS };

export const MAX_SPOKEN = 700;

export async function speak(text: string, lang: Lang, voice: Voice): Promise<Buffer> {
  if (!text.trim() || text.length > MAX_SPOKEN) throw new SarvamError("Text is empty or too long to speak", 400);
  const r = (await post("/text-to-speech", {
    text,
    language_code: lang,
    model: "bulbul:v3",
    ...SPEAKERS[voice],
    speech_sample_rate: 24000,
    output_audio_codec: "mp3",
  })) as { audios?: string[] };
  if (!r.audios?.[0]) throw new SarvamError("Bulbul returned no audio", 502);
  return Buffer.from(r.audios[0], "base64");
}

export async function translate(text: string, to: Lang, from: Lang | "auto" = "en-IN"): Promise<string> {
  if (from === to) return text;
  const r = (await post("/translate", {
    input: text,
    source_language_code: from,
    target_language_code: to,
    model: from === "auto" ? "mayura:v1" : "sarvam-translate:v1",
  })) as { translated_text?: string };
  if (!r.translated_text) throw new SarvamError("Translate returned nothing", 502);
  return r.translated_text;
}
