import {
  Noto_Serif_Bengali,
  Noto_Serif_Gujarati,
  Noto_Serif_Gurmukhi,
  Noto_Serif_Kannada,
  Noto_Serif_Malayalam,
  Noto_Serif_Oriya,
  Noto_Serif_Tamil,
  Noto_Serif_Telugu,
  Rozha_One,
  Tiro_Bangla,
  Tiro_Devanagari_Hindi,
  Tiro_Gurmukhi,
  Tiro_Kannada,
  Tiro_Tamil,
  Tiro_Telugu,
} from "next/font/google";
import type { Fonts } from "@/engine/glyphs";

const rozha = Rozha_One({ weight: "400", subsets: ["devanagari", "latin"], variable: "--display" });
const deva = Tiro_Devanagari_Hindi({ weight: "400", style: ["normal", "italic"], subsets: ["devanagari", "latin"], variable: "--deva" });
const tamil = Tiro_Tamil({ weight: "400", subsets: ["tamil"], variable: "--tamil", preload: false });
const bangla = Tiro_Bangla({ weight: "400", subsets: ["bengali"], variable: "--bangla", preload: false });
const telugu = Tiro_Telugu({ weight: "400", subsets: ["telugu"], variable: "--telugu", preload: false });
const kannada = Tiro_Kannada({ weight: "400", subsets: ["kannada"], variable: "--kannada", preload: false });
const gurmukhi = Tiro_Gurmukhi({ weight: "400", subsets: ["gurmukhi"], variable: "--gurmukhi", preload: false });
const gujarati = Noto_Serif_Gujarati({ weight: "400", subsets: ["gujarati"], variable: "--gujarati", preload: false });
const malayalam = Noto_Serif_Malayalam({ weight: "400", subsets: ["malayalam"], variable: "--malayalam", preload: false });
const oriya = Noto_Serif_Oriya({ weight: "400", subsets: ["oriya"], variable: "--oriya", preload: false });

/** Rozha has only Latin and Devanagari. Titles in the other scripts get a face of the same weight. Each is fetched when it is first needed. */
const titleGujarati = Noto_Serif_Gujarati({ weight: "800", subsets: ["gujarati"], variable: "--display-gujarati", preload: false });
const titleGurmukhi = Noto_Serif_Gurmukhi({ weight: "800", subsets: ["gurmukhi"], variable: "--display-gurmukhi", preload: false });
const titleTamil = Noto_Serif_Tamil({ weight: "800", subsets: ["tamil"], variable: "--display-tamil", preload: false });
const titleBengali = Noto_Serif_Bengali({ weight: "800", subsets: ["bengali"], variable: "--display-bangla", preload: false });
const titleTelugu = Noto_Serif_Telugu({ weight: "800", subsets: ["telugu"], variable: "--display-telugu", preload: false });
const titleKannada = Noto_Serif_Kannada({ weight: "800", subsets: ["kannada"], variable: "--display-kannada", preload: false });
const titleMalayalam = Noto_Serif_Malayalam({ weight: "800", subsets: ["malayalam"], variable: "--display-malayalam", preload: false });
const titleOriya = Noto_Serif_Oriya({ weight: "700", subsets: ["oriya"], variable: "--display-oriya", preload: false });

export const fontClasses = [rozha, deva, tamil, bangla, telugu, kannada, gurmukhi, gujarati, malayalam, oriya, titleGujarati, titleGurmukhi, titleTamil, titleBengali, titleTelugu, titleKannada, titleMalayalam, titleOriya].map((f) => f.variable).join(" ");

/** The same faces, for the letters the worlds are painted with. */
export const paintFonts: Fonts = {
  latin: deva.style.fontFamily,
  devanagari: deva.style.fontFamily,
  tamil: tamil.style.fontFamily,
  bengali: bangla.style.fontFamily,
  telugu: telugu.style.fontFamily,
  kannada: kannada.style.fontFamily,
  gurmukhi: gurmukhi.style.fontFamily,
  gujarati: gujarati.style.fontFamily,
  malayalam: malayalam.style.fontFamily,
};
