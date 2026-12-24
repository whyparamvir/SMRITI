import {
  Noto_Serif_Gujarati,
  Noto_Serif_Malayalam,
  Noto_Serif_Oriya,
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

export const fontClasses = [rozha, deva, tamil, bangla, telugu, kannada, gurmukhi, gujarati, malayalam, oriya].map((f) => f.variable).join(" ");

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
