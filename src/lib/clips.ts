/** Finds which stretch of a recording belongs to each passage, so a story can be replayed in its teller's own voice. */

export type Spoken = { text: string; start: number; end: number; piece: number };
/** Seconds within one recorded piece. */
export type Clip = { piece: number; from: number; to: number };

const plain = (w: string) => w.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]/gu, "");

/** Pairs each written word with the spoken word it came from, keeping the order (longest common subsequence). */
function pair(written: string[], spoken: string[]): (number | null)[] {
  const n = written.length;
  const m = spoken.length;
  const best = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) best[i][j] = written[i] && written[i] === spoken[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out: (number | null)[] = new Array(n).fill(null);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (written[i] && written[i] === spoken[j]) out[i++] = j++;
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return out;
}

/**
 * For each passage: where to play it from, or null if the teller changed the words so much
 * that the recording no longer says what the page says.
 */
export function clipsFor(passages: string[], spoken: Spoken[]): (Clip[] | null)[] {
  const words = passages.map((p) => p.split(/\s+/).map(plain).filter(Boolean));
  const pairs = pair(words.flat(), spoken.map((w) => plain(w.text)));
  let at = 0;
  return words.map((w) => {
    const hits = pairs.slice(at, (at += w.length)).filter((i): i is number => i !== null);
    if (!w.length || hits.length / w.length < 0.75) return null;
    const [first, last] = [hits[0], hits[hits.length - 1]];
    if (last - first + 1 > w.length * 1.35 + 1) return null;
    const clips: Clip[] = [];
    for (const s of spoken.slice(first, last + 1)) {
      const c = clips[clips.length - 1];
      if (c?.piece === s.piece) c.to = s.end + 0.2;
      else clips.push({ piece: s.piece, from: Math.max(0, s.start - 0.12), to: s.end + 0.2 });
    }
    return clips;
  });
}
