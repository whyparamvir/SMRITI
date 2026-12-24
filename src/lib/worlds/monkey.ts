import type { World } from "../types";

export const monkey: World = {
  id: "monkey",
  title: "The Monkey and the Crocodile",
  subtitle: "An old story from the Panchatantra",
  scene: "river",
  mood: "dusk",
  kind: "story",
  beats: [
    {
      id: "tree",
      passage:
        "On the bank of a wide river stood a jamun tree, heavy with purple fruit. A monkey lived in it, all alone.",
      fact: "The monkey lived in a fruit tree by a river.",
      question: "Where was my home?",
      asker: "monkey",
    },
    {
      id: "friends",
      passage:
        "One day a tired crocodile rested below. The monkey threw him some jamuns. He came back the next day, and the next. They became friends.",
      fact: "The monkey shared fruit with a crocodile and they became friends.",
      question: "How did we become friends?",
      asker: "crocodile",
    },
    {
      id: "wife",
      passage:
        "The crocodile took some fruit home to his wife. “If he eats such sweet fruit,” she said, “his heart must be sweeter still. Bring it to me.”",
      fact: "The crocodile's wife wanted to eat the monkey's heart.",
      question: "What did my wife ask me to bring?",
      asker: "crocodile",
    },
    {
      id: "crossing",
      passage:
        "Ashamed, the crocodile invited the monkey home. The monkey climbed on his back, and they swam into deep water.",
      fact: "The crocodile carried the monkey into the river on his back.",
      question: "How did I get to the middle of the river?",
      asker: "monkey",
    },
    {
      id: "trick",
      passage:
        "There, the crocodile told him the truth. The monkey thought quickly. “My heart? But I left it in the tree! Take me back and I’ll fetch it.”",
      fact: "The monkey said he had left his heart in the tree.",
      reply: "The monkey said it was his heart that he had left behind.",
      question: "What did I say I had left behind?",
      asker: "monkey",
    },
    {
      id: "escape",
      passage:
        "Back at the riverbank, the monkey leapt into the branches. “A heart never leaves its body,” he called. “But a friend who lies loses his friend.”",
      fact: "The monkey escaped into the tree and the friendship ended.",
      question: "Why do I swim alone now?",
      asker: "crocodile",
    },
  ],
};
