import { fail, guarded } from "@/lib/http";
import { transcribe } from "@/lib/sarvam";

export const maxDuration = 60;
const MAX_BYTES = 3_000_000;

export async function POST(req: Request) {
  return guarded(req, async () => {
    const form = await req.formData().catch(() => null);
    const audio = form?.get("audio");
    if (!(audio instanceof Blob) || audio.size < 200 || audio.size > MAX_BYTES) return fail("bad_input", 400);
    return Response.json(await transcribe(audio, form?.get("timed") === "1"));
  });
}
