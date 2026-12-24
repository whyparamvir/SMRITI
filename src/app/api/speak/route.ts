import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { MAX_SPOKEN, speak } from "@/lib/sarvam";
import { LANG_CODES, VOICES } from "@/lib/types";

export const maxDuration = 60;
const Body = z.object({
  text: z.string().trim().min(1).max(MAX_SPOKEN),
  lang: z.enum(LANG_CODES),
  voice: z.enum(VOICES),
});

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body);
    if (!body) return fail("bad_input", 400);
    const mp3 = await speak(body.text, body.lang, body.voice);
    return new Response(new Uint8Array(mp3), {
      headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" },
    });
  });
}
