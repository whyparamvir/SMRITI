import type { World } from "../types";

export const leaf: World = {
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
};
