import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { translate } from "@/lib/sarvam";
import { LANG_CODES } from "@/lib/types";

export const maxDuration = 60;
const Body = z.object({
  texts: z.array(z.string().trim().min(1).max(900)).min(1).max(14),
  to: z.enum(LANG_CODES),
  from: z.enum(LANG_CODES).or(z.literal("auto")).default("en-IN"),
});

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body as z.ZodType<z.infer<typeof Body>>);
    if (!body) return fail("bad_input", 400);
    return Response.json({ texts: await Promise.all(body.texts.map((t) => translate(t, body.to, body.from))) });
  });
}
