import { wordsOf } from "./follow";
import type { Lang, World } from "./types";

/** The chapters of the built-in worlds, by name, in the languages these are written out in. */
const NAMES: Partial<Record<Lang, Record<string, string[]>>> = {
  "en-IN": {
    monkey: ["The Jamun Tree", "Two Friends", "The Wife’s Wish", "Into Deep Water", "A Heart Left at Home", "Back in the Branches"],
    leaf: ["The Climb of Water", "A Breath of Air", "Catching the Sun", "Sugar", "A Gift of Oxygen"],
    rain: ["Up from the Sea", "A Cloud Is Born", "The Fall", "Down the River", "Home Again"],
    kabuli: ["The Girl at the Window", "Raisins and Almonds", "Eight Years", "The Wedding Day", "A Small Hand on Paper", "The Way Home"],
    jungle: ["The Wolf’s Cave", "The Council Rock", "The Law of the Jungle", "The Monkey People", "The Red Flower", "Tears"],
    alice: ["Down the Rabbit Hole", "The Pool of Tears", "A Grin Without a Cat", "A Mad Tea Party", "The Queen of Hearts", "A Pack of Cards"],
    oz: ["The Cyclone", "The Yellow Brick Road", "Three Friends", "The Emerald City", "A Bucket of Water", "Silver Shoes"],
    pan: ["The Shadow", "Second to the Right", "The Home Under the Ground", "Tick, Tock", "Tinker Bell’s Light", "The Open Window"],
    dracula: ["The Castle", "The Empty Mirror", "Down the Wall", "The Dead Captain", "Garlic and Holy Bread", "Dust at Sunset"],
  },
  "hi-IN": {
    monkey: ["जामुन का पेड़", "दो दोस्त", "पत्नी की ज़िद", "गहरे पानी में", "दिल तो घर पर है", "फिर डालियों में"],
    leaf: ["पानी की चढ़ाई", "हवा की एक साँस", "धूप को पकड़ना", "चीनी", "ऑक्सीजन का तोहफ़ा"],
    rain: ["समुद्र से ऊपर", "बादल का जन्म", "बरसात", "नदी के साथ", "फिर घर"],
    kabuli: ["खिड़की वाली बच्ची", "किशमिश और बादाम", "आठ साल", "शादी का दिन", "काग़ज़ पर नन्हा हाथ", "घर की राह"],
    jungle: ["भेड़ियों की गुफा", "सभा की चट्टान", "जंगल का क़ानून", "बंदर लोग", "लाल फूल", "आँसू"],
    alice: ["ख़रगोश के बिल में", "आँसुओं का तालाब", "बिना बिल्ली की मुस्कान", "अजीब चाय-पार्टी", "पान की रानी", "ताश की गड्डी"],
    oz: ["बवंडर", "पीली ईंटों की सड़क", "तीन दोस्त", "पन्ना नगरी", "एक बाल्टी पानी", "चाँदी के जूते"],
    pan: ["परछाईं", "दाएँ से दूसरा तारा", "ज़मीन के नीचे घर", "टिक, टॉक", "टिंकर बेल की रोशनी", "खुली खिड़की"],
    dracula: ["क़िला", "ख़ाली आईना", "दीवार पर नीचे", "मरा हुआ कप्तान", "लहसुन और पवित्र रोटी", "सूर्यास्त पर धूल"],
  },
  "pa-IN": {
    monkey: ["ਜਾਮਣ ਦਾ ਰੁੱਖ", "ਦੋ ਦੋਸਤ", "ਵਹੁਟੀ ਦੀ ਜ਼ਿੱਦ", "ਡੂੰਘੇ ਪਾਣੀ ਵਿੱਚ", "ਦਿਲ ਤਾਂ ਘਰ ਹੈ", "ਮੁੜ ਟਾਹਣੀਆਂ ਉੱਤੇ"],
    leaf: ["ਪਾਣੀ ਦੀ ਚੜ੍ਹਾਈ", "ਹਵਾ ਦਾ ਇੱਕ ਸਾਹ", "ਧੁੱਪ ਨੂੰ ਫੜਨਾ", "ਖੰਡ", "ਆਕਸੀਜਨ ਦਾ ਤੋਹਫ਼ਾ"],
    rain: ["ਸਮੁੰਦਰ ਤੋਂ ਉੱਪਰ", "ਬੱਦਲ ਦਾ ਜਨਮ", "ਮੀਂਹ", "ਦਰਿਆ ਦੇ ਨਾਲ", "ਮੁੜ ਘਰ"],
    kabuli: ["ਖਿੜਕੀ ਵਾਲੀ ਕੁੜੀ", "ਸੌਗੀ ਅਤੇ ਬਦਾਮ", "ਅੱਠ ਸਾਲ", "ਵਿਆਹ ਦਾ ਦਿਨ", "ਕਾਗ਼ਜ਼ ਉੱਤੇ ਨਿੱਕਾ ਹੱਥ", "ਘਰ ਦਾ ਰਾਹ"],
    jungle: ["ਬਘਿਆੜਾਂ ਦੀ ਗੁਫ਼ਾ", "ਸਭਾ ਦੀ ਚਟਾਨ", "ਜੰਗਲ ਦਾ ਕਾਨੂੰਨ", "ਬਾਂਦਰ ਲੋਕ", "ਲਾਲ ਫੁੱਲ", "ਹੰਝੂ"],
    alice: ["ਖ਼ਰਗੋਸ਼ ਦੀ ਖੁੱਡ ਵਿੱਚ", "ਹੰਝੂਆਂ ਦਾ ਛੱਪੜ", "ਬਿੱਲੀ ਬਿਨਾਂ ਮੁਸਕਾਨ", "ਅਜੀਬ ਚਾਹ-ਪਾਰਟੀ", "ਪਾਨ ਦੀ ਰਾਣੀ", "ਤਾਸ਼ ਦੀ ਗੁੱਟੀ"],
    oz: ["ਵਾਵਰੋਲਾ", "ਪੀਲੀਆਂ ਇੱਟਾਂ ਦੀ ਸੜਕ", "ਤਿੰਨ ਦੋਸਤ", "ਪੰਨੇ ਦਾ ਸ਼ਹਿਰ", "ਪਾਣੀ ਦੀ ਇੱਕ ਬਾਲਟੀ", "ਚਾਂਦੀ ਦੀਆਂ ਜੁੱਤੀਆਂ"],
    pan: ["ਪਰਛਾਵਾਂ", "ਸੱਜਿਓਂ ਦੂਜਾ ਤਾਰਾ", "ਜ਼ਮੀਨ ਹੇਠਲਾ ਘਰ", "ਟਿੱਕ, ਟੌਕ", "ਟਿੰਕਰ ਬੈੱਲ ਦੀ ਰੌਸ਼ਨੀ", "ਖੁੱਲ੍ਹੀ ਖਿੜਕੀ"],
    dracula: ["ਕਿਲ੍ਹਾ", "ਖ਼ਾਲੀ ਸ਼ੀਸ਼ਾ", "ਕੰਧ ਤੋਂ ਹੇਠਾਂ", "ਮਰਿਆ ਹੋਇਆ ਕਪਤਾਨ", "ਲਸਣ ਅਤੇ ਪਵਿੱਤਰ ਰੋਟੀ", "ਸੂਰਜ ਡੁੱਬਣ ਵੇਲੇ ਧੂੜ"],
  },
  "gu-IN": {
    monkey: ["જાંબુનું ઝાડ", "બે મિત્રો", "પત્નીની જીદ", "ઊંડા પાણીમાં", "હૃદય તો ઘરે છે", "ફરી ડાળીઓમાં"],
    leaf: ["પાણીનું ચઢાણ", "હવાનો એક શ્વાસ", "તડકાને પકડવો", "ખાંડ", "ઑક્સિજનની ભેટ"],
    rain: ["દરિયામાંથી ઉપર", "વાદળનો જન્મ", "વરસાદ", "નદીની સાથે", "ફરી ઘેર"],
    kabuli: ["બારીવાળી છોકરી", "કિસમિસ અને બદામ", "આઠ વર્ષ", "લગ્નનો દિવસ", "કાગળ પર નાનો હાથ", "ઘરનો રસ્તો"],
    jungle: ["વરુઓની ગુફા", "સભાનો ખડક", "જંગલનો કાયદો", "વાંદરા લોકો", "લાલ ફૂલ", "આંસુ"],
    alice: ["સસલાના દરમાં", "આંસુનું તળાવ", "બિલાડી વિનાનું સ્મિત", "અજબ ચા-પાર્ટી", "લાલની રાણી", "પત્તાંની જોડ"],
    oz: ["વંટોળ", "પીળી ઈંટોનો રસ્તો", "ત્રણ મિત્રો", "પન્ના નગરી", "પાણીની એક ડોલ", "ચાંદીનાં જૂતાં"],
    pan: ["પડછાયો", "જમણેથી બીજો તારો", "જમીન નીચેનું ઘર", "ટિક, ટૉક", "ટિંકર બેલનો પ્રકાશ", "ખુલ્લી બારી"],
    dracula: ["કિલ્લો", "ખાલી અરીસો", "દીવાલ પરથી નીચે", "મૃત કપ્તાન", "લસણ અને પવિત્ર રોટલી", "સૂર્યાસ્તે ધૂળ"],
  },
  "ta-IN": {
    monkey: ["நாவல் மரம்", "இரு நண்பர்கள்", "மனைவியின் ஆசை", "ஆழமான நீரில்", "வீட்டில் விட்ட இதயம்", "மீண்டும் கிளைகளில்"],
    leaf: ["நீரின் ஏற்றம்", "ஒரு மூச்சுக் காற்று", "வெயிலைப் பிடித்தல்", "சர்க்கரை", "ஆக்சிஜன் பரிசு"],
    rain: ["கடலிலிருந்து மேலே", "மேகத்தின் பிறப்பு", "மழை", "ஆற்றோடு", "மீண்டும் வீடு"],
    kabuli: ["ஜன்னலோரச் சிறுமி", "திராட்சையும் பாதாமும்", "எட்டு ஆண்டுகள்", "திருமண நாள்", "காகிதத்தில் சின்னக் கை", "வீட்டுக்கு வழி"],
    jungle: ["ஓநாய்களின் குகை", "சபைப் பாறை", "காட்டின் சட்டம்", "குரங்குக் கூட்டம்", "சிவப்பு மலர்", "கண்ணீர்"],
    alice: ["முயல் வளைக்குள்", "கண்ணீர்க் குளம்", "பூனை இல்லாத சிரிப்பு", "விசித்திரத் தேநீர் விருந்து", "இதய ராணி", "சீட்டுக்கட்டு"],
    oz: ["சூறாவளி", "மஞ்சள் செங்கல் பாதை", "மூன்று நண்பர்கள்", "மரகத நகரம்", "ஒரு வாளி தண்ணீர்", "வெள்ளிக் காலணிகள்"],
    pan: ["நிழல்", "வலப்புறம் இரண்டாவது", "நிலத்தடி வீடு", "டிக், டாக்", "டிங்கர் பெல்லின் ஒளி", "திறந்த ஜன்னல்"],
    dracula: ["கோட்டை", "வெறும் கண்ணாடி", "சுவரில் கீழே", "இறந்த கேப்டன்", "பூண்டும் புனித ரொட்டியும்", "மாலையில் தூசி"],
  },
};

/** The name of a chapter, if anybody gave it one. */
export const nameIn = (w: World, i: number, lang: Lang): string | undefined => (NAMES[lang]?.[w.id] ?? NAMES["en-IN"]![w.id])?.[i];

const FIRST_WORDS = 5;
/** What a chapter is called in a list. A reader's own pages have no names, so theirs begin as the chapter begins. */
export function chapterIn(w: World, i: number, lang: Lang): string {
  const name = nameIn(w, i, lang);
  if (name) return name;
  const words = wordsOf(w.beats[i].passage);
  const first = words.slice(0, FIRST_WORDS).join(" ").replace(/[^\p{L}\p{M}\p{N}”"!?]+$/u, "");
  return words.length > FIRST_WORDS ? `${first}…` : first;
}
/** What stands under that name: the passage, but for the words that have become its name. */
export function underName(w: World, i: number, lang: Lang, text: string): string {
  if (nameIn(w, i, lang)) return text;
  const rest = wordsOf(text).slice(FIRST_WORDS).join(" ");
  return rest && `…${rest}`;
}
