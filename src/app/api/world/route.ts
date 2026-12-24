import { z } from "zod";
import { PAGE_MAX, PAGE_MIN, worldFromPage } from "@/lib/anypage";
import { fail, guarded, readJson } from "@/lib/http";

export const maxDuration = 60;
const Body = z.object({ page: z.string().trim().min(PAGE_MIN).max(PAGE_MAX) });

export async function POST(req: Request) {
  return guarded(req, async () => {
    const body = await readJson(req, Body);
    if (!body) return fail("bad_input", 400);
    const world = await worldFromPage(`page-${crypto.randomUUID().slice(0, 8)}`, body.page);
    return world ? Response.json({ world }) : fail("bad_input", 422);
  });
}
