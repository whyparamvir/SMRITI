# SMRITI (स्मृति)

**A book that dies when you forget it.**

[![CI](https://github.com/whyparamvir/SMRITI/actions/workflows/ci.yml/badge.svg)](https://github.com/whyparamvir/SMRITI/actions/workflows/ci.yml)

![A monkey and a crocodile beside a jamun tree, painted out of thousands of letters. Colour is flooding back over bare paper.](docs/screens/remembering.jpg)

*Half remembered: colour returns only where the reader has recalled the story.*

*Smriti* means memory. You read a short story, and each passage turns into part of a world painted with letters from Indian scripts. Then the page disappears, the colour drains out, and the letters blow away. To bring the world back, you say what you remember, in your own language. The parts you remember return. The parts you miss stay as faint outlines until you answer a question about them.

**Live link and video: coming this week.**

## What you can do in it

- **Read one of three built-in worlds:** The Monkey and the Crocodile (a Panchatantra story, retold in our own words), How a Leaf Makes Food, and The Water Cycle. A narrator reads each passage aloud.
- **Choose a reading language.** English, Hindi, Tamil, Bengali, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi or Odia. The built-in text is written in English and translated when you open a world.
- **Remember it out loud, or type.** Hold the round button or the space bar and speak. Parts of the world start to come back while you are still talking.
- **Answer the characters.** If you miss something, the monkey, the crocodile, the leaf or the drop of water asks you about it. After two tries the world tells you, and that part is not counted as one you remembered.
- **Get something wrong and see it.** A part you contradict comes back red, anything that flows in it runs backwards, and you are asked about it first.
- **Bring your own page.** Paste 80 to 2,500 characters from any book. It becomes a world of up to six parts. The passages are your own sentences, not rewritten.
- **Come back.** A remembered world fades in the sky of books and falls due after 1, 3, 7, then 16 days. Reviewing early does not push the date further out.
- **Watch it happen.** A labelled demonstration plays the first story and remembers it in Hindi, Tamil and Bengali with Bulbul voices. No microphone needed. The scoring is the real one. If Sarvam cannot be reached, it uses saved scores.

| | |
|---|---|
| ![The whole story in one picture](docs/screens/story.jpg) | ![The page is gone: ink on bare paper](docs/screens/forgotten.jpg) |
| *Read: the whole story in one picture* | *Forget: the colour drains and the letters blow away* |
| ![Inside a leaf, water climbs and gases flow](docs/screens/leaf.jpg) | ![Oxygen in red, flowing the wrong way](docs/screens/wrong.jpg) |
| *Science: inside a leaf* | *A wrong answer: the oxygen turns red and flows backwards* |

## Which Sarvam product does what

Every call to Sarvam goes through one file, [`src/lib/sarvam.ts`](src/lib/sarvam.ts).

| Product | Its job here | Where |
|---|---|---|
| **Saaras v4** | Turns speech into text and detects the language | [`api/listen/route.ts`](src/app/api/listen/route.ts), with the recorder in [`ear.ts`](src/engine/ear.ts) |
| **Sarvam Prism** | Judges which facts a retelling or an answer contains, and which it contradicts. Also decides whether a pasted page is fit to become a world | [`recall.ts`](src/lib/recall.ts), used by [`api/recall/route.ts`](src/app/api/recall/route.ts) and [`api/answer/route.ts`](src/app/api/answer/route.ts) |
| **Sarvam 105B** | Splits a pasted page into parts, each with a fact, a question and pictures to draw. Uses the conversational version, which answers in about a second | [`anypage.ts`](src/lib/anypage.ts), used by [`api/world/route.ts`](src/app/api/world/route.ts) |
| **Bulbul v3** | Speaks as the narrator and the characters | [`speakers.ts`](src/lib/speakers.ts) and [`api/speak/route.ts`](src/app/api/speak/route.ts). English lines for the built-in worlds are recorded once by [`voices.mjs`](scripts/voices.mjs) |
| **Sarvam Translate** | Translates the built-in passages and questions, so every world can be read in 11 languages | [`api/translate/route.ts`](src/app/api/translate/route.ts) |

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

Your retelling is compared with the fact directly. It is not translated first. While you are still speaking, a part can come back but cannot break, because you may be mid-sentence. When a character asks a question, Prism sees the question together with your answer, so a one-word reply can be enough.

### How often it is right

We tested it on 60 short retellings in English, Hindi, Tamil, Punjabi and Bengali: full, partial, vague and wrong. Half were used to choose the cut-offs. The other half gave these results:

| Test half, 160 facts | Correct |
|---|---|
| First run, never seen before | 144 (90%) |
| After we reworded five facts, on the same retellings | 156 (98%) |

The 90% is the only fully clean number, because the second run reused retellings we had already looked at. When it fails, it mostly overlooks a mistake: it caught 18 of 21 wrong facts, and showed 2 of them as remembered. The retellings and their labels were written by an AI and not checked by native speakers. Every miss is listed in [`bench/RESULTS.md`](bench/RESULTS.md).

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

Without a key you can still open the built-in worlds and read them in English. Remembering, translation and pasted pages need one.

## Privacy and safety

- The API key is read only on the server and is never sent to the browser.
- There are no accounts and no database. Review dates and your last five pasted pages are kept in your browser's local storage.
- Your recordings, typed answers and pasted pages go through our server to Sarvam to be processed. Our server does not save them. Sarvam's own terms apply to what it receives.
- To slow down abuse, the server keeps recent request times by IP address, in memory only.
- Worlds made from a pasted page say so while you read and again at the end: "Made by AI from your page. Check with your book."
- Prism turns down pages that are unreadable or not suitable for a ten-year-old. That is a model's judgement, not a guarantee.

## Honest limits

- **Laptop only.** Windows narrower than 900 pixels show a short notice instead. It needs WebGL. On a slow machine it lowers the resolution first, then the number of letters.
- **We have not shown that it improves memory.** It uses active recall and spaced review. We have not tested its effect on learners.
- **Scoring can be wrong.** It is a model's judgement against one short English fact per part.
- **Translations are made by machine** and have not been checked by native speakers.
- **The request limiter is per server instance:** 240 requests in 10 minutes for each address. It slows abuse down. It is not a hard cap across a whole deployment.
- **One telling can last up to 100 seconds.** After that the microphone stops and your words are judged.
- **Progress stays in one browser.** Clear its data and it is gone.
- **Pasted worlds look simpler** than the built-in ones. Their pictures start as emoji shapes, redrawn in letters.

## In progress

- The live link and a short video.
- A fresh set of retellings, to test the reworded facts cleanly.

## Project layout

```text
src/
  app/          the page, the fonts, and six API routes
  components/   what you read and press (React)
  engine/       the painted world, sound, microphone, and the director that runs them
  lib/          game rules, recall scoring, review schedule, world text, Sarvam client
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
