import type { Lang } from "./types";

/** By world, then by passage: its words, and the question about it. */
export type Told = Record<string, Record<string, [passage: string, question: string]>>;

/**
 * The built-in worlds in four more languages, written as whole stories. Translated line by line,
 * a monkey changed from he to she, and a riverbank became a money bank. Each language is fetched
 * when a reader chooses it. All others are translated by Sarvam, on request.
 */
export const TOLD: Partial<Record<Lang, () => Promise<{ told: Told }>>> = {
  "hi-IN": () => import("./told/hi"),
  "pa-IN": () => import("./told/pa"),
  "gu-IN": () => import("./told/gu"),
  "ta-IN": () => import("./told/ta"),
};

export const TITLES: Partial<Record<Lang, Record<string, string>>> = {
  "hi-IN": {
    monkey: "बंदर और मगरमच्छ",
    leaf: "पत्ती खाना कैसे बनाती है",
    rain: "जल चक्र",
    kabuli: "काबुलीवाला",
    jungle: "जंगल बुक",
    alice: "एलिस इन वंडरलैंड",
    oz: "ओज़ का अद्भुत जादूगर",
    pan: "पीटर पैन",
    dracula: "ड्रैकुला",
  },
  "pa-IN": {
    monkey: "ਬਾਂਦਰ ਅਤੇ ਮਗਰਮੱਛ",
    leaf: "ਪੱਤਾ ਖਾਣਾ ਕਿਵੇਂ ਬਣਾਉਂਦਾ ਹੈ",
    rain: "ਜਲ ਚੱਕਰ",
    kabuli: "ਕਾਬੁਲੀਵਾਲਾ",
    jungle: "ਜੰਗਲ ਬੁੱਕ",
    alice: "ਐਲਿਸ ਅਜੂਬਿਆਂ ਦੇ ਦੇਸ ਵਿੱਚ",
    oz: "ਓਜ਼ ਦਾ ਅਨੋਖਾ ਜਾਦੂਗਰ",
    pan: "ਪੀਟਰ ਪੈਨ",
    dracula: "ਡ੍ਰੈਕੁਲਾ",
  },
  "gu-IN": {
    monkey: "વાંદરો અને મગર",
    leaf: "પાંદડું ખોરાક કેવી રીતે બનાવે છે",
    rain: "જળ ચક્ર",
    kabuli: "કાબુલીવાળો",
    jungle: "જંગલ બુક",
    alice: "અજાયબ નગરીમાં એલિસ",
    oz: "ઓઝનો અદ્ભુત જાદુગર",
    pan: "પીટર પેન",
    dracula: "ડ્રેક્યુલા",
  },
  "ta-IN": {
    monkey: "குரங்கும் முதலையும்",
    leaf: "இலை எப்படி உணவு தயாரிக்கிறது",
    rain: "நீர் சுழற்சி",
    kabuli: "காபூலிவாலா",
    jungle: "காட்டுப் புத்தகம்",
    alice: "அற்புத உலகில் ஆலிஸ்",
    oz: "ஓஸ் நாட்டு அற்புத மந்திரவாதி",
    pan: "பீட்டர் பான்",
    dracula: "டிராகுலா",
  },
};
export const titleIn = (world: { id: string; title: string }, lang: Lang) => TITLES[lang]?.[world.id] ?? world.title;
