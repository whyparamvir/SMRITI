import { fail, guarded } from "@/lib/http";
import { dictate } from "@/lib/sarvam";

export const maxDuration = 60;
const MAX_BYTES = 1_500_000;

/** What a reader says about a passage, written down the way they would have written it. */
export async function POST(req: Request) {
  return guarded(req, async () => {
    const audio = (await req.formData().catch(() => null))?.get("audio");
    if (!(audio instanceof Blob) || audio.size < 200 || audio.size > MAX_BYTES) return fail("bad_input", 400);
    return Response.json({ text: await dictate(audio) });
  });
}
