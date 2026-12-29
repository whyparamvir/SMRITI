# Architecture

SMRITI is one Next.js app. The browser paints the world and runs the game. The server has thirteen small routes. Their job is to talk to Sarvam, and one of them also fetches free books. There is no database.

```mermaid
flowchart LR
  subgraph browser[Browser]
    ui["React screens<br/>components/"]
    director["Director<br/>engine/: keeper, maker, library, speaker,<br/>margin, talk, pages, director"]
    rules["Game rules<br/>lib/game.ts"]
    stage["Stage: Three.js and shaders<br/>engine/stage.ts"]
    ear["Ear: microphone<br/>engine/ear.ts"]
    sound["Sound: voices and effects<br/>engine/sound.ts"]
    teller["Teller: told books, notes, voice samples<br/>engine/teller.ts"]
    follower["Follower: someone reading aloud<br/>engine/follower.ts"]
    store[("Kept in this browser<br/>memory book, own books, notes, recordings, lent voice")]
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
    librarian["Librarian<br/>lib/librarian.ts, cowork.ts, shelves.ts"]
    guard --> client
    guard --> librarian
    librarian --> client
  end

  director -->|"thirteen API routes: listen, recall, answer, speak,<br/>translate, world, look, library, note, note/turn,<br/>talk, voice, voice/speak"| guard
  client --> saaras["Saaras v4"]
  client --> prism["Sarvam Prism"]
  client --> llm["Sarvam 105B"]
  client --> bulbul["Bulbul v3"]
  client --> translate["Sarvam Translate"]
  client --> vision["Sarvam Vision"]
  client --> clone["Instant Voice Cloning"]
  client --> dictate["Sarvam Dictate"]
  client --> gemma["Gemma 4, on Sarvam"]
  librarian --> agent["Sarvam Cowork<br/>(a Managed Agent)"]
  guard --> talk["Talk<br/>lib/talk.ts, holds the agents' key"]
  talk --> client
  talk -->|"asks for an address that works once"| voices["Sarvam Voice Agents"]
  director <-->|"line.ts: both voices, live"| voices
  librarian --> free["Project Gutenberg<br/>and Wikisource"]
```

## One visit, step by step

1. **Read.** The director opens a world at a passage. Each passage is one part of the picture. The sheet is bare, and that part grows as the words are read. When a passage is finished, `lib/progress.ts` notes it. `lib/chapters.ts` decides what stands on a page: in the five novels every passage is a chapter with a page of its own. Everything else is one piece, on as few even pages as hold it in large letters. English lines for the built-in worlds play from `public/voice`. Any other line is spoken through `/api/speak`.
2. **Forget.** Only if the reader asks for memory mode. The rules mark the passages they have read as lost, and the stage takes those parts away. The others are not shown, and not asked about.
3. **Remember.** The ear records in pieces of up to 27 seconds, and after 17 it waits for a breath, so that no word is cut in two. About every three seconds, what has been said so far in the current piece goes to `/api/listen`, and the text heard so far goes to `/api/recall`. A part that is recognised returns at once.
4. **Judge.** When the reader stops, the full text is scored once more. Only this final score can mark a part as wrong.
5. **Ask.** Wrong parts are asked about first, then missing ones. Each answer goes to `/api/answer`. After two misses the world tells the reader.
6. **Keep.** The telling goes into the memory book, `lib/journal.ts`. Review dates are worked out from the tellings each time, so there is only one record of what happened.

## Following a reader

1. `ear.ts` records in short pieces that end at a breath, and hands over a glimpse every second and a half.
2. Saaras writes each glimpse down. `reached()` in `lib/follow.ts` lines it up with the page and finds the last word read. It forgives words that were misheard, and a common word cannot pull it down the page.
3. That answer is a second or two old. In between, `lib/pace.ts` moves on at the reader's own speed, measured in words per second of voice. It waits when they pause, paints nothing before it has heard them, and never turns a page early.
4. The director tells the page and the stage how far the reader is. On the page, what was read grows pale. The stage does what the word says.

## Words that act

A scene is made of things. Each of them has a cue, the word that names it, a way to come in, a way to move, and deeds that happen at later words. [`choreography.md`](choreography.md) shows how they are written.

A passage can take place in a room. While it is read there, the letters of its walls are drawn, and everything that is not in the room is hidden in the vertex shader: the landscape, the sky and the other passages. All rooms of a book lie in the same buffer as its picture, so going in and out loads nothing.

- `lib/cues.ts` turns a cue into the number of a word on the page that is open. For the four languages that are written out, `scripts/cues.mjs` asked Sarvam 105B which word stands for each cue, and keeps only words that really stand there (`lib/told/places.json`). In other translations it is guessed from the sentence.
- `Stage.read` starts whatever is due. Every letter knows its thing, and when its turn comes: a figure is painted where it stands, from its middle outwards. The shader gets four numbers for each thing: where it is, how it is turned, how large it is, and how much of it is there or gone. So up to 140,000 letters move without the browser touching one of them.
- The camera goes close to what was named last, and sees where its movement starts and ends. `engine/camera.ts` steps back for a figure that the edge would cut in half: always for one of this passage, and for any other only if it costs little. Where those of a passage stand too far apart, the whole picture is seen. The page is a mask in front of the painting, so nothing runs under its words.
- Nobody waits for the painting. The buttons work as soon as they are on the screen. Behind them, the stage measures its letters and compiles its shaders in small steps, and then shows whatever the reader has opened by then.
- The painting is alive for everybody. It leans with the pointer, and the letters part around it. Whoever has asked their computer for less motion also gets a switch in the corner. It holds the camera still, and figures fade in without their letters moving, but the letters still part around the pointer.

## Sending without a server

`lib/gift.ts` packs a book or a telling in one of two ways. The notes in a book's margin go with it. Words are compressed into the part of a link after `#`. A recording or a drawing stays an ordinary WAV or JPEG, with the world written behind its last byte, where players and viewers ignore it. Whatever arrives is checked with Zod before it is used, and a small link that unfolds into a huge one is refused.

## Making a world

| It starts as | What happens |
|---|---|
| A book told aloud | `teller.ts` records it and asks Saaras for the time of every word. The text becomes a world like any other page. `lib/clips.ts` lines each part up with those times, so it can be played from the recording. |
| A photo or a camera picture | `/api/look` asks Sarvam Vision for words and Gemma 4 for a drawing at the same time. A page of words wins. The reader checks them first. |
| A drawing | Gemma 4 returns one line for each thing: a box, a sentence and a question. `scenes/drawing.ts` lifts the crayon off the paper and gives every letter to the smallest box around it. |
| A PDF | `lib/files.ts` cuts out three pages at a time in the browser, and only those are sent to Sarvam Vision. |
| A voice note | `wav.ts` cuts it at breaths, and from there it is a book told aloud. |
| A Word file | `lib/page-text.ts` unzips it and reads its text in the browser. |

A page is first divided into four to six fair parts, always between two sentences. The 105B describes each part: a fact, a question, and two or three things that can be seen. For each of them it copies the word that names it and, if it does something, the word for that. Words that do not stand in the passage are dropped. `scenes/things.ts` knows where each thing belongs, and `scenes/page.ts` paints them into one landscape: hills and houses far away, people close to us, the moon above. The 105B also says where each part takes place, and at which word it moves on. There are fourteen places to choose from, painted in `scenes/rooms`: a home, a palace, a school, a library, a temple, a prison, a cave, a forest, a street, a shore, a ship, the bottom of the sea, the snow, and space.

A book that is longer than one world goes on. What is left of it waits in the browser. `engine/rest.ts` makes a world of the next pages as soon as the reader opens this one, so they are usually ready long before the last word.

## Asking the librarian

1. A wish, spoken or written, goes to `/api/library`. `lib/librarian.ts` hands it to a Sarvam Cowork agent with one tool, a web search that sees only gutenberg.org and wikisource.org. The answer has to fit a schema: up to five books, each with a title, an author, an address and one sentence on why it suits.
2. The agent is made from code. Its name ends in a hash of its instructions and settings, so `lib/cowork.ts` can find the right one, or create and deploy it if it is not there yet. Each conversation is deleted once it has answered.
3. An address from a model can be wrong. So `lib/shelves.ts` opens every book before it is offered, checks that the title is the one that was meant, and refuses what is still under copyright. The first three that pass are shown.
4. Meanwhile the 105B has named a few books from memory. If the agent finds fewer than three, or does not answer in time, those fill the gaps. They are checked in the same way.
5. The reader chooses, and the book opens where it begins. A chapter called 1, or १, settles that. On Wikisource it often lies behind a title page, so the first chapters are fetched from there. In a collection of tales there is none, so the 105B is shown each heading with its first words, and picks.
6. From there it is a long text like any other: the first page becomes a world now, and `engine/rest.ts` makes the next ones while it is read.

## Notes in the margin

`engine/margin.ts` records up to 28 seconds beside the passage that is open. Sarvam Dictate writes them down without the ums, in the language they were said in. `lib/notes.ts` keeps them by book. A reader of another language presses the note, and the 105B turns it into theirs. We compared it with Sarvam Translate and Mayura on spoken notes in four languages: the 105B alone kept the meaning of all four.

## Talking to somebody on the page

1. The reader presses *Talk to …* under a passage. `engine/line.ts` asks for the microphone first, so nobody is called in vain.
2. `/api/talk` does two things at once. The 105B gives somebody on the page their first words, in the reader's language. In a book that is not built in, it also chooses who comes: a person or an animal in a story, a thing in a lesson, and never a real person of history. Meanwhile `lib/talk.ts` asks Voice Agents for an address. It carries a signature, works once, and is the only thing the browser gets to see.
3. The browser opens that address and says who is speaking, what has been read, and how to begin. Both agents are told the same ([`voice-agents.md`](voice-agents.md)). One has a deep voice, the other a bright one.
4. `public/mic.js` hands over the reader's voice in pieces of 30 milliseconds. The answer comes in pieces too. `engine/sound.ts` plays them without a gap, and falls silent the moment the reader cuts in.
5. `Stage.face` turns the camera to whoever is talking. If they had left the page, they come back for as long. The words stand in the margin.
6. The talk ends when either says goodbye, when the page is left, or after three minutes. The microphone is let go at once.

We speak the documented WebSocket protocol ourselves. Sarvam's package for it brings a second Node, a compiler and native audio modules into the install, and we need about a hundred lines.

## Saying it in eleven languages

Every line that SMRITI itself says is written once, in English, where it is used: `t("Read aloud")`. `lib/say.ts` looks it up in `lib/say/hi.json` and nine more like it, and a language is fetched when somebody chooses it. `scripts/say.mjs` collects the lines from the code and lets Sarvam 105B translate those that are missing. Labels of one or two words often came back wrong, because nobody had told the model what they are for, so we corrected them. `tests/say.test.ts` fails when a line is missing in any language, when a placeholder is lost, or when English is left between the tags of a screen.

## A resolution

`lib/resolution.ts` keeps, for each reader, how many minutes a day they promised and how many words they read on each day. `pages.ts` counts a page when it is finished. A page that was turned faster than anybody reads does not count. `Week.tsx` draws the seven moons.

## Without a graphics card

`power()` in `engine/stage.ts` asks the browser once what it can draw with. With no WebGL at all, or only a software copy of it, there is no living stage: `components/Still.tsx` shows the finished covers instead, and a passage's piece of the picture fades in with the words. They lean with the pointer too. The director does not notice the difference, because all of its calls to the stage are optional.

## Lending a voice

1. The owner reads one line aloud, up to 15 seconds. The browser turns it into a WAV.
2. `/api/voice` has Saaras write it down, and Prism decides two things: does this person say it is their own voice, and do they agree to lend it?
3. Only then does the server sign a permit over that exact recording. It is an HMAC, so nothing has to be stored.
4. `/api/voice/speak` checks the permit against the sample before every line. Without one, there is no voice.

## Decisions worth knowing

- **The director is one object in eight layers.** Each file adds one job: what the reader keeps, making, the library, speaking, notes, talking, reading, remembering.
- **The rules are a pure function.** `reduce(game, event)` returns the next state. It knows nothing about React, Three.js or Sarvam, so it can be tested directly.
- **The stage knows nothing about the game.** It only has verbs such as read, forget, restore and break.
- **The key stays on the server.** `lib/sarvam.ts` imports `server-only`, so the build fails if browser code imports it.
- **Input is checked at the edge.** Routes check the shape and size of what they receive, with Zod schemas for JSON and a size limit for audio, before anything is sent to Sarvam.
- **A pasted page is data.** `partsOf` in `lib/anypage.ts` cuts it. Sarvam 105B sees the numbered parts in two requests that run at once. The writer returns a fact and a question for each part. The director returns lines such as `2 | PLACE | cave | crept` and `2 | wolf | 🐺 | leapt | jump`. Words that do not stand in the part are dropped, so neither can rewrite the page. `scenes/page.ts` paints every sign once. When it is named again, the same figure walks on into the later part.
- **Late work is dropped.** Each time the reader moves to another place the director raises a visit number. Slow replies compare it and stop if it has changed.
- **One thing at a time, and every button stays.** Whatever the reader presses on a page first calls `stopAll`, which ends the narrator, the microphone, the talk or the note that was going on, and raises a turn number. Late replies compare it. So anything can be started from anywhere.
- **The menu is painted too.** `stage.shelve` lets a planet of letters rise behind the start page, where every book is closed. `stage.feature` hangs the finished world of a book behind its own page, smaller and still moving. Covers are the same paintings at 960 by 720. `scripts/covers.mjs` makes those of the built-in books with the app's own stage, and notes where each passage is in the picture. A world of the reader's own gets its cover in the browser.
- **Pictures are letters.** Each file in `engine/scenes` composes one world on a 1920 by 1080 sheet. `engine/paint.ts` turns drawings into letters that take the colour beneath them and follow nearby edges. The shaders in `engine/shaders.ts` move the letters between their states.

## When something fails

| Problem | What the reader gets |
|---|---|
| No microphone, or permission refused | A line asking them to type instead |
| Sarvam refuses the key, has no credit, or is rate limited | A line saying the listeners are resting. Reading still works |
| A piece of a reading is not understood | The page waits, and the next piece catches up |
| Nobody can listen to a reading | A line that says so. Pressing the words paints them instead |
| Translation fails | The world opens in English |
| The voice agents are not set up | Nobody offers to talk |
| Nobody answers a call, or the line breaks | A line that says so. The page is as it was |
| A lent voice cannot be reached | The narrator reads that line instead |
| The librarian finds nothing free | A line that says so, and asks for a writer or a feeling instead |
| A free library is slow or refuses | The request is tried again twice, then that book is not offered |
| A file cannot be opened, or nothing is seen in a picture | A line saying what does work |
| A voice fails to load | The words are on the page, so nothing stops |
| The browser keeps nothing | The world lasts for this visit only |
| No WebGL, or only a software copy of it | Finished pictures that fade in with the words, and a line that says so |
