import { deflateRawSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onePage, sentences, unzip, wordText } from "@/lib/page-text";
import { PAGE_MAX } from "@/lib/page-limits";
import { readPages, see } from "@/lib/sarvam";

const { readDrawing } = await import("@/lib/drawing");

describe("one page of text", () => {
  it("joins lines the page broke, and a word cut by a hyphen", () => {
    expect(onePage("The wind blew the\nlan-\ntern out. It was dark.").text).toBe("The wind blew the lantern out. It was dark.");
  });
  it("makes a heading its own sentence, with the mark of its script", () => {
    expect(onePage("THE LITTLE LAMP\nLong ago, a lamp stood here.").text).toBe("THE LITTLE LAMP.\nLong ago, a lamp stood here.");
    expect(onePage("ਮੋਤੀ\n\nਇੱਕ ਪਿੰਡ ਸੀ।").text).toBe("ਮੋਤੀ।\nਇੱਕ ਪਿੰਡ ਸੀ।");
    expect(sentences(onePage("मोती\nएक गाँव था।").text)).toEqual(["मोती।", "एक गाँव था।"]);
  });
  it("cuts a long chapter at the end of a sentence, and hands back the rest", () => {
    const chapter = "The river rose again that night. ".repeat(200).trim();
    const { text, rest } = onePage(chapter);
    expect(`${text} ${rest}`).toBe(chapter);
    expect(text.length).toBeLessThanOrEqual(PAGE_MAX);
    expect(text.endsWith("night.")).toBe(true);
  });
  it("copes with nothing", () => expect(onePage(" \n \n")).toEqual({ text: "", rest: "" }));
});

describe("a Word file", () => {
  /** The smallest archive a reader could bring. */
  const zip = (name: string, text: string, packed: boolean) => {
    const file = Buffer.from(name);
    const plain = Buffer.from(text);
    const body = packed ? deflateRawSync(plain) : plain;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(file.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(packed ? 8 : 0, 10);
    entry.writeUInt32LE(body.length, 20);
    entry.writeUInt16LE(file.length, 28);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(1, 10);
    end.writeUInt32LE(30 + file.length + body.length, 16);
    const all = Buffer.concat([local, file, body, entry, file, end]);
    return all.buffer.slice(all.byteOffset, all.byteOffset + all.length) as ArrayBuffer;
  };
  it("is opened without help, packed or not", async () => {
    expect(await unzip(zip("word/document.xml", "<w:p/>नमस्ते", true), "word/document.xml")).toBe("<w:p/>नमस्ते");
    expect(await unzip(zip("word/document.xml", "plain", false), "word/document.xml")).toBe("plain");
    expect(await unzip(zip("other.xml", "x", true), "word/document.xml")).toBeNull();
    expect(await unzip(new ArrayBuffer(8), "word/document.xml")).toBeNull();
  });
  it("gives its words, paragraph by paragraph", () => {
    expect(wordText('<w:p><w:r><w:t xml:space="preserve">Salt &amp; </w:t></w:r><w:r><w:t>rice</w:t><w:br/><w:t>&#2309;</w:t></w:r></w:p><w:p/><w:p><w:t>End.</w:t></w:p>')).toBe("Salt & rice अ\n\nEnd.");
  });
});

describe("a drawing", () => {
  it("becomes a world with a place in the picture for every memory", () => {
    const w = readDrawing("page-1", "TITLE | A Sunny Day\n\n425,636,524,881 | a girl | A girl runs with a string. | What does the girl hold?\n665,161,771,484 | a kite | A kite dances up high. What is dancing up high?");
    expect(w).toMatchObject({ title: "A Sunny Day", madeByAI: true, scene: "page" });
    expect(w!.beats).toHaveLength(2);
    expect(w!.beats[0]).toMatchObject({ passage: "A girl runs with a string.", question: "What does the girl hold?", box: [0.425, 0.636, 0.524, 0.881] });
    expect(w!.beats[1]).toMatchObject({ passage: "A kite dances up high.", question: "What is dancing up high?" });
  });
  it("knows where the sheet of paper lies, if it does not fill the picture", () => {
    const things = "\n400,600,500,800 | a girl | A girl runs. | Who runs?\n600,100,700,400 | a kite | A kite flies. | What flies?";
    expect(readDrawing("p", `TITLE | A Kite | 100,50,900,950${things}`)).toMatchObject({ title: "A Kite", paper: [0.1, 0.05, 0.9, 0.95] });
    expect(readDrawing("p", `TITLE | A Kite | 10,10,90,90${things}`)!.paper).toEqual([0, 0, 1, 1]);
  });
  it("is no world when there is nothing to tell, or only one thing", () => {
    expect(readDrawing("page-1", "NONE")).toBeNull();
    expect(readDrawing("page-1", "A Dot\n1,1,90,90 | a dot | A dot sits still. | What sits still?")).toBeNull();
  });
  it("skips boxes with no size and stops at six things", () => {
    const line = (i: number) => `${i},10,${i + 100},200 | a tree | A tree number ${i} grows. | What grows?`;
    expect(readDrawing("p", ["T", "5,5,5,5 | x | A thing is flat. | What?", ...Array.from({ length: 9 }, (_, i) => line(i))].join("\n"))!.beats).toHaveLength(6);
  });
});

describe("Sarvam looks", () => {
  const fetcher = vi.fn();
  const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
  beforeEach(() => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubGlobal("fetch", fetcher);
    fetcher.mockReset();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("waits for the page, then keeps its words in order and leaves out page furniture", async () => {
    const block = (reading_order: number, text: string, layout_tag = "paragraph") => ({ reading_order, text, layout_tag });
    fetcher
      .mockResolvedValueOnce(reply({ job_id: "j1", status: "pending" }))
      .mockResolvedValueOnce(reply({ status: "processing" }))
      .mockResolvedValueOnce(reply({ status: "completed" }))
      .mockResolvedValueOnce(reply({ documents: [{ pages: [{ blocks: [block(3, "Second."), block(1, "BOOK", "header"), block(2, "First."), block(4, "12", "page-number")] }] }] }));
    expect(await readPages(new Blob(["%PDF-"], { type: "application/pdf" }))).toBe("First.\n\nSecond.");
    expect(fetcher.mock.calls[0][1].body.get("digital_text")).toBe("true");
    expect(fetcher.mock.calls[1][1].method).toBe("GET");
  });
  it("says so when a file cannot be read", async () => {
    fetcher.mockResolvedValueOnce(reply({ job_id: "j1" })).mockResolvedValueOnce(reply({ status: "failed" }));
    await expect(readPages(new Blob(["x"], { type: "image/jpeg" }))).rejects.toMatchObject({ status: 400 });
  });
  it("sends a drawing inside the request", async () => {
    fetcher.mockResolvedValueOnce(reply({ choices: [{ message: { content: "NONE" } }] }));
    expect(await see(new Blob(["abc"], { type: "image/png" }), "look")).toBe("NONE");
    expect(JSON.parse(fetcher.mock.calls[0][1].body).messages[0].content[0].image_url.url).toBe("data:image/png;base64,YWJj");
  });
});
