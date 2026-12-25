import { describe, expect, it, vi } from "vitest";
import type { Plan } from "@/lib/anypage";
import { marksOf, ownWords, reduce, START, type Game } from "@/lib/game";
import { allow, MAX_REQUESTS } from "@/lib/limits";
import { dueText, remember, vitality } from "@/lib/review";
import type { Score } from "@/lib/types";
import { TITLES, TOLD } from "@/lib/translations";
import { WORLDS } from "@/lib/worlds";

const { decide, chat, translate } = vi.hoisted(() => ({ decide: vi.fn(), chat: vi.fn(), translate: vi.fn() }));
vi.mock("@/lib/sarvam", () => ({ decide, chat, translate }));
const { buildWorld, partsOf, readCast, readPlan, readWhere, sentences, worldFromPage } = await import("@/lib/anypage");
const { scoreAnswer, scoreRetelling, verdict } = await import("@/lib/recall");

const yes: Score = { known: 0.9, wrong: 0, verdict: "remembered" };
const no: Score = { known: 0.1, wrong: 0, verdict: "missing" };
const bad: Score = { known: 0.1, wrong: 0.95, verdict: "wrong" };
const world = WORLDS[0];
const ids = world.beats.map((b) => b.id);
const scores = (f: (id: string, i: number) => Score) => Object.fromEntries(ids.map((id, i) => [id, f(id, i)]));
const at = (_: "recall", known = ids) => reduce(START, { type: "RECALL", world, known });

describe("scoring", () => {
  it("never calls a contradicted fact remembered", () => {
    expect(verdict(0.99, 0.9)).toBe("wrong");
    expect(verdict(0.3, 0.89)).toBe("remembered");
    expect(verdict(0.29, 0.1)).toBe("missing");
  });
  it("asks about every fact in one call, and once more about a mistake", async () => {
    decide.mockResolvedValueOnce({ a_known: 0.9, a_wrong: 0.1, b_known: 0.1, b_wrong: 0.9 }).mockResolvedValueOnce({ b: 0.7 });
    const r = await scoreRetelling("told", [{ id: "a", text: "A" }, { id: "b", text: "B" }]);
    expect([r.a.verdict, r.b.verdict]).toEqual(["remembered", "wrong"]);
    expect(decide).toHaveBeenCalledTimes(2);
  });
  it("finds no mistake in a part that the telling has not reached", async () => {
    decide.mockResolvedValueOnce({ a_known: 0, a_wrong: 0.95, b_known: 0.9, b_wrong: 0, c_known: 0, c_wrong: 0.95 }).mockResolvedValueOnce({ c: 0 });
    const r = await scoreRetelling("they became friends", ["a", "b", "c"].map((id) => ({ id, text: id })));
    expect([r.a.verdict, r.b.verdict, r.c.verdict]).toEqual(["wrong", "remembered", "missing"]);
  });
  it("judges an answer next to its question", async () => {
    decide.mockResolvedValueOnce({ a_known: 0.9, a_wrong: 0 });
    await scoreAnswer("What did I leave?", "Heart", { id: "a", text: "A" });
    expect(decide).toHaveBeenLastCalledWith({ question: "What did I leave?", answer: "Heart" }, expect.anything());
  });
});

describe("the game", () => {
  it("builds the world passage by passage, then takes it away", () => {
    let g: Game = reduce(START, { type: "OPEN", world });
    expect(g.parts[ids[0]]).toBe("whole");
    expect(g.parts[ids[1]]).toBe("unread");
    for (let i = 1; i < ids.length; i++) g = reduce(g, { type: "NEXT" });
    expect(Object.values(g.parts).every((p) => p === "whole")).toBe(true);
    expect(reduce(g, { type: "NEXT" })).toBe(g);
    g = reduce(reduce(g, { type: "END" }), { type: "FORGET", known: ids });
    expect(g.phase).toBe("forget");
    expect(Object.values(g.parts).every((p) => p === "lost")).toBe(true);
    expect(reduce(g, { type: "GONE" }).phase).toBe("recall");
  });
  it("opens at any chapter, with the picture so far", () => {
    const g = reduce(START, { type: "OPEN", world, from: 2 });
    expect(g.step).toBe(2);
    expect(Object.values(g.parts)).toEqual(["whole", "whole", "whole", "unread", "unread", "unread"]);
  });
  it("asks only about the chapters that were read", () => {
    let g = at("recall", ids.slice(0, 2));
    g = reduce(g, { type: "SCORES", final: true, scores: scores((_, i) => (i === 1 ? bad : i === 4 ? bad : yes)) });
    expect([g.phase, g.asking, g.parts[ids[4]]]).toEqual(["ask", ids[1], "unread"]);
    g = reduce(g, { type: "ANSWER", score: yes });
    expect([g.phase, ownWords(g), marksOf(g)]).toEqual(["alive", 2, ["own", "mended"]]);
  });
  it("restores parts while you are still speaking, but breaks nothing yet", () => {
    const g = reduce(at("recall"), { type: "SCORES", final: false, scores: scores((_, i) => (i === 0 ? yes : bad)) });
    expect(g.phase).toBe("recall");
    expect(g.parts[ids[0]]).toBe("whole");
    expect(g.parts[ids[1]]).toBe("lost");
  });
  it("never takes back a restored part", () => {
    let g = reduce(at("recall"), { type: "SCORES", final: false, scores: scores((_, i) => (i === 0 ? yes : no)) });
    g = reduce(g, { type: "SCORES", final: true, scores: scores(() => no) });
    expect(g.parts[ids[0]]).toBe("whole");
  });
  it("asks about broken parts before missing ones", () => {
    const g = reduce(at("recall"), { type: "SCORES", final: true, scores: scores((_, i) => (i === 3 ? bad : no)) });
    expect(g.phase).toBe("ask");
    expect(g.asking).toBe(ids[3]);
  });
  it("comes alive at once when everything is remembered", () => {
    const g = reduce(at("recall"), { type: "SCORES", final: false, scores: scores(() => yes) });
    expect(g.phase).toBe("alive");
    expect(ownWords(g)).toBe(ids.length);
  });
  it("tells the reader after two misses and does not count it as remembered", () => {
    let g = reduce(at("recall"), { type: "SCORES", final: true, scores: scores((_, i) => (i === 5 ? no : yes)) });
    g = reduce(g, { type: "ANSWER", score: no });
    expect(g.phase).toBe("ask");
    g = reduce(g, { type: "ANSWER", score: bad });
    expect(g.phase).toBe("told");
    g = reduce(g, { type: "CONTINUE" });
    expect(g.phase).toBe("alive");
    expect(ownWords(g)).toBe(ids.length - 1);
  });
  it("moves on after a right answer", () => {
    let g = reduce(at("recall"), { type: "SCORES", final: true, scores: scores((_, i) => (i > 3 ? no : yes)) });
    g = reduce(g, { type: "ANSWER", score: yes });
    expect(g.asking).toBe(ids[5]);
    expect(reduce(g, { type: "ANSWER", score: yes }).phase).toBe("alive");
  });
  it("can simply be listened to, and remembered afterwards", () => {
    let g: Game = reduce(START, { type: "OPEN", world });
    expect(reduce(g, { type: "END" })).toBe(g);
    for (let i = 1; i < ids.length; i++) g = reduce(g, { type: "NEXT" });
    g = reduce(g, { type: "END" });
    expect(g.phase).toBe("heard");
    expect(Object.values(g.parts).every((p) => p === "whole")).toBe(true);
    expect(reduce(g, { type: "FORGET", known: ids }).phase).toBe("forget");
  });
  it("ignores events that arrive late", () => {
    const g = reduce(START, { type: "OPEN", world });
    expect(reduce(g, { type: "SCORES", final: true, scores: {} })).toBe(g);
    expect(reduce(g, { type: "ANSWER", score: yes })).toBe(g);
  });
});

describe("any page", () => {
  it("splits English and Hindi sentences and keeps quotes together", () => {
    expect(sentences("He ran. “Stop!” she said. Then rain.")).toEqual(["He ran.", "“Stop!”", "she said.", "Then rain."]);
    expect(sentences("बंदर पेड़ पर था। मगर नदी में था।")).toHaveLength(2);
  });
  const lines = ["One.", "Two.", "Three.", "Four."];
  const beat = (part: number) => ({ part, fact: "F", question: "Q?" });
  const plan = (beats: Plan["beats"]): Plan => ({ title: "T", mood: "dusk", kind: "story", beats });
  it("divides a page fairly, between sentences, and loses none of it", () => {
    const page = Array.from({ length: 23 }, (_, i) => `Sentence ${i} ${"goes on and on ".repeat((i * 7) % 9)}here.`);
    const parts = partsOf(page);
    expect(parts.join(" ")).toBe(page.join(" "));
    expect(parts.length).toBe(4);
    const lengths = parts.map((p) => p.length);
    expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThan(1.6);
    expect(partsOf(["One.", "Two."])).toEqual(["One.", "Two."]);
  });
  it("uses the reader's own sentences, all of them, once each", () => {
    const w = buildWorld("p", lines, plan([beat(1), beat(3)]), [])!;
    expect(w.beats.map((b) => b.passage)).toEqual(["One. Two.", "Three. Four."]);
    expect(w.madeByAI).toBe(true);
  });
  it("survives a careless plan", () => {
    const w = buildWorld("p", lines, plan([beat(4), beat(2), beat(99)]), readCast("2 | Two | 🐂 | - | -\n4 | Four | → | - | -\n4 | Four | 🇮🇳 | - | -\n4 | Four | 🤲 | - | -\n4 | Four | 🚽 | - | -\n4 | Four | 🗑️ | - | -\n4 | Four | 🗾 | - | -\n4 | Four | 🦲 | - | -"))!;
    expect(w.beats.map((b) => b.passage)).toEqual(["One. Two. Three.", "Four."]);
    expect(w.beats.map((b) => b.emoji)).toEqual([["🐂"], ["📖"]]);
  });
  it("refuses a page with only one thing to remember", () => {
    expect(buildWorld("p", lines, plan([beat(4)]), [])).toBeNull();
  });
  it("reads the writer's lines even when the columns wander", () => {
    const p = readPlan("TITLE: **The Old City**\nMOOD: Desert\nKIND: science\n\n1 | copied sentence | A city stood here | What stood here?\n3 | It had wells | What did it have? | 💧\nnonsense\n5 | only a fact");
    expect(p).toMatchObject({ mood: "desert", kind: "science" });
    expect(p.title).toContain("The Old City");
    expect(p.beats).toEqual([
      { part: 1, fact: "A city stood here", question: "What stood here?" },
      { part: 3, fact: "It had wells", question: "What did it have?" },
    ]);
    expect(readPlan("")).toMatchObject({ mood: "night", beats: [] });
  });
  it("learns from the director which word brings somebody in, and what they do", () => {
    const cast = readCast("1 | wolf | 🐺 | leapt | jump\n1 | forest | 🌲 | - | -\n1 | wolf | 🐺 | vanished | vanish (slowly)\n2 | moon | 🌕 | danced | waltz\n2 | arrow | → | flew | fly\n2 | frost | 🥶 | bit | fight\nHere you are");
    expect(cast).toEqual([
      { part: 1, sign: "🐺", word: "wolf", deeds: [{ at: "leapt", does: "jump" }, { at: "vanished", does: "vanish" }] },
      { part: 1, sign: "🌲", word: "forest" },
      { part: 2, sign: "🌕", word: "moon" },
    ]);
  });
  it("brings in only what the page really says, in the order of its words", () => {
    const cast = readCast("1 | wolf | 🐺 | leapt | jump\n1 | wolf | 🐺 | flew | fly\n1 | forest | 🌲 | - | -\n1 | witch | 🧙 | laughed | tremble\n2 | owl | 🦉 | - | -");
    const w = buildWorld("p", ["Out of the forest a grey wolf leapt.", "Then the round moon rose."], plan([beat(1), beat(2)]), cast)!;
    expect(w.beats.map((b) => b.emoji)).toEqual([["🌲", "🐺"], ["🦉"]]);
    expect(w.beats[0].cues).toEqual([{ word: "forest" }, { word: "wolf", deeds: [{ at: "leapt", does: "jump" }] }]);
    expect(w.beats[1].cues).toBeUndefined();
  });
  it("knows where each part takes place, and when it moves to another", () => {
    const where = readWhere("1 | PLACE | forest (among many trees) | -\n1 | PLACE | cave | crept\n1 | wolf | 🐺 | leapt | jump\n2 | PLACE | cave | -\n2 | PLACE | palace | danced\n3 | PLACE | open | -\n3 | PLACE | moonbase | -");
    expect(where).toEqual([{ part: 1, place: "forest" }, { part: 1, place: "cave", at: "crept" }, { part: 2, place: "cave" }, { part: 2, place: "palace", at: "danced" }, { part: 3, place: "open" }]);
    const w = buildWorld("p", ["Out of the forest a wolf crept into its den.", "It slept.", "Morning came."], plan([beat(1), beat(2), beat(3)]), [], where)!;
    // Nobody danced there, so nobody goes to the palace. The open air needs no walls.
    expect(w.beats.map((b) => b.places)).toEqual([[{ place: "forest" }, { place: "cave", at: "crept" }], [{ place: "cave" }], undefined]);
  });
  it("untangles facts and questions written in the wrong language", async () => {
    chat.mockResolvedValueOnce("TITLE: T\nMOOD: leaf\nKIND: story\n1 | बंदर पेड़ पर था | कौन था?\n2 | It rained | What happened?").mockResolvedValueOnce("1 | बंदर | 🐒 | - | -\n2 | बारिश | 🌧️ | हुई | fall");
    decide.mockResolvedValueOnce({ sense: 0.9, harm: 0 });
    translate.mockImplementation(async (_, to) => (to === "en-IN" ? "The monkey was in the tree" : "क्या हुआ?"));
    const w = await worldFromPage("p", "बंदर पेड़ पर था। बारिश हुई।");
    expect(w?.beats.map((b) => b.fact)).toEqual(["The monkey was in the tree", "It rained"]);
    expect(w?.beats.map((b) => b.question)).toEqual(["कौन था?", "क्या हुआ?"]);
  });
  it("lets Prism, not the writer, turn a page away", async () => {
    chat.mockImplementation(async (system) => (system.includes("You direct") ? "1 | One | 🌳 | - | -\n4 | Four | 🐒 | - | -" : "TITLE: T\nMOOD: leaf\nKIND: story\n1 | Fact one | Question one?\n4 | Fact two | Question two?"));
    decide.mockResolvedValueOnce({ sense: 0.9, harm: 0.02 });
    expect((await worldFromPage("p", lines.join(" ")))?.beats).toHaveLength(2);
    decide.mockResolvedValueOnce({ sense: 0.1, harm: 0.02 });
    expect(await worldFromPage("p", lines.join(" "))).toBeNull();
    decide.mockResolvedValueOnce({ sense: 0.9, harm: 0.8 });
    expect(await worldFromPage("p", lines.join(" "))).toBeNull();
  });
});

describe("review", () => {
  const DAY = 86_400_000;
  it("widens the gap only when a review was due", () => {
    const a = remember(undefined, 0);
    expect(a.due).toBe(DAY);
    expect(remember(a, DAY / 2).due).toBe(DAY);
    expect(remember(a, DAY).due).toBe(DAY + 3 * DAY);
  });
  it("fades from one to nothing", () => {
    const a = remember(undefined, 0);
    expect([vitality(a, 0), vitality(a, DAY / 2), vitality(a, 9 * DAY)]).toEqual([1, 0.5, 0]);
    expect(dueText(a, 2 * DAY)).toMatch(/Fading/);
  });
});

describe("limits", () => {
  it("refuses a flood and recovers after the window", () => {
    for (let i = 0; i < MAX_REQUESTS; i++) expect(allow("a", 1000)).toBe(true);
    expect(allow("a", 1000)).toBe(false);
    expect(allow("b", 1000)).toBe(true);
    expect(allow("a", 1000 + 10 * 60_000)).toBe(true);
  });
});

describe("content", () => {
  it("tells every built-in world in full, in Hindi, Punjabi, Gujarati and Tamil", async () => {
    const script: Record<string, RegExp> = { "hi-IN": /[\u0900-\u097f]/, "pa-IN": /[\u0a00-\u0a7f]/, "gu-IN": /[\u0a80-\u0aff]/, "ta-IN": /[\u0b80-\u0bff]/ };
    expect(Object.keys(TOLD).sort()).toEqual(Object.keys(script).sort());
    expect(Object.keys(TITLES).sort()).toEqual(Object.keys(script).sort());
    for (const lang of ["hi-IN", "pa-IN", "gu-IN", "ta-IN"] as const) {
      const { told } = await TOLD[lang]!();
      for (const w of WORLDS) {
        expect(Object.keys(told[w.id])).toEqual(w.beats.map((b) => b.id));
        for (const line of [TITLES[lang]![w.id], ...Object.values(told[w.id]).flat()]) {
          expect(line).toMatch(script[lang]);
          // One script throughout: a stray letter from another is a typing slip.
          for (const [other, letters] of Object.entries(script)) if (other !== lang) expect(line.replace(/[\u0964\u0965]/g, "")).not.toMatch(letters);
          expect(line.length).toBeLessThanOrEqual(700);
        }
      }
    }
  });
  it("every world has unique, route-safe beat ids", () => {
    for (const w of WORLDS) {
      expect(new Set(w.beats.map((b) => b.id)).size).toBe(w.beats.length);
      for (const b of w.beats) expect(b.id).toMatch(/^[a-z0-9]{1,20}$/);
    }
  });
});
