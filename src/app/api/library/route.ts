import { z } from "zod";
import { fail, guarded, readJson } from "@/lib/http";
import { findBooks, openAt } from "@/lib/librarian";
import { placeOf } from "@/lib/shelves";

export const maxDuration = 60;
const Wish = z.object({ wish: z.string().trim().min(2).max(500) });
/** An agent works for several seconds and searches the web, so asking it counts as much as this many other requests. */
const COST = 15;

/** What a reader feels like reading, in any language. Answers with free books that suit. */
export async function POST(req: Request) {
  return guarded(
    req,
    async () => {
      const body = await readJson(req, Wish);
      if (!body) return fail("bad_input", 400);
      return Response.json({ books: await findBooks(body.wish) });
    },
    COST,
  );
}

/** The text of one of those books. */
export async function GET(req: Request) {
  return guarded(req, async () => {
    const place = placeOf(new URL(req.url).searchParams.get("address") ?? "");
    if (!place) return fail("bad_input", 400);
    const book = await openAt(place);
    if (!book) return fail("nothing_seen", 404);
    return Response.json(book, { headers: { "cache-control": "public, max-age=86400, s-maxage=2592000" } });
  });
}
