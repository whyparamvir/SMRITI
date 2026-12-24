import { worldFromDrawing } from "@/lib/drawing";
import { fail, guarded } from "@/lib/http";
import { PAGE_MIN } from "@/lib/page-limits";
import { onePage } from "@/lib/page-text";
import { readPages } from "@/lib/sarvam";
import { toLang } from "@/lib/types";

export const maxDuration = 60;
/** Vercel refuses request bodies over 4.5 MB. */
const MAX_BYTES = 4_200_000;

/** Goes by the first bytes, not by what the file calls itself. */
function kindOf(b: Uint8Array): string | null {
  const head = String.fromCharCode(...b.subarray(0, 8));
  if (head.startsWith("%PDF-")) return "application/pdf";
  if (head.startsWith("\x89PNG\r\n")) return "image/png";
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : null;
}

/**
 * Looks at what the reader holds up. Words come back as `text`, for the reader to check.
 * A drawing comes back as a `world` of its own.
 */
export async function POST(req: Request) {
  return guarded(req, async () => {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof Blob) || file.size > MAX_BYTES) return fail("bad_input", 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = kindOf(bytes);
    if (!type) return fail("bad_input", 400);
    const seen = new Blob([bytes], { type });
    if (type === "application/pdf") {
      const page = onePage(await readPages(seen));
      return page.text ? Response.json(page) : fail("nothing_seen", 422);
    }
    // Both look at once, so nobody has to say whether they are holding a page or a drawing.
    const [words, drawing] = await Promise.allSettled([
      readPages(seen),
      worldFromDrawing(`page-${crypto.randomUUID().slice(0, 8)}`, seen, toLang(String(form?.get("lang")))),
    ]);
    const page = words.status === "fulfilled" ? onePage(words.value) : { text: "", cut: false };
    if (page.text.length >= PAGE_MIN) return Response.json(page);
    if (drawing.status === "fulfilled" && drawing.value) return Response.json({ world: drawing.value });
    if (page.text) return Response.json(page);
    if (words.status === "rejected") throw words.reason;
    if (drawing.status === "rejected") throw drawing.reason;
    return fail("nothing_seen", 422);
  });
}
