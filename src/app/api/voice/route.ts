import { permit, SAMPLE_MAX, SAMPLE_MIN, saysYes, wavSeconds } from "@/lib/consent";
import { fail, guarded } from "@/lib/http";

export const maxDuration = 60;

/** Takes a voice sample. Answers with a signed permit only if its owner agrees in the recording itself. */
export async function POST(req: Request) {
  return guarded(req, async () => {
    const audio = (await req.formData().catch(() => null))?.get("audio");
    if (!(audio instanceof Blob) || audio.size > 2_000_000) return fail("bad_input", 400);
    const bytes = new Uint8Array(await audio.arrayBuffer());
    const seconds = wavSeconds(bytes);
    if (seconds < SAMPLE_MIN || seconds > SAMPLE_MAX) return fail("bad_input", 400);
    if (!(await saysYes(new Blob([bytes], { type: "audio/wav" })))) return fail("no_consent", 403);
    return Response.json({ permit: permit(bytes, Date.now()) });
  });
}
