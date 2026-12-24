import type { World } from "../types";

export const pan: World = {
  id: "pan",
  title: "Peter Pan",
  subtitle: "After J. M. Barrie, 1911",
  scene: "pan",
  mood: "starlit",
  kind: "story",
  note: "Retold in a few short pages. Barrie’s own book, Peter and Wendy, is free to read, and far stranger and funnier.",
  beats: [
    {
      id: "shadow",
      passage:
        "The nursery window blew open, and a boy dropped in out of the night. With him came a darting light, no bigger than your hand, called Tinker Bell. The boy was Peter Pan. He was dressed in leaves, and he still had all his first teeth. He had come back for his lost shadow, but it would not stick, and he sat down and cried. So Wendy got out of bed and sewed it on.",
      fact: "Peter came back for his shadow, and Wendy sewed it on.",
      question: "What did I come back to the nursery to find?",
      asker: "peter",
    },
    {
      id: "flight",
      passage:
        "Over the rooftops flew Peter, with three children behind him in their nightclothes. He had blown fairy dust on Wendy, John and Michael. “Now think of something lovely,” he told them, and up they went, bumping along the ceiling and out among the stars. “Where do you live?” called Wendy. “Second to the right,” said Peter, “and straight on till morning.” He had only just made it up.",
      fact: "Peter taught the three children to fly with fairy dust.",
      question: "What did I teach Wendy, John and Michael to do?",
      asker: "peter",
    },
    {
      id: "island",
      passage:
        "An island rose out of the sea, with dark trees above and a warm light under the ground. This was the Neverland. Down there, by a great fire, lived the lost boys. They wore bear skins, sat on mushrooms, and came home through hollow trees. They had everything a boy could want except a mother. So Wendy darned their socks, tucked them in, and told them a story every night.",
      fact: "Wendy was a mother to the lost boys under the ground.",
      question: "What did Wendy become for my lost boys?",
      asker: "peter",
    },
    {
      id: "clock",
      passage:
        "Captain Hook stood up in his boat and turned pale. His curls hung down like black candles, and he had an iron hook for a right hand. Long ago, in a fight, Peter had fed that hand to a crocodile. It tasted so good that the beast had followed him ever since, licking its lips for the rest. By good luck it had also swallowed a clock. Tick, tock, tick, tock. Here it came.",
      fact: "A crocodile with a clock inside it followed Captain Hook.",
      question: "I fed Hook’s hand to something. What follows him now?",
      asker: "peter",
    },
    {
      id: "light",
      passage:
        "Peter’s cup stood waiting on a mushroom, and Hook had crept in and poured poison into it. Peter woke, and lifted the cup to his lips. Quick as a spark, Tinker Bell flew in between and drank it all. Her wings drooped, and her light grew faint. “If you believe in fairies,” Peter cried to children everywhere, “clap your hands!” They clapped and clapped, and she blazed up again.",
      fact: "Tinker Bell drank the poison to save Peter.",
      question: "How did Tinker Bell save my life?",
      asker: "peter",
    },
    {
      id: "home",
      passage:
        "The black ship lay against the moon, and on its deck Peter fought Hook, sword to sword. At last Hook went over the side. The crocodile was waiting, and its clock had stopped. Then the children flew home, to the window that their mother had never shut. Peter could have stayed too, but he would have had to grow up. He looked in once from outside, and then he was gone.",
      fact: "The children flew home to their mother, but Peter did not stay.",
      question: "Where did the children go after I beat Hook?",
      asker: "peter",
    },
  ],
};
