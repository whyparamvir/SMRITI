import { look, makeWorld } from "@/lib/client";
import { openFile, PAGES_SENT } from "@/lib/files";
import { PAGE_MIN } from "@/lib/page-limits";
import { onePage } from "@/lib/page-text";
import type { Lang, World } from "@/lib/types";
import { vault } from "@/lib/vault";

/**
 * What is still unread of a book that was brought here: the words taken from it so far, and the file
 * with the page to go on from. It waits in this browser under the world made from the part before it.
 */
export type Rest = { text: string; file?: Blob; page?: number };
const restOf = (world: string) => `rest:${world}`;
const nextOf = (world: string) => `next:${world}`;

export const goesOn = (r: Rest | null) => !!r && (r.text.length >= PAGE_MIN || !!r.file);
export const keepRest = (world: string, r: Rest) => vault.put(restOf(world), r);
export const dropRest = (world: string) => Promise.all([vault.drop(restOf(world)), vault.drop(nextOf(world))]);

/** The page after `page`, or nothing at the end of the book. */
export const after = (page: number, pages: number) => (page + PAGES_SENT <= pages ? page + PAGES_SENT : undefined);

/** Takes a few more pages out of the file. */
async function takeMore({ text, file, page }: Rest, lang: Lang): Promise<Rest> {
  const book = file && page ? await openFile(file) : null;
  if (book?.kind !== "book" || !page) return { text };
  const seen = await look(await book.from(page), lang);
  const more = "text" in seen ? `${seen.text} ${seen.rest}` : "";
  const next = after(page, book.pages);
  return { text: `${text} ${more}`.trim(), file: next ? file : undefined, page: next };
}

const coming = new Map<string, Promise<World | null>>();
/**
 * Makes a world of the next pages while this one is being read, so that nobody has to wait for it.
 * It is made once, and kept. Resolves to nothing if the book has ended.
 */
export function nextPages(world: World, lang: Lang): Promise<World | null> {
  const known = coming.get(world.id);
  if (known) return known;
  const making = (async () => {
    const kept = await vault.get<World>(nextOf(world.id));
    if (kept) return kept;
    let rest = await vault.get<Rest>(restOf(world.id));
    if (!rest) return null;
    // A chapter often ends with a nearly empty page, so look a little further before giving up.
    for (let tries = 0; rest.text.length < PAGE_MIN && rest.file && tries < 3; tries++) rest = await takeMore(rest, lang);
    if (rest.text.length < PAGE_MIN) return null;
    const page = onePage(rest.text);
    const next = await makeWorld(page.text);
    next.subtitle = `Goes on from “${world.title}”`;
    const left = { ...rest, text: page.rest };
    if (goesOn(left)) {
      next.more = true;
      await keepRest(next.id, left);
    }
    await vault.put(nextOf(world.id), next);
    return next;
  })();
  coming.set(world.id, making);
  making.catch(() => coming.delete(world.id));
  return making;
}
