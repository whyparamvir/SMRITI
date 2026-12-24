import type { World } from "./types";

/** The three built-in worlds. Original text, written for a reader of about ten. */
export const WORLDS: World[] = [
  {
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
        question: "What did I say I had left behind?",
        asker: "monkey",
      },
      {
        id: "escape",
        passage:
          "At the bank, the monkey leapt into the branches. “A heart never leaves its body,” he called. “But a friend who lies loses his friend.”",
        fact: "The monkey escaped into the tree and the friendship ended.",
        question: "Why do I swim alone now?",
        asker: "crocodile",
      },
    ],
  },
  {
    id: "leaf",
    title: "How a Leaf Makes Food",
    subtitle: "Inside a single green leaf",
    scene: "leaf",
    mood: "leaf",
    kind: "science",
    note: "Plants breathe too. They use oxygen day and night. In sunlight, they usually release much more than they use.",
    beats: [
      {
        id: "water",
        passage:
          "Under the ground, thin roots drink water from the soil. The water climbs up the stem and into the leaf.",
        fact: "Roots absorb water from the soil and it travels up to the leaves.",
        question: "What do my roots drink?",
        asker: "leaf",
      },
      {
        id: "carbon",
        passage:
          "On the leaf are tiny openings called stomata. Through them, the leaf takes in carbon dioxide from the air.",
        fact: "Leaves take in carbon dioxide from the air.",
        question: "Which gas do I take in to make food?",
        asker: "leaf",
      },
      {
        id: "light",
        passage:
          "Inside is a green substance called chlorophyll. It captures the energy of sunlight.",
        fact: "Chlorophyll captures sunlight.",
        question: "What catches the sunlight?",
        asker: "leaf",
      },
      {
        id: "sugar",
        passage:
          "With that energy, the leaf turns water and carbon dioxide into sugar. The sugar is the plant’s food.",
        fact: "The plant uses the energy to make sugar from water and carbon dioxide.",
        question: "What food do I make?",
        asker: "leaf",
      },
      {
        id: "oxygen",
        passage:
          "Something is left over: oxygen. The leaf lets it out into the air, and we breathe it in.",
        fact: "Oxygen is released into the air.",
        question: "What do I give back to the air?",
        asker: "leaf",
      },
    ],
  },
  {
    id: "rain",
    title: "The Water Cycle",
    subtitle: "One drop, travelling forever",
    scene: "rain",
    mood: "monsoon",
    kind: "science",
    beats: [
      {
        id: "vapour",
        passage:
          "The sun warms the sea. Some of the water turns into an invisible gas called water vapour and rises. This is evaporation.",
        fact: "The sun's heat turns water into vapour, which rises.",
        question: "What lifted me out of the sea?",
        asker: "drop",
      },
      {
        id: "cloud",
        passage:
          "High up, the air is cold. The vapour cools and turns back into tiny drops, which gather as clouds. This is condensation.",
        fact: "Vapour cools and condenses into tiny drops that form clouds.",
        question: "What did I become in the cold sky?",
        asker: "drop",
      },
      {
        id: "fall",
        passage:
          "The drops join and grow heavy, until they fall as rain, snow or hail. This is precipitation.",
        fact: "Water falls from clouds as rain, snow or hail.",
        question: "How did I come down?",
        asker: "drop",
      },
      {
        id: "river",
        passage: "Some water flows down in streams and rivers. Some soaks into the ground.",
        fact: "Rainwater flows in rivers or soaks into the ground.",
        question: "Where did I go after I landed?",
        asker: "drop",
      },
      {
        id: "return",
        passage:
          "The rivers carry it back to the sea, the sun shines, and the journey begins again.",
        fact: "Water returns to the sea and the cycle repeats.",
        question: "Where does my journey end?",
        asker: "drop",
      },
    ],
  },
];

export const worldById = (id: string) => WORLDS.find((w) => w.id === id);
