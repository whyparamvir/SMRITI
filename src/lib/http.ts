import type { z } from "zod";
import { allow } from "./limits";
import { SarvamError } from "./sarvam";

type ApiError = "bad_input" | "busy" | "resting" | "try_again" | "no_consent" | "nothing_seen" | "talked_out";
export const fail = (error: ApiError, status: number) => Response.json({ error }, { status });

const addressOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

/** Shared guard for every route: rate limit first, where a dear request counts as several, then run, then turn failures into plain answers. */
export async function guarded(req: Request, run: () => Promise<Response>, cost = 1): Promise<Response> {
  if (!allow(addressOf(req), Date.now(), cost)) return fail("busy", 429);
  try {
    return await run();
  } catch (e) {
    if (e instanceof SarvamError) {
      console.error("[sarvam]", e.message);
      if (e.outOfService) return fail("resting", 503);
      return e.status === 400 ? fail("bad_input", 400) : fail("try_again", 502);
    }
    console.error("[api]", e instanceof Error ? e.message : "unknown error");
    return fail("try_again", 500);
  }
}

export async function readJson<T>(req: Request, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const r = schema.safeParse(await req.json());
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
