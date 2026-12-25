import { describe, expect, it } from "vitest";
import { fromFile, fromLink, toFile, toLink, type Gift } from "@/lib/gift";
import { beside, NOTES_MAX, withNotes, withoutNote, type Note } from "@/lib/notes";
import { WORLDS } from "@/lib/worlds";

const note = (id: string, over: Partial<Note> = {}): Note => ({ id, beat: "grin", by: "", text: "મારા ગામમાં પણ એક આવો જ આંબો હતો.", ...over });
const alice = WORLDS.find((w) => w.id === "alice")!;
const link = async (g: Gift) => new URL(await toLink(g, "https://x.test")).hash;

describe("notes in the margin", () => {
  it("stand beside their own passage", () => {
    const notes = withNotes({}, "alice", [note("a"), note("b", { beat: "cards" })]);
    expect(beside(notes, "alice", "grin").map((n) => n.id)).toEqual(["a"]);
    expect(beside(notes, "oz", "grin")).toEqual([]);
  });

  it("are not written twice when a book comes back, and the newest stay", () => {
    let notes = withNotes({}, "alice", [note("a")]);
    notes = withNotes(notes, "alice", [note("a", { by: "Nani" }), note("b")]);
    expect(notes.alice.map((n) => [n.id, n.by])).toEqual([["a", "Nani"], ["b", ""]]);
    for (let i = 0; i < NOTES_MAX; i++) notes = withNotes(notes, "alice", [note(`n${i}`)]);
    expect(notes.alice).toHaveLength(NOTES_MAX);
    expect(notes.alice.at(-1)!.id).toBe(`n${NOTES_MAX - 1}`);
    expect(withoutNote(notes, "alice", "n3").alice).toHaveLength(NOTES_MAX - 1);
  });

  it("travel with a book, signed by whoever hands it on", async () => {
    const gift: Gift = { kind: "story", from: "Nani", world: alice, notes: [note("a"), note("b", { by: "Nana" })] };
    const there = await fromLink(await link(gift));
    expect(there).toMatchObject({ kind: "story", world: { id: "alice" }, notes: [{ by: "Nani", text: note("a").text }, { by: "Nana" }] });
    const file = await fromFile(toFile(new Blob(["sound"], { type: "audio/wav" }), gift));
    expect(file?.gift).toMatchObject({ notes: [{ id: "a" }, { id: "b" }] });
  });

  it("are left out when there are none, and refused when they are not notes", async () => {
    expect(await fromLink(await link({ kind: "story", from: "", world: alice, notes: [] }))).not.toHaveProperty("notes.0");
    expect(await fromLink(await link({ kind: "story", from: "", world: alice, notes: [note("a", { text: "x".repeat(9000) })] }))).toBeNull();
  });
});
