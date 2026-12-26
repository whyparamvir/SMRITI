# How a passage comes alive

A reader says a word, and what it names comes into the picture. Later words make it act. This is written in the scene files (`src/engine/scenes`), next to the drawing.

```ts
s.name(2, "cat", {                      // passage 2: at the word "cat" the Cat is painted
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
- `then` is what happens to it, in the order of the text: `to` (pixels away from its place in the finished picture), `turn`, `size`, `gone`, `live`, and `over`, the seconds it takes. With `part` it happens in a later passage, for somebody who comes back there. It stays as it is until another deed, or until the last word of the book, when everybody goes back to their place.
- `passing: true` is for somebody who is only there in the telling: a second Alice who shrinks and grows. Nobody sees them in the finished picture, on the cover or in memory mode.
- `after` is another way to move in the finished picture.
- A world has at most 64 things, 8 of which are taken.

## Rooms

The finished picture is a landscape with every passage in it. While a passage is read, though, it takes place where the book says. For that it can have a room, or two one after the other:

```ts
room(s, 2, "Then", { until: "only way", color: "#241832" }, corridor);
```

- From the word “Then” until “only way”, whatever belongs to the passage stands in the corridor, and nothing else can be seen. Then the walls come down, and the reader is outside again. Without `until`, the room lasts as long as the passage.
- What belongs to the passage and not into its room gets `outside: true`. With `bare: true` that also goes for everything without a name. Somebody from another passage who comes along gets `guest: [2]`.
- `live` moves the whole room, for a ship at sea or a house in a storm. `open: true` is for another place under the sky, such as a harbour. There, what is `outside` can be seen.
- A room is two drawings (`src/engine/scenes/rooms`): the walls, in coarse letters, and what stands before them, in fine ones. `room()` returns a number, and another passage can use the same walls by giving that number.

What makes a good passage: something named in the first few words; a new arrival or a deed at least every ten words; people who come from where the story says they come from; one event that is played out to the end, as it is told. Figures never cover the page, which ends at x = 760 in a book and x = 690 in a story.
