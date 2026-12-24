# SMRITI (स्मृति)

**A book that dies when you forget it.**

[![CI](https://github.com/whyparamvir/SMRITI/actions/workflows/ci.yml/badge.svg)](https://github.com/whyparamvir/SMRITI/actions/workflows/ci.yml)

![A monkey and a crocodile beside a jamun tree, painted out of thousands of letters. Colour is flooding back over bare paper.](docs/screens/remembering.jpg)

*Half remembered: colour returns only where the reader has recalled the story.*

*Smriti* means memory. You read a short story, and each passage turns into part of a world painted with letters from Indian scripts. Then the page disappears, the colour drains out, and the letters blow away. To bring the world back, you say what you remember, in your own language. The parts you remember return. The parts you miss stay as faint outlines until you answer a question about them.

**Open it on a laptop: [smriti-ten-pi.vercel.app](https://smriti-ten-pi.vercel.app/).** A short video is coming this week.

## What you can do in it

- **Read one of four built-in worlds:** The Monkey and the Crocodile, from the Panchatantra. The Kabuliwala, after Tagore, for grown-ups: a man comes back after eight years and the girl he loved like a daughter has forgotten him. How a Leaf Makes Food. The Water Cycle. All are retold in our own words, and a narrator reads each passage aloud.
- **Just listen.** The pages turn by themselves while the picture grows. Nothing is asked. A child can hear the same story every night.
- **Choose a reading language.** English, Hindi, Tamil, Bengali, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi or Odia. In English, Hindi, Punjabi, Gujarati and Tamil the built-in worlds are written out in full. In the other six they are translated when you open them.
- **Remember it out loud, or type.** Hold the round button or the space bar and speak. Parts of the world start to come back while you are still talking.
- **Answer the characters.** If you miss something, a character from it asks you about it, in a voice of its own. After two tries the world tells you, and that part is not counted as one you remembered.
- **Get something wrong and see it.** A part you contradict comes back red, anything that flows in it runs backwards, and you are asked about it first.
- **Make your own world.** Every one of these becomes a world you can listen to, forget and remember:
  - **Tell a story aloud**, in your own language. It is written down as you speak, and your recording is kept with it, so the world is told in your voice.
  - **Hold up a drawing.** It is repainted in letters. AI makes up a short story about what it can see, and each thing in the drawing belongs to one memory. Forget the kite, and the kite is gone from the paper.
  - **Hold up a page, or open a photo, a PDF or a Word file.** You check the words before they become a world. For a longer book, you choose the page to start at.
  - **Type or paste** 80 to 2,500 characters. The passages are always your own sentences, not rewritten.
- **Lend your voice.** Read one line aloud, in which you agree to it, and every story can be told in your voice, even ones you never recorded. If the line is not there, the voice is refused. "Take my voice back" deletes it.
- **Come back.** A remembered world fades in the sky of books and falls due after 1, 3, 7, then 16 days. Reviewing early does not push the date further out.
- **Watch it happen.** A labelled demonstration plays the first story and remembers it in Hindi, Tamil and Bengali with Bulbul voices. No microphone needed. The scoring is the real one. If Sarvam cannot be reached, it uses saved scores.

| | |
|---|---|
| ![The whole story in one picture](docs/screens/story.jpg) | ![The page is gone: ink on bare paper](docs/screens/forgotten.jpg) |
| *Read: the whole story in one picture* | *Forget: the colour drains and the letters blow away* |
| ![Inside a leaf, water climbs and gases flow](docs/screens/leaf.jpg) | ![Oxygen in red, flowing the wrong way](docs/screens/wrong.jpg) |
| *Science: inside a leaf* | *A wrong answer: the oxygen turns red and flows backwards* |
| ![Mini at her window, a tall man with a sack, a bride, eight bars, mountains and the print of a small hand](docs/screens/kabuliwala.jpg) | ![The same street in grey, with only ghosts of the people](docs/screens/kabuliwala-forgotten.jpg) |
| *The Kabuliwala: eight bars, one for each year* | *The same street, forgotten* |
| ![A crayon drawing of a girl with a kite, repainted in letters on a sheet of paper](docs/screens/drawing.jpg) | ![Tell a story aloud, hold up a drawing, open a file, or write](docs/screens/make.jpg) |
| *A drawing, repainted in letters. This one was drawn by a script, to test with* | *Four ways to make a world* |

## Which Sarvam product does what

Every call to Sarvam goes through one file, [`src/lib/sarvam.ts`](src/lib/sarvam.ts).

| Product | Its job here | Where |
|---|---|---|
| **Saaras v4** | Turns speech into text and detects the language | [`api/listen/route.ts`](src/app/api/listen/route.ts), with the recorder in [`ear.ts`](src/engine/ear.ts) |
| **Sarvam Prism** | Judges which facts a retelling or an answer contains, and which it contradicts. Also decides whether a pasted page is fit to become a world | [`recall.ts`](src/lib/recall.ts), used by [`api/recall/route.ts`](src/app/api/recall/route.ts) and [`api/answer/route.ts`](src/app/api/answer/route.ts) |
| **Sarvam 105B** | Splits a told, typed or photographed page into parts, each with a fact, a question and pictures to draw. Uses the conversational version, which answers in about a second | [`anypage.ts`](src/lib/anypage.ts), used by [`api/world/route.ts`](src/app/api/world/route.ts) |
| **Bulbul v3** | Speaks as the narrator and the characters | [`speakers.ts`](src/lib/speakers.ts) and [`api/speak/route.ts`](src/app/api/speak/route.ts). English lines for the built-in worlds are recorded once by [`voices.mjs`](scripts/voices.mjs) |
| **Sarvam Translate** | Translates the built-in worlds into six more languages, and the story of a drawing into the reader's | [`api/translate/route.ts`](src/app/api/translate/route.ts), [`drawing.ts`](src/lib/drawing.ts) |
| **Sarvam Vision** (Document AI) | Reads photographed pages and PDFs, printed or handwritten | [`api/look/route.ts`](src/app/api/look/route.ts) |
| **Instant Voice Cloning** | Tells any story in a voice its owner has lent. Saaras and Prism first check that they agreed, out loud | [`consent.ts`](src/lib/consent.ts), [`api/voice`](src/app/api/voice/route.ts) |

Sarvam Vision reads words, and found none in a child's drawing. So drawings go to **Gemma 4**, an open model from Google that Sarvam serves through the same API. It says what is drawn, and where.

## How recall is scored

Each part of a world has one short fact, such as "The monkey said he had left his heart in the tree." When you finish speaking, one Prism request asks two questions about every fact:

1. Does this retelling correctly state or clearly imply this?
2. Does this retelling say something that contradicts this?

Prism gives a probability for each. [`src/lib/recall.ts`](src/lib/recall.ts) turns the pair into a verdict, in this order:

| Check | Verdict |
|---|---|
| Contradiction is 0.90 or more | **wrong** |
| Otherwise, match is 0.30 or more | **remembered** |
| Otherwise | **missing** |

A contradiction always beats a match, so a fact scored as contradicted is never shown as remembered, however well the rest matches.

Your retelling is compared with the fact directly. It is not translated first. While you are still speaking, a part can come back but cannot break, because you may be mid-sentence. When a character asks a question, Prism sees the question together with your answer, so a one-word reply can be enough. Where a short reply would not match the fact, the part has a second wording just for answers.

### How often it is right

We tested it on 60 short retellings in English, Hindi, Tamil, Punjabi and Bengali: full, partial, vague and wrong. Half were used to choose the cut-offs. The other half gave these results:

| Test half, 160 facts | Correct |
|---|---|
| First run, never seen before | 144 (90%) |
| After we reworded five facts, on the same retellings | 156 (98%) |

The 90% is the only fully clean number, because the second run reused retellings we had already looked at. When it fails, it mostly overlooks a mistake: it caught 18 of 21 wrong facts, and showed 2 of them as remembered. The retellings and their labels were written by an AI and not checked by native speakers. The Kabuliwala came later and is not in this test. Every miss is listed in [`bench/RESULTS.md`](bench/RESULTS.md).

The rules of the game are in [`src/lib/game.ts`](src/lib/game.ts), as plain functions with no network or graphics.

## Run it yourself

You need Node 22 (22.13 or newer) and a Sarvam API key from <https://indus.sarvam.ai/key-management>.

```bash
git clone https://github.com/whyparamvir/SMRITI.git
cd SMRITI
npm install
cp .env.example .env     # then put your key in .env
npm run dev
```

Open <http://localhost:3000> in Chrome or Edge on a laptop.

```bash
npm test                 # no key needed, Sarvam is mocked
npm run lint
npm run typecheck
npm run build
```

Without a key you can still read the built-in worlds, and hear them in English. Everything else needs one.

## Privacy and safety

- The API key is read only on the server and is never sent to the browser.
- There are no accounts and no database. Review dates, your last four worlds, your recordings and a lent voice are kept in your browser, and nowhere else.
- Recordings, answers, pages and drawings go through our server to Sarvam to be processed. Our server does not save them. Sarvam's own terms apply to what it receives.
- A lent voice is never saved at Sarvam as a voice. The sample goes with each line that is spoken, and only with a permit our server signed after hearing its owner agree. The permit fits that one sample and runs out after 90 days.
- The consent check hears words. It cannot tell whether the person speaking is who they say they are.
- Word files are opened in the browser. Only the text you choose to turn into a world is sent. From a PDF, at most three pages are sent.
- To slow down abuse, the server keeps recent request times by IP address, in memory only.
- Every world you make says what AI did in it, while you read and again at the end. For a page: "Made by AI from your page. Check with your book." For a drawing: "The drawing is yours. The story was made up by AI."
- Prism turns down pages that are unreadable or not suitable for a ten-year-old. That is a model's judgement, not a guarantee.

## Honest limits

- **Laptop only.** Windows narrower than 900 pixels show a short notice instead. It needs WebGL. On a slow machine it lowers the resolution first, then the number of letters.
- **We have not shown that it improves memory.** It uses active recall and spaced review. We have not tested its effect on learners.
- **Scoring can be wrong.** It is a model's judgement against one short English fact per part.
- **Translations were made by AI,** including the four written out in full. Native speakers have not checked them.
- **A lent voice is an imitation.** Sarvam's voice cloning is in beta. We tested it with AI voices standing in for a parent.
- **The request limiter is per server instance:** 240 requests in 10 minutes for each address. It slows abuse down. It is not a hard cap across a whole deployment.
- **A retelling can last up to 100 seconds,** and a story you tell up to 200. Then the microphone stops.
- **Progress stays in one browser.** Clear its data and it is gone.
- **Worlds from a page look simpler** than the built-in ones. Their pictures start as emoji shapes, redrawn in letters.

## In progress

- A short video.
- A fresh set of retellings, to test the reworded facts cleanly.

## Project layout

```text
src/
  app/          the page, the fonts, and nine API routes
  components/   what you read and press (React)
  engine/       the painted world, sound, microphone, and the director that runs them
  lib/          game rules, recall scoring, review schedule, world text, consent, Sarvam client
tests/          unit tests
scripts/        recording the voices, checking them, running the benchmark
bench/          recall benchmark: retellings, raw scores and results
public/voice/   recorded Bulbul lines
docs/           architecture, screenshots, and concept sketches made just before kickoff
```

[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) shows how the parts fit together.

Built with Next.js, React, TypeScript, Three.js, Zod and Vitest.

---

Built for the Sarvam Year-End Hackathon, Dec 2026. Released under the [MIT licence](LICENSE).
