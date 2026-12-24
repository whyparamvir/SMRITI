import type { World } from "./types";

/** The four built-in worlds, in our own words: two old stories and two pieces of science. */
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
  },
  {
    id: "kabuli",
    title: "The Kabuliwala",
    subtitle: "After Rabindranath Tagore, 1892",
    scene: "kabuli",
    mood: "desert",
    kind: "story",
    note: "Retold in three short pages. Tagore’s own story is free to read, and worth every line.",
    beats: [
      {
        id: "mini",
        passage:
          "Mini was five years old, and she could not keep quiet for a minute. One morning she left her game, ran to the window and shouted, “Kabuliwala! O Kabuliwala!” Down in the lane walked a tall man from Kabul, with a turban on his head and a great bag on his back. He looked up and smiled. At once Mini ran and hid. She was quite sure that the bag was full of stolen children.",
        fact: "A little girl called Mini talked to the fruit-seller from Kabul.",
        question: "Who used to call to me from the window?",
        asker: "rahmat",
      },
      {
        id: "nuts",
        passage:
          "But the man, whose name was Rahmat, came back, and he brought raisins and almonds for her small hands. He would never take money for them. Soon the two were old friends, with old jokes. “What have you got in that bag?” Mini would ask. “An elephant!” he would say, and they laughed as if they had never heard it before. He listened to her more patiently than anyone else in the world.",
        fact: "He put raisins and almonds in the girl's hands.",
        question: "What did I put in her hands?",
        asker: "rahmat",
      },
      {
        id: "prison",
        passage:
          "Then one morning there was shouting in the lane. A man had bought a shawl from Rahmat, and now he swore that he had not. They quarrelled, and in his anger Rahmat struck him with a knife. Two policemen led him away. Mini called to him from the window, but he could not wave. His hands were tied. He was in prison for eight years, and in Mini’s house he was slowly forgotten.",
        fact: "He was in prison for eight years.",
        question: "Where was I for eight years?",
        asker: "rahmat",
      },
      {
        id: "wedding",
        passage:
          "The day he was set free, Rahmat went straight to the house with the window. There was music in the lane, and there were garlands over the door. It was Mini’s wedding day. He had brought raisins and almonds, as he used to, and he thought that she would come running. She came slowly, in red silk. She was a bride now. She looked at the big man, and she did not know him.",
        fact: "When he came back, Mini no longer knew him.",
        question: "What happened when I went back to see her?",
        asker: "rahmat",
      },
      {
        id: "hand",
        passage:
          "He stood there for a while and said nothing. Then he put his hand inside his shirt and took out a small, worn piece of paper, folded many times. He opened it with great care. It was not a photograph. It was the print of a very small hand, made with lampblack. He had a daughter too, far away in the mountains of Kabul. All those years, he had carried the touch of her hand next to his heart.",
        fact: "He kept a paper with the print of his own daughter's hand.",
        question: "What did I carry next to my heart?",
        asker: "rahmat",
      },
      {
        id: "home",
        passage:
          "Mini’s father looked at the paper, and his eyes filled with tears. They were both fathers, and nothing else mattered. He took the money that was meant for the lights and the band, and put it in Rahmat’s hand. “Go home,” he said, “to your own daughter.” So there were fewer lamps at the wedding, and no band at all. But to him, the whole evening was full of light.",
        fact: "Mini's father gave him money to go home to his daughter.",
        question: "How was I able to go home?",
        asker: "rahmat",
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
        fact: "Roots take in water from the soil.",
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
        fact: "The green substance in the leaf (chlorophyll) captures sunlight.",
        question: "Which part of me catches the sunlight?",
        asker: "leaf",
      },
      {
        id: "sugar",
        passage:
          "With that energy, the leaf turns water and carbon dioxide into sugar. The sugar is the plant’s food.",
        fact: "The leaf makes sugar, which is the plant's food.",
        reply: "The food the leaf makes is sugar.",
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
        fact: "Rain falls from the clouds.",
        question: "How did I come down?",
        asker: "drop",
      },
      {
        id: "river",
        passage: "Some water flows down in streams and rivers. Some soaks into the ground.",
        fact: "After it rains, the water goes into rivers or the ground.",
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
