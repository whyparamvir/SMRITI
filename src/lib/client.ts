import type { Guest } from "./guests";
import type { Found } from "./librarian";
import type { Beat, Lang, Score, Voice, World } from "./types";
import { vault } from "./vault";

export class ApiFailure extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

async function call(path: string, body?: FormData | object, signal?: AbortSignal): Promise<Response> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method: body ? "POST" : "GET", signal, body: form ? body : JSON.stringify(body), headers: form || !body ? undefined : { "content-type": "application/json" } });
  } catch {
    throw new ApiFailure("offline");
  }
  if (res.ok) return res;
  const { error } = (await res.json().catch(() => ({}))) as { error?: string };
  throw new ApiFailure(error ?? "try_again");
}

export type Heard = { text: string; lang: string | null; words?: { text: string; start: number; end: number }[] };
export async function listen(audio: Blob, timed = false): Promise<Heard> {
  const form = new FormData();
  if (timed) form.append("timed", "1");
  form.append("audio", audio, "speech");
  return (await call("listen", form)).json();
}
/** Writes down what a reader says about a passage. */
export async function writeNote(audio: Blob): Promise<string> {
  const form = new FormData();
  form.append("audio", audio, "note.wav");
  return (await (await call("note", form)).json()).text;
}
export async function turnNote(text: string, to: Lang): Promise<string> {
  return (await (await call("note/turn", { text, to })).json()).text;
}
export async function recall(text: string, beats: Beat[]): Promise<Record<string, Score>> {
  const facts = beats.map((b) => ({ id: b.id, text: b.fact }));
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

/** Asks the librarian for something to read. */
export async function findBooks(wish: string): Promise<Found[]> {
  return (await (await call("library", { wish })).json()).books;
}
export async function takeBook(address: string): Promise<{ title: string; author?: string; text: string }> {
  return (await call(`library?address=${encodeURIComponent(address)}`)).json();
}

/** Where to talk to somebody in a book, with whom, and how the conversation begins. */
export type Call = { address: string; name: string; start: { agent_variables: Record<string, string>; initial_language_name: string; initial_bot_message?: string } };
export async function callUp(asked: { book: string; read: string; page: string; guest?: Guest; lang: Lang }): Promise<Call> {
  return (await call("talk", asked)).json();
}

/** A voice its owner has lent, with the server's signature that they agreed. */
export type Lent = { sample: Blob; permit: string };
export async function lend(sample: Blob): Promise<Lent> {
  const form = new FormData();
  form.append("audio", sample, "voice.wav");
  return { sample, permit: (await (await call("voice", form)).json()).permit };
}

/** Shows Sarvam a page or a drawing. Words come back to be checked; a drawing comes back as a world. */
type Seen = { world: World } | { text: string; rest: string };
export async function look(file: Blob, lang: Lang): Promise<Seen> {
  const form = new FormData();
  form.append("file", file);
  form.append("lang", lang);
  return (await call("look", form)).json();
}

const voices = new Map<string, Promise<ArrayBuffer>>();
/**
 * Built-in lines are recorded files. Everything else is spoken on request, by Bulbul or in a lent
 * voice, and then kept in this browser, so a story can be heard again and again at no cost.
 */
export function voice(text: string, lang: Lang, who: Voice, o: { file?: string; lent?: Lent } = {}): Promise<ArrayBuffer> {
  const { file, lent } = o;
  const key = `said:${lent ? lent.permit.slice(-16) : who}|${lang}|${text}`;
  let v = voices.get(key);
  if (!v) {
    v = (async () => {
      if (file) {
        const r = await fetch(file).catch(() => null);
        if (r?.ok) return r.arrayBuffer();
      }
      const kept = await vault.get<ArrayBuffer>(key);
      if (kept) return kept;
      let res: Response;
      if (lent) {
        const form = new FormData();
        form.append("audio", lent.sample, "voice.wav");
        form.append("permit", lent.permit);
        form.append("lang", lang);
        form.append("text", text.slice(0, 700));
        res = await call("voice/speak", form);
      } else res = await call("speak", { text: text.slice(0, 700), lang, voice: who });
      const data = await res.arrayBuffer();
      void vault.put(key, data).catch(() => {});
      return data;
    })();
    voices.set(key, v);
    v.catch(() => voices.delete(key));
  }
  return v;
}
