import type { World } from "../types";

export const alice: World = {
  id: "alice",
  title: "Alice in Wonderland",
  subtitle: "After Lewis Carroll, 1865",
  scene: "alice",
  mood: "wonder",
  kind: "story",
  note: "Retold in a few short pages. Carroll’s own book is free to read, and it is much madder than this.",
  beats: [
    {
      id: "rabbit",
      passage:
        "Alice was half asleep under an old tree by the river when a White Rabbit ran past. He wore a waistcoat, and was staring at his watch. “I shall be late!” he cried, and popped into a great hole among the roots. Alice jumped in after him. Down she fell, slowly, past shelves of books, jars and maps. She had time to wonder if she would come out on the other side of the world.",
      fact: "Alice followed a White Rabbit down a deep hole.",
      question: "How did the girl find her way into my country?",
      asker: "cat",
    },
    {
      id: "tears",
      passage:
        "A tiny golden key opened a tiny door, and behind the door lay a lovely garden. Alice was much too big to get in. She found a bottle marked DRINK ME, drank it, and shrank until the bottle was taller than she was. Then a cake made her grow until her head hit the ceiling. She cried so hard that her tears made a pool. Soon she was small again, and swimming in it.",
      fact: "Alice cried so much that she swam in her own tears.",
      question: "Where did all that salty water come from?",
      asker: "cat",
    },
    {
      id: "grin",
      passage:
        "A big tabby cat lay on a branch and grinned at her from ear to ear. “Which way should I go?” asked Alice. The Cat said that it hardly mattered, because everybody here was mad, and so was she. Then it vanished, very slowly, beginning with the end of its tail. The grin went last. It hung there among the dark leaves like a thin moon, long after the rest of the Cat had gone.",
      fact: "The Cheshire Cat vanished until only its grin was left.",
      question: "When I vanished, what was the last thing you could see?",
      asker: "cat",
    },
    {
      id: "tea",
      passage:
        "A long tea table stood under the tree. At the far end sat the Hatter, the March Hare and a sleepy Dormouse. “No room!” they shouted, though nearly every place was empty. The Hatter had quarrelled with Time, and now his watch always said six o’clock, and six o’clock is time for tea. They never had a minute to wash the cups. They only moved along to the next clean one.",
      fact: "The Hatter, the March Hare and the Dormouse were always having tea.",
      question: "It was always six o’clock. What were my mad friends doing?",
      asker: "cat",
    },
    {
      id: "queen",
      passage:
        "The Queen of Hearts had a garden of white roses, and her gardeners, who were playing cards, were quickly painting them red. She hated mistakes. When she played croquet, the balls were live hedgehogs, the mallets were live flamingos, and nobody waited for a turn. Every minute she stamped her foot and screamed, “Off with their heads!” Her face was redder than the wet paint.",
      fact: "The Queen of Hearts wanted to cut off everybody’s head.",
      question: "Who wanted to cut off my head, and everybody else’s?",
      asker: "cat",
    },
    {
      id: "cards",
      passage:
        "Cards filled the court, for somebody had stolen the Queen’s jam tarts. But Alice was growing, taller and taller, back to her own size, and she was not afraid any more. “You are nothing but a pack of cards!” she said. At that the whole pack flew up into the air and came whirling down on her. She woke on the river bank. They were only leaves, falling softly on her face.",
      fact: "The pack of cards flew up, and Alice woke from her dream.",
      question: "How did Alice get away from us in the end?",
      asker: "cat",
    },
  ],
};
