import "server-only";
import { createHash } from "node:crypto";
import { SarvamError } from "./sarvam";

/**
 * Sarvam Cowork, from code: its agents are Managed Agents (https://docs.sarvam.ai/managed-agents/overview).
 * An agent plans, searches the web, checks its own work on Sarvam's side, and answers in the shape it was given.
 */
const BASE = "https://chat.sarvamclaw.sarvam.ai";
export type Agent = { name: string; instructions: string; settings: Record<string, unknown> };

async function call(path: string, o: { body?: object; method?: string; ms?: number } = {}): Promise<Response> {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw new SarvamError("SARVAM_API_KEY is not set", 401);
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: o.method ?? (o.body ? "POST" : "GET"),
      headers: { authorization: `Bearer ${key}`, "x-panja-origin": "managed_agents", "content-type": "application/json" },
      body: o.body && JSON.stringify(o.body),
      signal: AbortSignal.timeout(o.ms ?? 10_000),
    });
  } catch {
    throw new SarvamError(`No reply from agents ${path}`, 504);
  }
  if (!res.ok) throw new SarvamError(`agents ${path} answered ${res.status}`, res.status);
  return res;
}
const json = async <T>(r: Promise<Response>) => (await (await r).json()) as T;

const ids = new Map<string, Promise<string>>();
/**
 * An agent is code, like the rest of the app: the first request makes it, and every later one finds it
 * by its name. The name ends in a mark of what the agent is told, so a changed agent is a new one.
 */
function idOf(agent: Agent): Promise<string> {
  const name = `${agent.name}-${createHash("sha256").update(JSON.stringify([agent.instructions, agent.settings])).digest("hex").slice(0, 8)}`;
  const known = ids.get(name);
  if (known) return known;
  const id = (async () => {
    const { data } = await json<{ data: { id: string; name: string; deployState?: string }[] }>(call("/v2/agents?limit=100"));
    const made = data.find((a) => a.name === name && a.deployState !== "draft");
    if (made) return made.id;
    const { id } = await json<{ id: string }>(call("/v2/agents", { body: { name, instructions: agent.instructions, settings: { version: 1, ...agent.settings } } }));
    await call(`/v2/agents/${id}/versions`, { body: { note: "Made by the app" } });
    await call(`/v2/agents/${id}/deploy`, { body: {} });
    return id;
  })();
  ids.set(name, id);
  id.catch(() => ids.delete(name));
  return id;
}

/** Gives an agent one task, and waits for what it finds. Nothing of the conversation is kept afterwards. */
export async function delegate(agent: Agent, task: string, ms: number): Promise<unknown> {
  const agentId = await idOf(agent);
  const session = await json<{ id: string }>(call("/v1/conversations", { body: { agentId } }));
  try {
    const said = await call("/v1/responses", { ms, body: { id: session.id, agentId, message: { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: task }] } } });
    const events = (await said.text().catch(() => "")).matchAll(/^data: (\{.*\})$/gm);
    for (const [, line] of events) {
      const event = JSON.parse(line) as { type: string; data?: { output?: unknown } };
      if (event.type === "data-output") return event.data?.output;
    }
    throw new SarvamError("The agent gave no answer", 502);
  } finally {
    void call(`/v1/conversations/${session.id}`, { method: "DELETE" }).catch(() => {});
  }
}
