import type { Lang, Score, Voice, World } from "./types";

export class ApiFailure extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

async function call(path: string, body: FormData | object, signal?: AbortSignal): Promise<Response> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method: "POST", signal, body: form ? body : JSON.stringify(body), headers: form ? undefined : { "content-type": "application/json" } });
  } catch {
    throw new ApiFailure("offline");
  }
  if (res.ok) return res;
  const { error } = (await res.json().catch(() => ({}))) as { error?: string };
  throw new ApiFailure(error ?? "try_again");
}

export async function listen(audio: Blob): Promise<{ text: string; lang: string | null }> {
  const form = new FormData();
  form.append("audio", audio, "speech");
  return (await call("listen", form)).json();
}
export async function recall(text: string, world: World): Promise<Record<string, Score>> {
  const facts = world.beats.map((b) => ({ id: b.id, text: b.fact }));
  return (await (await call("recall", { text: text.slice(0, 3000), facts })).json()).scores;
}
export async function answer(question: string, reply: string, fact: { id: string; text: string }): Promise<Score> {
  return (await (await call("answer", { question, answer: reply.slice(0, 1500), fact })).json()).score;
}
export async function translate(texts: string[], to: Lang): Promise<string[]> {
  return (await (await call("translate", { texts, to })).json()).texts;
}
export async function makeWorld(page: string): Promise<World> {
  return (await (await call("world", { page })).json()).world;
}

const voices = new Map<string, Promise<ArrayBuffer>>();
/** Built-in lines are recorded files. Everything else is spoken by Bulbul on request, once. */
export function voice(text: string, lang: Lang, who: Voice, file?: string): Promise<ArrayBuffer> {
  const key = `${lang}|${who}|${text}`;
  let v = voices.get(key);
  if (!v) {
    v = (async () => {
      if (file) {
        const r = await fetch(file).catch(() => null);
        if (r?.ok) return r.arrayBuffer();
      }
      return (await call("speak", { text: text.slice(0, 700), lang, voice: who })).arrayBuffer();
    })();
    voices.set(key, v);
    v.catch(() => voices.delete(key));
  }
  return v;
}
