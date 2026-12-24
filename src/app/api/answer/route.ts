import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { scoreAnswer } from "@/lib/recall";

export const maxDuration = 60;
const Body = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(1500),
  fact: z.object({ id: z.string().regex(/^[a-z0-9]{1,20}$/), text: z.string().min(3).max(260) }),
});

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body);
    if (!body) return fail("bad_input", 400);
    return Response.json({ score: await scoreAnswer(body.question, body.answer, body.fact) });
  });
}
