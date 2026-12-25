# Architecture

SMRITI is one Next.js app. The browser paints the world and runs the game. The server has nine small routes, and their only job is to talk to Sarvam. There is no database.

```mermaid
flowchart LR
  subgraph browser[Browser]
    ui["React screens<br/>components/"]
    director["Director<br/>engine/: keeper, maker, speaker, pages, director"]
    rules["Game rules<br/>lib/game.ts"]
    stage["Stage: Three.js and shaders<br/>engine/stage.ts"]
    ear["Ear: microphone<br/>engine/ear.ts"]
    sound["Sound: voices and effects<br/>engine/sound.ts"]
    teller["Teller: told stories, voice samples<br/>engine/teller.ts"]
    follower["Follower: someone reading aloud<br/>engine/follower.ts"]
    store[("Kept in this browser<br/>memory book, worlds, recordings, lent voice")]
    ui <--> director
    director --> rules
    director --> stage
    director <--> ear
    director --> sound
    director <--> teller
    teller --> ear
    director <--> follower
    follower --> teller
    director <--> store
  end

  subgraph server[Server]
    guard["Every route: limit, validate, explain errors<br/>lib/http.ts"]
    client["Sarvam client, holds the key<br/>lib/sarvam.ts"]
    guard --> client
  end

  director -->|"nine API routes: listen, recall, answer, speak,<br/>translate, world, look, voice, voice/speak"| guard
  client --> saaras["Saaras v4"]
  client --> prism["Sarvam Prism"]
  client --> llm["Sarvam 105B"]
  client --> bulbul["Bulbul v3"]
  client --> translate["Sarvam Translate"]
  client --> vision["Sarvam Vision"]
  client --> clone["Instant Voice Cloning"]
  client --> gemma["Gemma 4, on Sarvam"]
```

## One visit, step by step

1. **Read.** The director opens a world at a chapter. Each chapter is one passage, one page and one part of the picture. The sheet is bare, and that part grows as the words are read. When a chapter is finished, `lib/progress.ts` notes it. English lines for the built-in worlds play from `public/voice`. Any other line is spoken through `/api/speak`.
2. **Forget.** Only if the reader asks for memory mode. The rules mark the chapters they have read as lost, and the stage takes those parts away. The others are not shown, and not asked about.
3. **Remember.** The ear records in pieces of up to 27 seconds, and after 17 it waits for a breath, so that no word is cut in two. About every three seconds, what has been said so far in the current piece goes to `/api/listen`, and the text heard so far goes to `/api/recall`. A part that is recognised returns at once.
4. **Judge.** When the reader stops, the full text is scored once more. Only this final score can mark a part as wrong.
5. **Ask.** Wrong parts are asked about first, then missing ones. Each answer goes to `/api/answer`. After two misses the world tells the reader.
6. **Keep.** The telling goes into the memory book, `lib/journal.ts`. Review dates are worked out from the tellings each time, so there is only one record of what happened.

## Following a reader

1. `ear.ts` records in short pieces that end at a breath, and hands over a glimpse every second and a half.
2. Saaras writes each glimpse down. `reached()` in `lib/follow.ts` lines it up with the page and finds the last word read. It forgives words that were misheard, and a common word cannot pull it down the page.
3. That answer is a second or two old. In between, `lib/pace.ts` moves on at the reader's own speed, measured in words per second of voice. It waits when they pause, paints nothing before it has heard them, and never turns a page early.
4. The director tells the page and the stage how far the reader is. `components/Flight.tsx` lets each word fly from the page to its place in the picture, and the stage does what the word says.

## Words that act

A scene is made of things. Each of them has a cue, the word that names it, a way to come in, a way to move, and deeds that happen at later words. [`choreography.md`](choreography.md) shows how they are written.

- `lib/cues.ts` turns a cue into the number of a word on the page that is open. For the four languages that are written out, `scripts/cues.mjs` asked Sarvam 105B which word stands for each cue, and keeps only words that really stand there (`lib/told/places.json`). In other translations it is guessed from the sentence.
- `Stage.read` starts whatever is due. Every letter knows its thing, when its turn comes, and the word it bursts from. The shader gets four numbers for each thing: where it is, how it is turned, how large it is, and how much of it is there or gone. So up to 140,000 letters move without the browser touching one of them.
- The camera goes close to what was named last. The page is a mask in front of the painting, so nothing runs under its words.
- Whoever has asked their computer for less motion gets a camera that stands still and words that appear in the picture instead of flying there. A switch in the corner turns the rest on.

## Sending without a server

`lib/gift.ts` packs a story or a telling in one of two ways. Words are compressed into the part of a link after `#`. A recording or a drawing stays an ordinary WAV or JPEG, with the world written behind its last byte, where players and viewers ignore it. Whatever arrives is checked with Zod before it is used, and a small link that unfolds into a huge one is refused.

## Making a world

| It starts as | What happens |
|---|---|
| A story told aloud | `teller.ts` records it and asks Saaras for the time of every word. The text becomes a world like any other page. `lib/clips.ts` lines each part up with those times, so it can be played from the recording. |
| A photo or a camera picture | `/api/look` asks Sarvam Vision for words and Gemma 4 for a drawing at the same time. A page of words wins. The reader checks them first. |
| A drawing | Gemma 4 returns one line for each thing: a box, a sentence and a question. `scenes/drawing.ts` lifts the crayon off the paper and gives every letter to the smallest box around it. |
| A PDF | `lib/files.ts` cuts out three pages at a time in the browser, and only those are sent to Sarvam Vision. |
| A voice note | `wav.ts` cuts it at breaths, and from there it is a story told aloud. |
| A Word file | `lib/page-text.ts` unzips it and reads its text in the browser. |

A page is first divided into four to six fair parts, always between two sentences. The 105B describes each part: a fact, a question, and two or three things that can be seen. For each of them it copies the word that names it and, if it does something, the word for that. Words that do not stand in the passage are dropped. `scenes/things.ts` knows where each thing belongs, and `scenes/page.ts` paints them into one landscape: hills and houses far away, people close to us, the moon above.

A book that is longer than one world goes on. What is left of it waits in the browser. `engine/rest.ts` makes a world of the next pages as soon as the reader opens this one, so they are usually ready long before the last word.

## Lending a voice

1. The owner reads one line aloud, up to 15 seconds. The browser turns it into a WAV.
2. `/api/voice` has Saaras write it down, and Prism decides two things: does this person say it is their own voice, and do they agree to lend it?
3. Only then does the server sign a permit over that exact recording. It is an HMAC, so nothing has to be stored.
4. `/api/voice/speak` checks the permit against the sample before every line. Without one, there is no voice.

## Decisions worth knowing

- **The director is one object in five layers.** Each file adds one job: what the reader keeps, making, speaking, reading, remembering.
- **The rules are a pure function.** `reduce(game, event)` returns the next state. It knows nothing about React, Three.js or Sarvam, so it can be tested directly.
- **The stage knows nothing about the game.** It only has verbs such as read, forget, restore and break.
- **The key stays on the server.** `lib/sarvam.ts` imports `server-only`, so the build fails if browser code imports it.
- **Input is checked at the edge.** Routes check the shape and size of what they receive, with Zod schemas for JSON and a size limit for audio, before anything is sent to Sarvam.
- **A pasted page is data.** `partsOf` in `lib/anypage.ts` cuts it. Sarvam 105B sees the numbered parts in two requests that run at once. The writer returns a fact and a question for each part. The director returns lines such as `2 | wolf | 🐺 | leapt | jump`. Words that do not stand in the part are dropped, so neither can rewrite the page. `scenes/page.ts` paints every sign once. When it is named again, the same figure walks on into the later part.
- **Late work is dropped.** Each time the reader moves to another place the director raises a visit number. Slow replies compare it and stop if it has changed.
- **The menu is a painting too.** `stage.feature` hangs the finished world of the book in focus behind the start page, smaller and still moving. Covers are the same paintings at 960 by 720. `scripts/covers.mjs` makes those of the built-in books with the app's own stage, and notes where each chapter is in the picture. A world of the reader's own gets its cover in the browser.
- **Pictures are letters.** Each file in `engine/scenes` composes one world on a 1920 by 1080 sheet. `engine/paint.ts` turns drawings into letters that take the colour beneath them and follow nearby edges. The shaders in `engine/shaders.ts` move the letters between their states.

## When something fails

| Problem | What the reader gets |
|---|---|
| No microphone, or permission refused | A line asking them to type instead |
| Sarvam refuses the key, has no credit, or is rate limited | A line saying the listeners are resting. Reading still works |
| A piece of a reading is not understood | The page waits, and the next piece catches up |
| Nobody can listen to a reading | A line that says so. Pressing the words paints them instead |
| Translation fails | The world opens in English |
| A lent voice cannot be reached | The storyteller reads that line instead |
| A file cannot be opened, or nothing is seen in a picture | A line saying what does work |
| A voice fails to load | The words are on the page, so nothing stops |
| The browser keeps nothing | The world lasts for this visit only |
| No WebGL | A line suggesting Chrome or Edge with hardware acceleration |
