import "server-only";
import { SPEAKERS } from "./speakers";
import type { Lang, Voice } from "./types";

/** Sarvam's models. Its agents are in cowork.ts. The key never leaves the server. */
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

/** With `keep`, the answer is stored on the server, and given to whoever asks the same again. Only for words of our own. */
async function call(path: string, body?: FormData | object, keep = false): Promise<unknown> {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw new SarvamError("SARVAM_API_KEY is not set", 401);
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: body ? "POST" : "GET",
      headers: { "api-subscription-key": key, ...(form || !body ? {} : { "content-type": "application/json" }) },
      body: form ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(keep && { cache: "force-cache" as const }),
    });
  } catch {
    throw new SarvamError(`No reply from ${path}`, 504);
  }
  if (!res.ok) {
    const { error } = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new SarvamError(`${path} answered ${res.status}: ${error?.message?.slice(0, 160) ?? "no reason given"}`, res.status);
  }
  return res.json();
}

const post = (path: string, body: FormData | object, keep?: boolean) => call(path, body, keep);

/** Saaras: speech in any supported language to text. */
export type Word = { text: string; start: number; end: number };
export async function transcribe(audio: Blob, timed = false): Promise<{ text: string; lang: string | null; words?: Word[] }> {
  const type = audio.type.split(";")[0];
  const ext = type.includes("mp4") ? "mp4" : type.includes("mpeg") ? "mp3" : type.includes("wav") ? "wav" : "webm";
  const form = new FormData();
  form.append("file", new Blob([audio], { type: type || "audio/webm" }), `speech.${ext}`);
  form.append("model", "saaras:v4");
  form.append("mode", "transcribe");
  form.append("language_code", "unknown");
  if (timed) form.append("timestamp_granularity", "word");
  const r = (await post("/speech-to-text", form)) as { transcript?: string; language_code?: string | null; words?: Word[] };
  return { text: (r.transcript ?? "").trim(), lang: r.language_code ?? null, ...(timed ? { words: r.words ?? [] } : {}) };
}

/** Dictate: up to thirty seconds of speech, written as its speaker would have written it, without the ums. */
export async function dictate(audio: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", audio, "note.wav");
  const r = (await post("/v2/dictate", form)) as { text?: string; transcript?: string };
  return (r.text || r.transcript || "").trim();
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

/**
 * Sarvam Vision, through Document AI: the words on a photographed page or in a PDF,
 * printed or handwritten, in reading order. A picture without words gives an empty string.
 */
export async function readPages(file: Blob): Promise<string> {
  const pdf = file.type === "application/pdf";
  const form = new FormData();
  form.append("file", file, pdf ? "page.pdf" : "page.jpg");
  form.append("output_format", "json");
  form.append("content_type", "mixed");
  if (pdf) form.append("digital_text", "true");
  const { job_id } = (await post("/doc-ai/v1/job/parse", form)) as { job_id?: string };
  if (!job_id) throw new SarvamError("Document AI gave no job", 502);
  const job = `/doc-ai/v1/job/${encodeURIComponent(job_id)}`;
  for (const end = Date.now() + READ_MS; ; ) {
    await new Promise((r) => setTimeout(r, 600));
    const { status = "" } = (await call(`${job}/status`)) as { status?: string };
    if (/completed$/.test(status)) break;
    if (/failed|rejected/.test(status)) throw new SarvamError(`Document AI could not read the file: ${status}`, 400);
    if (Date.now() > end) throw new SarvamError("Document AI is still reading", 504);
  }
  type Block = { text?: string; layout_tag?: string; reading_order?: number };
  const r = (await call(`${job}/results`)) as { documents?: { pages?: { blocks?: Block[] }[] }[] };
  return (r.documents ?? [])
    .flatMap((d) => d.pages ?? [])
    .flatMap((p) => [...(p.blocks ?? [])].sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0)))
    .filter((b) => b.text && !NOT_STORY.test(b.layout_tag ?? ""))
    .map((b) => b.text!.trim())
    .join("\n\n");
}
const READ_MS = 45_000;
/** Page furniture and pictures, which are no part of what is being read. */
const NOT_STORY = /header|footer|page|image|figure|chart|table|formula|footnote/i;

/** Gemma 4, served by Sarvam. Sarvam Vision reads words; a drawing without words needs a model that sees things. */
export async function see(picture: Blob, instructions: string): Promise<string> {
  const data = Buffer.from(await picture.arrayBuffer()).toString("base64");
  const r = (await post("/v2/chat/completions", {
    model: "gemma4",
    temperature: 0.3,
    max_tokens: 900,
    reasoning_effort: "none",
    messages: [
      {
        role: "user",
        content: [
          { type: "image_url", image_url: { url: `data:${picture.type};base64,${data}` } },
          { type: "text", text: instructions },
        ],
      },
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

/**
 * Speaks in the voice of a short sample. The sample is sent with each request and never saved
 * as a voice at Sarvam. Callers must have checked its owner's permit first.
 */
export async function speakAs(text: string, lang: Lang, sample: Uint8Array): Promise<Buffer> {
  if (!text.trim() || text.length > MAX_SPOKEN) throw new SarvamError("Text is empty or too long to speak", 400);
  const form = new FormData();
  form.append("ref_audio", new Blob([new Uint8Array(sample)], { type: "audio/wav" }), "voice.wav");
  form.append("text", text);
  form.append("language_code", lang);
  form.append("output_audio_codec", "mp3");
  form.append("speech_sample_rate", "24000");
  form.append("remove_background_noise", "true");
  const r = (await post("/voices/clone", form)) as { audio?: string; audio_b64?: string };
  const audio = r.audio_b64 ?? r.audio;
  if (!audio) throw new SarvamError("Voice cloning returned no audio", 502);
  return Buffer.from(audio, "base64");
}

export async function translate(text: string, to: Lang, from: Lang | "auto" = "en-IN", keep = false): Promise<string> {
  if (from === to) return text;
  const job = { input: text, source_language_code: from, target_language_code: to, model: from === "auto" ? "mayura:v1" : "sarvam-translate:v1" };
  const r = (await post("/translate", job, keep)) as { translated_text?: string };
  if (!r.translated_text) throw new SarvamError("Translate returned nothing", 502);
  return r.translated_text;
}
