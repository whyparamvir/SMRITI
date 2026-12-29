/**
 * Books that belong to everybody: Project Gutenberg, and Wikisource in every Indian language.
 * Their texts are fetched when somebody asks for them, and none is kept here.
 */
export type Place = { from: "gutenberg"; id: string } | { from: "wikisource"; lang: string; id: string };
export type Text = { title: string; author?: string; paragraphs: string[] };

/** Shorter than this is a list of links, or a page that only says where the text went. */
const SHORTEST = 700;
const enough = (t: Text) => (t.paragraphs.reduce((n, p) => n + p.length, 0) < SHORTEST ? null : t);
const WIKIS = ["en", "hi", "bn", "ta", "te", "mr", "gu", "kn", "ml", "pa", "or", "sa", "as"];

/** Reads the address of a book. Anything but these two libraries is refused, so nothing else is ever fetched. */
export function placeOf(address: string): Place | null {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  if (/^(www\.)?gutenberg\.org$/.test(url.hostname)) {
    const id = /\/(?:ebooks|epub|files)\/(\d{1,6})\b/.exec(url.pathname)?.[1];
    return id ? { from: "gutenberg", id } : null;
  }
  const lang = /^([a-z]{2})(?:\.m)?\.wikisource\.org$/.exec(url.hostname)?.[1];
  const id = decodeURIComponent(/^\/wiki\/(.+)$/.exec(url.pathname)?.[1] ?? "").replace(/_/g, " ").slice(0, 200);
  return lang && WIKIS.includes(lang) && id ? { from: "wikisource", lang, id } : null;
}

/** Both libraries ask not to be hurried, so each page is kept for a month, and a refusal is waited out. */
async function get(url: string): Promise<Response> {
  for (let tries = 0; ; tries++) {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; reading-app/1.0)" }, signal: AbortSignal.timeout(9000), next: { revalidate: 2_592_000 } });
    if (res.status !== 429 || tries === 2) return res;
    await new Promise((r) => setTimeout(r, 1200 * (tries + 1)));
  }
}

const field = (head: string, name: string) => new RegExp(`^${name}: *(.+(?:\\n {2,}.+)*)`, "m").exec(head)?.[1].replace(/\s+/g, " ").trim();
/** Lists of contents, with dots, numbers or only names in a row, and thanks to whoever typed the book in. */
const CLUTTER = /(?:\. ?){5}|(?:\bchapter [\divxlc]+\b.*){3}|(?:\b(?:[IVXL]+\.|\d\d) [A-Z].*){3}|^(?=.*[A-Z])[^.,;:!?।॥—-]{120,}$|^(?:e-?text prepared|produced by|transcrib|\[?transcriber)/i;

/** The paragraphs of a Gutenberg file, without the library's own words before and after the book. */
export function paragraphsOf(raw: string): string[] {
  const all = raw.replace(/\r/g, "");
  const from = /\*\*\* ?START OF[^\n]*\n/.exec(all);
  const to = /\n\*\*\* ?END OF/.exec(all);
  return all
    .slice(from ? from.index + from[0].length : 0, to?.index)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\[(?:Illustration|Footnote|Sidenote)[^\]]*\]/gi, "").replace(/[_*=]{1,3}(?=\S)|(?<=\S)[_*=]{1,3}/g, "").replace(/\s+/g, " ").trim())
    .filter((p) => p && !CLUTTER.test(p));
}

/** A heading that begins a book: Chapter 1, Part One, I., or the like. */
const FIRST = /^(?:(?:chapter|part|book|letter|stave|canto|story)\s+(?:1|i|one|the first|first)\b|(?:1|i)(?:\.\s|\.?$)|(?:अध्याय|परिच्छेद|भाग|खंड|खण्ड|प्रकरण|অধ্যায়|পরিচ্ছেদ|অধ্যায়|અધ્યાય|પ્રકરણ|અંક|அத்தியாயம்|అధ్యాయం|ಅಧ್ಯಾಯ|അധ്യായം|ਅਧਿਆਇ|ਕਾਂਡ|ଅଧ୍ୟାୟ)\s*[-–:]?\s*1(?!\d)|(?:पहला|पहिला|प्रथम|প্রথম|પહેલું|પ્રથમ|முதல்|ਪਹਿਲਾ)(?=\s|$))/i;
/** Books in Indian languages count their chapters with digits of their own. */
const counted = (heading: string) => heading.replace(/\p{Nd}/gu, (d) => String(digitOf(d)));
/** Every script has its ten digits in a row, from nought to nine. */
function digitOf(d: string): number {
  const at = d.codePointAt(0)!;
  let nought = at;
  while (at - nought < 9 && /\p{Nd}/u.test(String.fromCodePoint(nought - 1))) nought--;
  return at - nought;
}
const FRONT = /^(?:preface|introduction|foreword|contents|dedication|illustrations|list of|note|transcriber|to the)/i;
const isHeading = (p: string) => p.length < 90 && (!/[.!?।,;:—-]["'”’)]*$/.test(p) || /^(?:chapter|part|book|letter|stave|canto)\b/i.test(p) || /^[\divxlc]+\.$/i.test(p));
/** This much must follow a heading, in letters. Less is a line in a list of contents, or a title page. */
const ENOUGH = 700;

/** A place where a book may begin: the first words under a heading, which can be a number and a name on two lines. */
export type Start = { at: number; heading: string[] };
export function startsOf(paragraphs: string[]): Start[] {
  const under = (i: number) => paragraphs.slice(i, i + 8).reduce((n, p) => n + p.length, 0);
  const starts: Start[] = [];
  let heading: string[] = [];
  paragraphs.forEach((p, at) => {
    if (isHeading(p)) return heading.push(p);
    if ((at === 0 || heading.length) && under(at) >= ENOUGH) starts.push({ at, heading: heading.slice(-4) });
    heading = [];
  });
  return starts;
}

/** The start that says so itself: a first chapter, or words with nothing in front of them. */
export const numbered = (starts: Start[]) => starts.find((s) => s.at === 0 || s.heading.some((h) => FIRST.test(counted(h))));
export const unprefaced = (starts: Start[]) => starts.find((s) => !s.heading.some((h) => FRONT.test(h)));

async function gutenberg(id: string): Promise<Text | null> {
  const res = await get(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
  if (!res.ok) return null;
  const raw = (await res.text()).replace(/\r/g, "");
  const head = raw.slice(0, 6000);
  // A few of its books still belong to somebody, who only allowed Project Gutenberg to give them away.
  if (/COPYRIGHTED Project Gutenberg/i.test(head)) return null;
  return enough({ title: field(head, "Title") ?? "", author: field(head, "Author"), paragraphs: paragraphsOf(raw) });
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
/** The paragraphs of a page, without its boxes, notes and page numbers. */
export function plain(html: string): string[] {
  // The notice that a book is free stands at its end, and is longer than many a title page.
  const bare = html
    .split(/<div class="licenseContainer/)[0]
    .replace(/<(style|script|table|sup)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<span[^>]*class="[^"]*(?:pagenum|ws-noexport)[^"]*"[\s\S]*?<\/span>/gi, "");
  return [...bare.matchAll(/<(p|dd|h[2-4])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(([, , inner]) =>
      inner
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&#x([\da-f]+);|&#(\d+);|&(\w+);/gi, (_, hex, dec, name) => (name ? (ENTITIES[name] ?? "") : String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10))))
        .replace(/[\u200b\u2060\ufeff]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((p) => p && !/^\[?\d+\]?$/.test(p));
}

type Parsed = { parse?: { title: string; text: string } };
type Listed = { query?: { search: { title: string }[] } };
/** A book on several pages: this many of them are read, after its title page, its preface and its list of contents. */
const [CHAPTERS, FRONT_PAGE, LISTED] = [4, 5000, 5];
const FOREWORD = /preface|introduction|contents|foreword|निवेदन|भूमिका|प्रस्तावना|अनुक्रम|নিবেদন|ভূমিকা|નિવેદન|પ્રસ્તાવના|અનુક્રમ|அளவீடுகள்|முன்னுரை|పీఠిక|ముందుమాట|ಮುನ್ನುಡಿ|ആമുഖം|ਭੂਮਿਕਾ/i;
/** The chapters that a page leads to, in its own order. */
export const chaptersOn = (html: string, book: string): string[] => [
  ...new Set([...html.matchAll(/href="\/wiki\/([^"#?]+)"/g)].map((m) => decodeURIComponent(m[1]).replace(/_/g, " ")).filter((name) => name.startsWith(`${book}/`) && !FOREWORD.test(name.slice(book.length)))),
];

/** With `whole`, its first chapters are fetched too. Otherwise it is enough that it is there. */
async function wikisource(lang: string, id: string, whole: boolean): Promise<Text | null> {
  const ask = async <T>(q: Record<string, string>) => (await (await get(`https://${lang}.wikisource.org/w/api.php?${new URLSearchParams({ format: "json", formatversion: "2", ...q })}`)).json()) as T;
  const page = async (title: string) => (await ask<Parsed>({ action: "parse", page: title, prop: "text", redirects: "1", disableeditsection: "1" })).parse;
  const read = async (p: Awaited<ReturnType<typeof page>>): Promise<Text | null> => {
    if (!p) return null;
    const book: Text = { title: p.title.split("/").pop()!, paragraphs: plain(p.text) };
    const next = chaptersOn(p.text, p.title);
    const length = book.paragraphs.reduce((n, t) => n + t.length, 0);
    // A page with much to read, and only a way on to the next, is the beginning itself.
    if (!next.length || (length > FRONT_PAGE && next.length < LISTED)) return enough(book);
    if (!whole) return book;
    const paragraphs: string[] = [];
    for (let i = 0; i < Math.min(CHAPTERS, next.length); i++) {
      const chapter = await page(next[i]);
      if (!chapter) continue;
      paragraphs.push(next[i].split("/").pop()!, ...plain(chapter.text));
      // Often a chapter only knows the one before it and the one after it.
      next.push(...chaptersOn(chapter.text, p.title).filter((name) => !next.includes(name)));
    }
    return enough({ ...book, paragraphs });
  };
  const found = await read(await page(id));
  if (found) return found;
  // The librarian was nearly right about its name.
  const { query } = await ask<Listed>({ action: "query", list: "search", srsearch: `intitle:"${id.split("/").pop()}"`, srlimit: "1" });
  return query?.search[0] ? read(await page(query.search[0].title)) : null;
}

/** Takes a book from its shelf, or nothing if it is not there, or not free. */
export const takeDown = (p: Place, whole = true): Promise<Text | null> => (p.from === "gutenberg" ? gutenberg(p.id) : wikisource(p.lang, p.id, whole)).catch(() => null);
