import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/translate/route";
import { WORLDS } from "@/lib/worlds";

describe("translations", () => {
  const asked: { input: string; cache?: RequestCache }[] = [];
  beforeEach(() => {
    asked.length = 0;
    vi.stubEnv("SARVAM_API_KEY", "test");
    vi.stubGlobal("fetch", async (_: string, init: RequestInit) => {
      asked.push({ input: JSON.parse(String(init.body)).input, cache: init.cache });
      return Response.json({ translated_text: "…" });
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("keeps the built-in books for the next reader, and never what somebody has written", async () => {
    const ours = WORLDS[0].beats[0].passage;
    const theirs = "My grandmother had a mango tree.";
    const body = JSON.stringify({ texts: [ours, theirs], to: "kn-IN" });
    const res = await POST(new Request("http://localhost/api/translate", { method: "POST", body, headers: { "content-type": "application/json", host: "localhost", origin: "http://localhost" } }));
    expect(res.status).toBe(200);
    expect(asked).toEqual([
      { input: ours, cache: "force-cache" },
      { input: theirs, cache: undefined },
    ]);
  });
});
