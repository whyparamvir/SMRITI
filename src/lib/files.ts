import type { Gift } from "./gift";
import { onePage, unzip, wordText } from "./page-text";

/** What a reader brings, made ready in the browser: a page, a drawing, or a book to take pages from. */
export type Opened =
  | { kind: "text"; text: string; rest: string }
  | { kind: "picture"; send: Blob; keep: string }
  | { kind: "book"; pages: number; from: (page: number) => Promise<Blob> }
  /** A voice note: a story that somebody has already told. */
  | { kind: "sound"; recording: Blob }
  | { kind: "gift"; gift: Gift; media: Blob };

/** Vercel refuses request bodies over 4.5 MB. */
const SEND_MAX = 4_000_000;
/** How many pages of a book are read at a time. Three always hold enough for one world. */
export const PAGES_SENT = 3;
export class CannotOpen extends Error {}

const kept = (image: ImageBitmap, longest: number) => {
  const k = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * k));
  canvas.height = Math.max(1, Math.round(image.height * k));
  const g = canvas.getContext("2d")!;
  // A see-through picture is a picture on white paper.
  g.fillStyle = "#fff";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
};

async function openPicture(file: Blob): Promise<Opened> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new CannotOpen();
  const send = await new Promise<Blob | null>((done) => kept(image, 2000).toBlob(done, "image/jpeg", 0.88));
  const keep = kept(image, 760).toDataURL("image/jpeg", 0.82);
  image.close();
  if (!send || send.size > SEND_MAX) throw new CannotOpen();
  return { kind: "picture", send, keep };
}

async function openBook(file: Blob): Promise<Opened> {
  const { PDFDocument } = await import("pdf-lib");
  const book = await PDFDocument.load(await file.arrayBuffer()).catch(() => null);
  if (!book) throw new CannotOpen();
  const pages = book.getPageCount();
  return {
    kind: "book",
    pages,
    // Only the pages that are needed ever leave the browser.
    from: async (page) => {
      const first = Math.max(1, Math.min(pages, Math.floor(page) || 1)) - 1;
      for (let n = Math.min(PAGES_SENT, pages - first); n > 0; n--) {
        const part = await PDFDocument.create();
        const copied = await part.copyPages(book, Array.from({ length: n }, (_, i) => first + i));
        copied.forEach((p) => part.addPage(p));
        const out = new Blob([new Uint8Array(await part.save())], { type: "application/pdf" });
        if (out.size <= SEND_MAX) return out;
      }
      throw new CannotOpen();
    },
  };
}

/** A Word file already holds its exact words, so it is read here and sent nowhere. */
async function openWord(file: Blob): Promise<Opened> {
  const xml = await unzip(await file.arrayBuffer(), "word/document.xml").catch(() => null);
  const page = onePage(wordText(xml ?? ""));
  if (!page.text) throw new CannotOpen();
  return { kind: "text", ...page };
}

const SOUNDS = ["OggS", "RIFF", "ID3", "fLaC", "\xff\xfb", "\xff\xf1"];

export async function openFile(file: Blob): Promise<Opened> {
  const { fromFile } = await import("./gift");
  const sent = await fromFile(file);
  if (sent) return { kind: "gift", ...sent };
  const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 5).arrayBuffer()));
  if (head === "%PDF-") return openBook(file);
  if (head.startsWith("PK")) return openWord(file);
  if (/^(audio|video)\//.test(file.type) || SOUNDS.some((s) => head.startsWith(s))) return { kind: "sound", recording: file };
  if (file.type === "text/plain") return { kind: "text", ...onePage(await file.text()) };
  return openPicture(file);
}
