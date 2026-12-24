# Architecture

SMRITI is one Next.js app. The browser paints the world and runs the game. The server has six small routes, and their only job is to talk to Sarvam. There is no database.

```mermaid
flowchart LR
  subgraph browser[Browser]
    ui["React screens<br/>components/"]
    director["Director<br/>engine/director.ts"]
    rules["Game rules<br/>lib/game.ts"]
    stage["Stage: Three.js and shaders<br/>engine/stage.ts"]
    ear["Ear: microphone<br/>engine/ear.ts"]
    sound["Sound: voices and music<br/>engine/sound.ts"]
    store[("Local storage<br/>review dates, pasted pages")]
    ui <--> director
    director --> rules
    director --> stage
    director <--> ear
    director --> sound
    director <--> store
  end

  subgraph server[Server]
    guard["Every route: limit, validate, explain errors<br/>lib/http.ts"]
    client["Sarvam client, holds the key<br/>lib/sarvam.ts"]
    guard --> client
  end

  director -->|"six API routes: listen, recall, answer,<br/>speak, translate, world"| guard
  client --> saaras["Saaras v4"]
  client --> prism["Sarvam Prism"]
  client --> llm["Sarvam 105B"]
  client --> bulbul["Bulbul v3"]
  client --> translate["Sarvam Translate"]
```

## One visit, step by step

1. **Read.** The director opens a world and asks the stage to build one part for each passage. English lines for the built-in worlds play from `public/voice`. Any other line is spoken through `/api/speak`.
2. **Forget.** The rules mark every part as lost, and the stage takes the picture apart.
3. **Remember.** The ear records in pieces of up to 26 seconds. About every three seconds, what has been said so far in the current piece goes to `/api/listen`, and the text heard so far goes to `/api/recall`. A part that is recognised returns at once.
4. **Judge.** When the reader stops, the full text is scored once more. Only this final score can mark a part as wrong.
5. **Ask.** Wrong parts are asked about first, then missing ones. Each answer goes to `/api/answer`. After two misses the world tells the reader.
6. **Keep.** The finished world gets a review date from `lib/review.ts`, saved in the browser.

## Decisions worth knowing

- **The rules are a pure function.** `reduce(game, event)` returns the next state. It knows nothing about React, Three.js or Sarvam, so it can be tested directly.
- **The stage knows nothing about the game.** It only has verbs such as build, forget, restore and break.
- **The key stays on the server.** `lib/sarvam.ts` imports `server-only`, so the build fails if browser code imports it.
- **Input is checked at the edge.** Routes check the shape and size of what they receive, with Zod schemas for JSON and a size limit for audio, before anything is sent to Sarvam.
- **A pasted page is data.** Sarvam 105B sees it as numbered sentences and returns only where to cut, plus a fact, a question and emoji for each part. `buildWorld` in `lib/anypage.ts` then cuts the reader's own sentences at those points.
- **Late work is dropped.** Each time the reader moves to another place the director raises a visit number. Slow replies compare it and stop if it has changed.
- **Pictures are letters.** `engine/scenes.ts` composes each world on a 1920 by 1080 sheet. `engine/paint.ts` turns drawings into letters that take the colour beneath them and follow nearby edges. The shaders in `engine/shaders.ts` move the letters between their states.

## When something fails

| Problem | What the reader gets |
|---|---|
| No microphone, or permission refused | A line asking them to type instead |
| Sarvam refuses the key, has no credit, or is rate limited | A line saying the listeners are resting. Reading still works |
| Translation fails | The world opens in English |
| A voice fails to load | The words are on the page, so nothing stops |
| Local storage is blocked | The world lasts for this visit only |
| No WebGL | A line suggesting Chrome or Edge with hardware acceleration |
