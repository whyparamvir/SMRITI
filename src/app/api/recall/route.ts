import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { scoreRetelling } from "@/lib/recall";

export const maxDuration = 60;
const Body = z.object({
  text: z.string().trim().min(1).max(3000),
  facts: z.array(z.object({ id: z.string().regex(/^[a-z0-9]{1,20}$/), text: z.string().min(3).max(260) })).min(1).max(8),
});

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body);
    if (!body) return fail("bad_input", 400);
    return Response.json({ scores: await scoreRetelling(body.text, body.facts) });
  });
}
