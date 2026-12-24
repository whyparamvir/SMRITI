import type { Lang, Score } from "./types";

export type DemoLine = {
  text: string;
  lang: Lang;
  speaker: string;
  file: string;
  /** More is still to be told, so nothing is asked yet. */
  partial?: boolean;
  /** Prism's real scores for this line, recorded once, used only if Sarvam cannot be reached. */
  saved: Record<string, Score>;
};

/** One story, remembered in three languages. */
export const DEMO: DemoLine[] = [
  {
    text: "नदी के किनारे जामुन के पेड़ पर एक बंदर रहता था। वह मगरमच्छ को जामुन खिलाता था, और दोनों दोस्त बन गए।",
    lang: "hi-IN",
    speaker: "rohan",
    file: "/voice/demo-1.mp3",
    partial: true,
    saved: {
      tree: { known: 0.98, wrong: 0.02, verdict: "remembered" },
      friends: { known: 0.98, wrong: 0.02, verdict: "remembered" },
      wife: { known: 0.03, wrong: 0.06, verdict: "missing" },
      crossing: { known: 0.03, wrong: 0.05, verdict: "missing" },
      trick: { known: 0.02, wrong: 0.04, verdict: "missing" },
      escape: { known: 0.03, wrong: 0.8, verdict: "missing" },
    },
  },
  {
    text: "முதலையின் மனைவி குரங்கின் இதயத்தை சாப்பிட விரும்பினாள். முதலை குரங்கை முதுகில் சுமந்து ஆற்றுக்குள் சென்றது. குரங்கு, என் இதயத்தை மரத்திலேயே விட்டுவிட்டேன் என்று சொன்னது.",
    lang: "ta-IN",
    speaker: "kavitha",
    file: "/voice/demo-2.mp3",
    saved: {
      tree: { known: 0.13, wrong: 0.05, verdict: "missing" },
      friends: { known: 0.02, wrong: 0.04, verdict: "missing" },
      wife: { known: 0.98, wrong: 0.02, verdict: "remembered" },
      crossing: { known: 0.96, wrong: 0.05, verdict: "remembered" },
      trick: { known: 0.98, wrong: 0.03, verdict: "remembered" },
      escape: { known: 0.07, wrong: 0.22, verdict: "missing" },
    },
  },
  {
    text: "বানর গাছে লাফিয়ে উঠে পালিয়ে গেল, আর তাদের বন্ধুত্ব শেষ হয়ে গেল।",
    lang: "bn-IN",
    speaker: "rupali",
    file: "/voice/demo-3.mp3",
    saved: {
      tree: { known: 0.02, wrong: 0.04, verdict: "missing" },
      friends: { known: 0.02, wrong: 0.05, verdict: "missing" },
      wife: { known: 0.03, wrong: 0.04, verdict: "missing" },
      crossing: { known: 0.03, wrong: 0.09, verdict: "missing" },
      trick: { known: 0.03, wrong: 0.11, verdict: "missing" },
      escape: { known: 0.97, wrong: 0.03, verdict: "remembered" },
    },
  },
];
