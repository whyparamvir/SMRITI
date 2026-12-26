import { ApiFailure } from "@/lib/client";
import { START, type Game } from "@/lib/game";
import type { Gift } from "@/lib/gift";
import { newJournal, type Journal } from "@/lib/journal";
import type { Cover } from "@/lib/covers";
import type { Notes } from "@/lib/notes";
import type { Progress } from "@/lib/progress";
import type { Resolution } from "@/lib/resolution";
import type { Memories } from "@/lib/review";
import type { Found } from "@/lib/librarian";
import type { Lang, World } from "@/lib/types";
import { WORLDS } from "@/lib/worlds";

/** A passage, its question, and, in a translation, at which word each cue of the picture comes. */
export type Lines = Record<string, { passage: string; question: string; places?: Record<string, number> }>;
export const SHELVES = ["All", "Classics", "For school", "Yours"] as const;
export type Shelf = (typeof SHELVES)[number];
export type View = {
  ready: boolean;
  /** The sheet of the open book is there. Until then the ground is dark, and the words are light. */
  paper: boolean;
  screen: "title" | "home" | "cover" | "make" | "library" | "lend" | "send" | "gift" | "book" | "world";
  game: Game;
  worlds: World[];
  /** The book that was taken off its shelf last. */
  focus: number;
  /** Which books are standing on the start page. */
  shelf: Shelf;
  journal: Journal;
  /** What the current reader remembers, taken from the journal. */
  memories: Memories;
  /** Chapters that the current reader has finished. */
  progress: Progress;
  /** What they have promised themselves to read, and how much they did. */
  resolution: Resolution;
  /** What was said beside the passages of each book. */
  notes: Notes;
  noting: "no" | "hearing" | "writing";
  /** Somebody in the book is talking with the reader. `said` is what they said last. */
  talk: { name: string; said: string; there: boolean } | null;
  /** The voice agents are set up, so somebody can. */
  canTalk: boolean;
  /** The painted covers of the reader's own worlds. */
  covers: Record<string, Cover>;
  now: number;
  /** Days ahead of today that the shelves are showing. */
  ahead: number;
  /** What is about to be sent, or has just arrived. */
  gift: Gift | null;
  lang: Lang;
  /** Passages and questions in the chosen language. */
  lines: Lines;
  /** What the reader has said, as it is understood. */
  heard: string;
  listening: boolean;
  thinking: boolean;
  /** What is being done while a world is being made. */
  doing: string;
  /** The world is being left, and night is falling. */
  leaving: boolean;
  /** Parts are still finding their place, so the last words wait. */
  landing: boolean;
  /** True while the world is moving and input should wait. */
  moving: boolean;
  notice: string;
  muted: boolean;
  /** Nothing crosses the screen, for someone whose computer asks for less motion. */
  calm: boolean;
  /** The computer does ask for that, so there is a switch. */
  asksCalm: boolean;
  demo: boolean;
  failed: boolean;
  /** There is no graphics card, so finished pictures stand where the painting would move. */
  still: boolean;
  /** The page is open, to write on or to be told a story. */
  writing: boolean;
  /** The story being made: told aloud, typed, or both. */
  draft: string;
  telling: boolean;
  /** The draft has a recording behind it. */
  told: boolean;
  /** Pages in the book just opened, while the reader says where to start. */
  book: number;
  /** What the reader feels like reading, and the books that suit. */
  wish: string;
  found: Found[];
  /** Who reads: Bulbul, or the voice lent in this browser. */
  teller: "bulbul" | "mine";
  lent: boolean;
  lending: "no" | "recording" | "checking";
  /** Words of the current passage that have been read aloud. */
  at: number;
  /** The reader is reading aloud, and is being followed. */
  reading: boolean;
  /** This story was read by the reader, and can be heard in that voice. */
  readByYou: boolean;
  /** The pages turn by themselves. */
  auto: boolean;
  held: boolean;
  skipped: boolean;
};

/** Before anything has happened. */
export const FIRST: View = {
  ready: false,
  paper: false,
  screen: "title",
  game: START,
  worlds: WORLDS,
  focus: 0,
  shelf: "All",
  journal: newJournal(),
  memories: {},
  progress: {},
  resolution: { minutes: 5, days: {} },
  notes: {},
  noting: "no",
  talk: null,
  canTalk: false,
  covers: {},
  now: 0,
  ahead: 0,
  gift: null,
  lang: "en-IN",
  lines: {},
  heard: "",
  listening: false,
  thinking: false,
  doing: "",
  leaving: false,
  landing: false,
  moving: true,
  notice: "",
  muted: false,
  calm: false,
  asksCalm: false,
  demo: false,
  failed: false,
  still: false,
  writing: false,
  draft: "",
  telling: false,
  told: false,
  book: 0,
  wish: "",
  found: [],
  teller: "bulbul",
  lent: false,
  lending: "no",
  at: 0,
  reading: false,
  readByYou: false,
  auto: false,
  held: false,
  skipped: false,
};

/** What went wrong, in words a reader can use. */
export const SAY: Record<string, string> = {
  offline: "The connection dropped. Check it, then try again.",
  busy: "Many readers are here at once. Wait a minute, then try again.",
  full: "Your shelf is full. Let one of your own books go first, then try again.",
  resting: "The listeners are resting. You can still read, and hear “Watch it happen”.",
  deaf: "I can’t hear you right now. Press the words as you read them, and they are painted too.",
  bad_input: "That didn’t come through. Try once more.",
  talked_out: "Everybody in the books has talked enough for today. Come back tomorrow, or read on.",
  try_again: "Something slipped. Please try again.",
  nothing_seen: "I could not see a page or a drawing there. Hold it flat, in good light, and fill the picture with it.",
  no_consent: "I need to hear you say that this is your own voice, and that you lend it. Please read the whole line aloud.",
};
export const explain = (e: unknown) => SAY[e instanceof ApiFailure ? e.code : "try_again"] ?? SAY.try_again;
export const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
