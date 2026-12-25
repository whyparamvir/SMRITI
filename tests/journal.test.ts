import { describe, expect, it } from "vitest";
import { breaths, RATE } from "@/engine/wav";
import { marksOf, reduce, START } from "@/lib/game";
import { fromFile, fromLink, toFile, toLink, type Gift } from "@/lib/gift";
import { forgetReader, groupsOf, loadJournal, memoriesOf, newJournal, newReader, record, streak, wordsUsed, type Telling } from "@/lib/journal";
import type { World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";

const DAY = 86_400_000;
const asha = { id: "asha-1", name: "Asha", group: "Class 4B" };
const telling = (over: Partial<Telling> = {}): Telling => ({ id: "t1", reader: asha.id, world: "monkey", title: "The Monkey and the Crocodile", at: 1000, lang: "hi-IN", marks: ["own", "own", "own", "mended", "told", "own"], words: "बंदर पेड़ पर रहता था।", used: ["बंदर"], ...over });
const lamp: World = {
  id: "page-ab12cd34", title: "नानी का दीया", subtitle: "Told by you", scene: "page", mood: "night", kind: "story", madeByAI: true,
  beats: [0, 1].map((i) => ({ id: `b${i}`, passage: `नानी ने दीया जलाया ${i}।`, fact: "She lit a lamp.", question: "क्या जलाया?", asker: "narrator" as const, emoji: ["🪔"] })),
  picture: "data:image/jpeg;base64,/9j/4AAQ", clips: { b0: [{ piece: 0, from: 0.5, to: 2.5 }] },
};

describe("the memory book", () => {
  it("works out when each world is due from the tellings alone", () => {
    let j = record(newJournal(), asha, [telling()]);
    expect(memoriesOf(j, asha.id).monkey).toEqual({ step: 0, last: 1000, due: 1000 + DAY });
    j = record(j, asha, [telling({ id: "t2", at: 1000 + DAY })]);
    expect(memoriesOf(j, asha.id).monkey.due).toBe(1000 + 4 * DAY);
    j = record(j, asha, [telling({ id: "t3", at: 1000 + 5 * DAY, marks: ["told", "told", "told", "told", "own", "own"] })]);
    expect(memoriesOf(j, asha.id).monkey).toMatchObject({ step: 0, due: 1000 + 6 * DAY });
    expect(memoriesOf(j, "somebody")).toEqual({});
  });
  it("adds a telling once, however often its link is opened", () => {
    const once = record(newJournal(), asha, [telling()]);
    const twice = record(once, { ...asha, name: "Asha K" }, [telling()]);
    expect(twice.tellings).toHaveLength(1);
    expect(twice.readers.map((r) => r.name)).toEqual(["", "Asha K"]);
    expect(groupsOf(twice)).toEqual(["Class 4B"]);
  });
  it("refuses a telling that claims to be someone else's", () => {
    expect(record(newJournal(), asha, [telling({ reader: "ravi" })]).tellings).toEqual([]);
  });
  it("forgets a reader completely, and is never left without one", () => {
    const j = newJournal();
    const both = record({ ...j, reader: asha.id }, asha, [telling()]);
    expect(forgetReader(both, asha.id)).toEqual(j);
    expect(forgetReader(j, j.reader).readers).toHaveLength(1);
  });
  it("counts days in a row, and is patient until today is over", () => {
    const noon = new Date(2026, 11, 24, 12).getTime();
    const on = (...ago: number[]) => ago.map((d) => telling({ id: `d${d}`, at: noon - d * DAY }));
    expect(streak(on(0, 1, 2, 4), noon)).toBe(3);
    expect(streak(on(1, 2), noon)).toBe(2);
    expect(streak(on(2, 3), noon)).toBe(0);
  });
  it("finds the story's words in the reader's own telling", () => {
    expect(wordsUsed("The Crocodile carried him over the river, and he laughed", ["A crocodile swam in the river there.", "He carried the monkey."])).toEqual(["crocodile", "river", "carried"]);
    expect(wordsUsed("मगरमच्छ नदी में था", ["नदी में एक मगरमच्छ रहता था।"])).toEqual(["मगरमच्छ"]);
  });
  it("reads damaged storage as an empty book", () => {
    for (const raw of [null, "", "{", "[]", "3", '{"readers":[],"tellings":[]}', '{"readers":[null],"tellings":1}']) expect(loadJournal(raw)).toMatchObject({ readers: [{ name: "" }], tellings: [] });
    const j = loadJournal(JSON.stringify({ readers: [asha], reader: "gone", tellings: [telling(), { id: 3 }] }));
    expect([j.reader, j.tellings.length]).toEqual([asha.id, 1]);
  });
  it("notes how each part came back", () => {
    const world = WORLDS[0];
    const [a, b, c] = world.beats.map((x) => x.id);
    let g = reduce(START, { type: "RECALL", world, known: world.beats.map((x) => x.id) });
    const score = (verdict: "remembered" | "wrong" | "missing") => ({ known: 0, wrong: 0, verdict });
    g = reduce(g, { type: "SCORES", final: true, scores: { ...Object.fromEntries(world.beats.map((x) => [x.id, score("remembered")])), [b]: score("wrong"), [c]: score("missing") } });
    g = reduce(g, { type: "ANSWER", score: score("remembered") });
    g = reduce(g, { type: "SHOW" });
    expect(marksOf(g).slice(0, 3)).toEqual(["own", "mended", "told"]);
    expect(a).toBe(world.beats[0].id);
  });
});

describe("sending", () => {
  const hash = async (g: Gift) => new URL(await toLink(g, "https://smriti.example")).hash;
  it("carries a story in a link, without its picture or voice", async () => {
    const link = await hash({ kind: "story", from: "Nani", world: lamp });
    expect(link.length).toBeLessThan(900);
    const got = await fromLink(link);
    expect(got).toMatchObject({ kind: "story", from: "Nani", world: { id: lamp.id, title: lamp.title, madeByAI: true } });
    expect(got?.kind === "story" && (got.world.picture ?? got.world.clips)).toBeUndefined();
  });
  it("names a built-in story instead of copying it, and refuses an unknown one", async () => {
    const link = await hash({ kind: "story", from: "", group: "Class 4B", world: WORLDS[1] });
    expect(link.length).toBeLessThan(160);
    expect(await fromLink(link)).toMatchObject({ group: "Class 4B", world: WORLDS[1] });
    expect(await fromLink(await hash({ kind: "story", from: "", world: { ...WORLDS[1], id: "nowhere" } }))).toBeNull();
  });
  it("carries a telling back", async () => {
    const g: Gift = { kind: "telling", reader: asha, telling: telling() };
    expect(await fromLink(await hash(g))).toEqual(g);
  });
  it("opens nothing that was tampered with", async () => {
    const bad = { ...lamp, picture: "https://evil.example/x.png" };
    expect(await fromFile(toFile(new Blob(["sound"]), { kind: "story", from: "", world: bad }))).toBeNull();
    expect(await fromFile(toFile(new Blob(["sound"]), { kind: "story", from: "", world: { ...lamp, id: "monkey" } }))).toBeNull();
    expect(await fromLink(await hash({ kind: "telling", reader: asha, telling: telling({ reader: "ravi" }) }))).toBeNull();
    for (const h of ["", "#gift=", "#gift=%%%", "#gift=AAAA", "#other"]) expect(await fromLink(h)).toBeNull();
  });
  it("refuses a small link that unfolds into a huge story", async () => {
    const huge = { ...lamp, beats: lamp.beats.map((b) => ({ ...b, passage: "a".repeat(200_000) })) };
    expect(await fromLink(await hash({ kind: "story", from: "", world: huge }))).toBeNull();
  });
  it("travels behind the last byte of a recording, which stays as it was", async () => {
    const media = new Blob([new Uint8Array([82, 73, 70, 70, 0, 255])], { type: "audio/wav" });
    const got = await fromFile(toFile(media, { kind: "story", from: "Nani", world: lamp }));
    expect(got?.gift).toMatchObject({ from: "Nani", world: { picture: lamp.picture, clips: lamp.clips } });
    expect(new Uint8Array(await got!.media.arrayBuffer())).toEqual(new Uint8Array(await media.arrayBuffer()));
    expect(await fromFile(media)).toBeNull();
  });
  it("cuts a long recording at a breath and loses nothing", () => {
    const mono = new Float32Array(RATE * 60).fill(0.5).fill(0, RATE * 22, RATE * 22.5);
    const pieces = breaths(mono);
    expect(pieces[0].length / RATE).toBeCloseTo(22.25, 0);
    expect(pieces.every((p) => p.length <= RATE * 27)).toBe(true);
    expect(pieces.reduce((n, p) => n + p.length, 0)).toBe(mono.length);
  });
  it("keeps every new reader apart", () => expect(newReader("Asha").id).not.toBe(newReader("Asha").id));
});
