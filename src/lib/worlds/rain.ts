import type { World } from "../types";

export const rain: World = {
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
};
