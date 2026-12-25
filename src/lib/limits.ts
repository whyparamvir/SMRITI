const WINDOW_MS = 10 * 60_000;
/** Following someone who reads aloud takes about 50 requests a minute. */
export const MAX_REQUESTS = 700;
const hits = new Map<string, number[]>();

/**
 * Sliding-window limiter. It lives in one server instance's memory, so it slows
 * abuse down; it is not a hard cap across a whole deployment.
 */
export function allow(address: string, now: number, cost = 1): boolean {
  const recent = (hits.get(address) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length + cost > MAX_REQUESTS) {
    hits.set(address, recent);
    return false;
  }
  for (let i = 0; i < cost; i++) recent.push(now);
  hits.set(address, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return true;
}
