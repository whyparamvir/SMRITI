import { permitted } from "@/lib/consent";
import { fail, guarded } from "@/lib/http";
import { MAX_SPOKEN, speakAs } from "@/lib/sarvam";
import { LANG_CODES } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return guarded(req, async () => {
    const form = await req.formData().catch(() => null);
    const audio = form?.get("audio");
    const text = String(form?.get("text") ?? "").trim();
    const lang = LANG_CODES.find((l) => l === form?.get("lang"));
    if (!(audio instanceof Blob) || audio.size > 2_000_000 || !text || text.length > MAX_SPOKEN || !lang) return fail("bad_input", 400);
    const bytes = new Uint8Array(await audio.arrayBuffer());
    if (!permitted(bytes, String(form?.get("permit") ?? ""), Date.now())) return fail("no_consent", 403);
    const mp3 = await speakAs(text, lang, bytes);
    return new Response(new Uint8Array(mp3), { headers: { "content-type": "audio/mpeg", "cache-control": "private, no-store" } });
  });
}
