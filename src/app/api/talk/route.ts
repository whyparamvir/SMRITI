import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { mayTalk } from "@/lib/limits";
import { PAGE_MAX, READ_MAX } from "@/lib/page-limits";
import { call } from "@/lib/talk";
import { LANG_CODES } from "@/lib/types";

export const maxDuration = 60;
const Asked = z.object({
  book: z.string().trim().min(1).max(200),
  read: z.string().max(READ_MAX),
  page: z.string().trim().min(1).max(PAGE_MAX),
  guest: z.object({ name: z.string().trim().min(1).max(60), voice: z.enum(["deep", "bright"]) }).optional(),
  lang: z.enum(LANG_CODES),
});
/** A conversation is paid for by the minute, so it counts as much as this many other requests. */
const COST = 60;

/** Somebody in the book is ready to talk. The conversation itself goes from the browser straight to Sarvam. */
export async function POST(req: Request) {
  return guarded(
    req,
    async () => {
      const asked = await readJson(req, Asked);
      if (!asked) return fail("bad_input", 400);
      if (!mayTalk(Date.now())) return fail("talked_out", 429);
      return Response.json(await call(asked));
    },
    COST,
  );
}
