# How a chapter comes alive

A reader says a word, and what it names comes into the picture. Later words make it act. This is written in the scene files (`src/engine/scenes`), next to the drawing.

```ts
s.name(2, "cat", {                      // chapter 2: at the word "cat" the Cat opens out of that word
  from: [300, 0],                       // it walks in from 300 pixels to the right
  live: rock(8, 3, 2, 0.012, 0.008),    // and from then on it breathes
  fades: [1, 0.2],                      // when it vanishes, its right side goes first: the tail
  then: [{ cue: "vanished", over: 8, gone: 1 }],
});
set(2, tabby, CAT, …);                  // everything painted from here on belongs to the Cat
s.rest(2);                              // from here on it has no name again, and grows with every word
canopy(s, …, 2, -0.3);
```

- `cue` is a word, or a few in a row, exactly as in the English passage (`src/lib/worlds`). Case and punctuation do not matter. The first place where it stands counts, so take a longer piece when the word comes twice. A translation finds the same place by itself.
- `live` gives `[across, down, turn, size, gone]` for a time in seconds. `rock`, `breathe`, `hop` and `tremble` in `tools.ts` cover most of it. Pixels are those of the 1920 × 1080 sheet, down is positive, turns are in radians.
- `then` is what happens to it, in the order of the text: `to` (pixels away from its place in the finished picture), `turn`, `size`, `gone`, `live`, and `over`, the seconds it takes. With `part` it happens in a later chapter, for somebody who comes back there. It stays as it is until another deed, or until the last word of the book, when everybody goes back to their place.
- `passing: true` is for somebody who is only there in the telling: a second Alice who shrinks and grows. Nobody sees them in the finished picture, on the cover or in memory mode.
- `after` is another way to move in the finished picture.
- A world has at most 56 things, 7 of which are taken.

What makes a good chapter: something named in the first few words; a new arrival or a deed at least every ten words; people who come from where the story says they come from; one event that is played out to the end, as it is told. Figures never cover the page, which ends at x = 760 in a book and x = 690 in a story.
