import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { translate } from "@/lib/sarvam";
import { LANG_CODES } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";

export const maxDuration = 60;
const Body = z.object({
  texts: z.array(z.string().trim().min(1).max(900)).min(1).max(14),
  to: z.enum(LANG_CODES),
  from: z.enum(LANG_CODES).or(z.literal("auto")).default("en-IN"),
});

/** The words of the built-in books. Their translations are kept for the next reader. What a reader has written never is. */
const OURS = new Set(WORLDS.flatMap((w) => w.beats.flatMap((b) => [b.passage, b.question])));

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body as z.ZodType<z.infer<typeof Body>>);
    if (!body) return fail("bad_input", 400);
    return Response.json({ texts: await Promise.all(body.texts.map((t) => translate(t, body.to, body.from, OURS.has(t)))) });
  });
}
