import { PAGE_MAX } from "./page-limits";

/** Splits on sentence ends, including the Devanagari danda, and keeps closing quotes with their sentence. */
export function sentences(page: string): string[] {
  return page
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?।॥…]["'”’)\]]*)\s+(?=\S)/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

const ENDS = /[.!?।॥…:]["'”’)\]]*$/u;

/**
 * Makes one clean page of text read from a photo or a file: lines the page broke are joined again,
 * a heading becomes a sentence of its own, and anything beyond one page is left out at a sentence end.
 */
export function onePage(raw: string): { text: string; cut: boolean } {
  const lines = raw.normalize("NFC").replace(/\r/g, "").replace(/(\p{L})-\n(?=\p{Ll})/gu, "$1").split("\n").map((l) => l.trim());
  while (lines.length && !lines[0]) lines.shift();
  const [first = "", second = ""] = lines;
  // A heading is short beside the lines of the page, and what follows it starts afresh.
  const longest = Math.max(...lines.map((l) => l.length), 0);
  const heading = lines.length > 1 && first.split(/\s+/).length <= 8 && !ENDS.test(first) && !/^\p{Ll}/u.test(second) && (!second || first.length < longest * 0.6);
  const stop = raw.includes("।") ? "।" : ".";
  if (heading) lines[0] = `${first}${stop}\n`;
  const text = lines
    .map((l) => l || "\n")
    .join(" ")
    .replace(/[ \t]*\n\s*/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
  if (text.length <= PAGE_MAX) return { text, cut: false };
  let kept = "";
  for (const s of sentences(text)) {
    if (kept.length + s.length + 1 > PAGE_MAX) break;
    kept += (kept && " ") + s;
  }
  return { text: kept || text.slice(0, PAGE_MAX), cut: true };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (s: string) =>
  s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => (name ? (ENTITIES[name] ?? all) : String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10))));

/** The words of a Word document, paragraph by paragraph, from its word/document.xml. */
export const wordText = (xml: string) =>
  xml
    .split("</w:p>")
    .map((p) => [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:br|tab)\b[^>]*\/>/g)].map((m) => unescape(m[1] ?? " ")).join("").trim())
    .filter(Boolean)
    .join("\n\n");

/** Takes one file out of a zip archive, which is what a .docx is. Null if it is not there. */
export async function unzip(archive: ArrayBuffer, wanted: string): Promise<string | null> {
  const d = new DataView(archive);
  let end = archive.byteLength - 22;
  while (end >= 0 && d.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return null;
  let at = d.getUint32(end + 16, true);
  for (let n = d.getUint16(end + 10, true); n > 0; n--) {
    const name = new TextDecoder().decode(new Uint8Array(archive, at + 46, d.getUint16(at + 28, true)));
    if (name === wanted) {
      const local = d.getUint32(at + 42, true);
      const start = local + 30 + d.getUint16(local + 26, true) + d.getUint16(local + 28, true);
      const packed = new Blob([new Uint8Array(archive, start, d.getUint32(at + 20, true))]);
      const plain = d.getUint16(at + 10, true) === 0 ? packed.stream() : packed.stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Response(plain).text();
    }
    at += 46 + d.getUint16(at + 28, true) + d.getUint16(at + 30, true) + d.getUint16(at + 32, true);
  }
  return null;
}
