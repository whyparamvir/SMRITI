import type { Clip } from "./clips";

export const LANGS = [
  { code: "en-IN", name: "English", own: "English" },
  { code: "hi-IN", name: "Hindi", own: "हिन्दी" },
  { code: "ta-IN", name: "Tamil", own: "தமிழ்" },
  { code: "bn-IN", name: "Bengali", own: "বাংলা" },
  { code: "te-IN", name: "Telugu", own: "తెలుగు" },
  { code: "mr-IN", name: "Marathi", own: "मराठी" },
  { code: "gu-IN", name: "Gujarati", own: "ગુજરાતી" },
  { code: "kn-IN", name: "Kannada", own: "ಕನ್ನಡ" },
  { code: "ml-IN", name: "Malayalam", own: "മലയാളം" },
  { code: "pa-IN", name: "Punjabi", own: "ਪੰਜਾਬੀ" },
  { code: "od-IN", name: "Odia", own: "ଓଡ଼ିଆ" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];
export const LANG_CODES = LANGS.map((l) => l.code) as [Lang, ...Lang[]];
export const toLang = (code: string | null | undefined): Lang =>
  LANG_CODES.find((c) => c === code) ?? "en-IN";

/** Who is speaking. The narrator reads; the others ask about what you forgot. */
export const VOICES = ["narrator", "monkey", "crocodile", "leaf", "drop", "rahmat", "dorothy", "cat", "peter", "mowgli", "jonathan"] as const;
export type Voice = (typeof VOICES)[number];

export type Verdict = "remembered" | "missing" | "wrong";
export type Score = { known: number; wrong: number; verdict: Verdict };

export const DOES = ["jump", "run", "leave", "fly", "fall", "fight", "tremble", "grow", "shrink", "spin", "vanish"] as const;
/** The word of a passage that brings something into the picture, and those that make it act. All are written as they stand there. */
export type Cue = { word?: string; deeds?: { at: string; does: (typeof DOES)[number] }[] };

export type Beat = {
  id: string;
  /** What the reader reads. */
  passage: string;
  /** What Prism checks the retelling against. In English, where Prism is surest. */
  fact: string;
  /** The same fact shaped as the answer to `question`, where a one-word reply would not match it. */
  reply?: string;
  /** What a character asks when this part is missed. */
  question: string;
  asker: Voice;
  /** Silhouettes to paint, for worlds made from a pasted page. */
  emoji?: string[];
  /** For each of them, the word that names it, and what it does at which words. */
  cues?: Cue[];
  /** Where the passage takes place, and the word at which it gets there. */
  places?: { place: Place; at?: string }[];
  /** Where this thing is in the reader's drawing: left, top, right, bottom, from 0 to 1. */
  box?: [number, number, number, number];
};

type SceneId = "river" | "leaf" | "rain" | "kabuli" | "oz" | "alice" | "pan" | "jungle" | "dracula" | "page";
/** Where a passage of any page can take place. In the open, it is in the landscape that belongs to its page. */
export const PLACES = ["open", "home", "palace", "school", "study", "temple", "prison", "cave", "forest", "street", "shore", "ship", "underwater", "snow", "space"] as const;
export type Place = (typeof PLACES)[number];
/** The colours a world can have. */
export const MOODS = ["dusk", "leaf", "monsoon", "desert", "night", "emerald", "wonder", "starlit", "jungle", "crimson"] as const;
export type Mood = (typeof MOODS)[number];

export type World = {
  id: string;
  title: string;
  subtitle: string;
  scene: SceneId;
  mood: Mood;
  kind: "story" | "science";
  beats: Beat[];
  /** Shown when the world is complete. */
  note?: string;
  madeByAI?: boolean;
  /** It came from a library, so it stands with the classics. */
  classic?: boolean;
  /** The book it came from goes on after this. */
  more?: boolean;
  /** The reader's own drawing, as a small data URL. It is painted in letters and never leaves this browser again. */
  picture?: string;
  /** Where the sheet of paper lies in that picture, from 0 to 1. */
  paper?: [number, number, number, number];
  /** Where each part can be heard in the teller's own recording, kept in this browser. */
  clips?: Record<string, Clip[]>;
};
