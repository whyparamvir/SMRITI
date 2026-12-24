import type { World } from "../types";

export const jungle: World = {
  id: "jungle",
  title: "The Jungle Book",
  subtitle: "After Rudyard Kipling, 1894",
  scene: "jungle",
  mood: "jungle",
  kind: "story",
  note: "Retold in a few short pages. Kipling’s own stories are free to read, and worth every line.",
  beats: [
    {
      id: "cave",
      passage:
        "Mother Wolf looked up. A small brown child had walked into her cave, and he was not afraid. He pushed in among her cubs and laughed. Then a roar shook the rocks. It was Shere Khan, the lame tiger, who had hunted the child through the dark. “He is mine!” But Mother Wolf stood up, and her eyes burned green. “He is ours,” she said. “One day he will hunt you.” She named him Mowgli.",
      fact: "Mother Wolf saved a small child from the tiger in her cave.",
      question: "Who took me in when I was very small?",
      asker: "mowgli",
    },
    {
      id: "rock",
      passage:
        "Akela, the great grey wolf who led the pack, sat on the Council Rock under the full moon. Below him all the wolves had gathered, with shining eyes. Every new cub had to be seen and accepted. When Mowgli was pushed into the ring, they growled. Who would speak for a man’s child? Only old Baloo, the brown bear. Then Bagheera, the black panther, offered them a fat bull for his life, and Mowgli could stay.",
      fact: "The wolves met at the Council Rock and let Mowgli stay.",
      question: "What was decided about me on the night of the full moon?",
      asker: "mowgli",
    },
    {
      id: "law",
      passage:
        "On a branch of the old banyan lay Bagheera, black as ink, and the marks on his coat showed like watered silk. He taught the boy to climb, to swim, and to hunt without a sound. Below him sat Baloo, half asleep, and he taught the Law of the Jungle, word by word. “Learn this, and say it to every creature you meet,” he told Mowgli. “We be of one blood, you and I.”",
      fact: "Bagheera and Baloo taught Mowgli to hunt and to know the Law.",
      question: "Who were my teachers, and what did they teach me?",
      asker: "mowgli",
    },
    {
      id: "monkeys",
      passage:
        "Grey monkeys came leaping through the treetops while Baloo slept. They caught Mowgli by the wrists and swung him away, high over the forest. They took him to a dead city of broken domes, where no king had lived for a hundred years. The monkeys had no Law, and soon they forgot why they wanted him. But his friends had not forgotten. They ran all night, they fought, and they brought him home.",
      fact: "Monkeys carried Mowgli through the trees to a ruined city.",
      question: "Who stole me, and where did they take me?",
      asker: "mowgli",
    },
    {
      id: "fire",
      passage:
        "There is one thing that every beast fears, and it is fire. They call it the Red Flower. When Akela grew old, Shere Khan came back to claim the boy, and many wolves stood with him. But Mowgli had run to the village and stolen a pot of red coals. He lit a branch and swung it until the sparks flew. The tiger laid back his ears and ran from a boy with a burning stick.",
      fact: "Mowgli drove the tiger away with fire from the village.",
      question: "How did I make Shere Khan run away?",
      asker: "mowgli",
    },
    {
      id: "tears",
      passage:
        "Far below shone the small lamps of the village. Mowgli went down to them alone, for he was a man, and the pack had cast him out. Something wet ran over his face, and it frightened him. Was he dying? No, he was only crying, for the first time in his life. Then he heard soft feet behind him. It was Grey Brother, a cub from the old cave. The jungle does not forget its own.",
      fact: "He left the jungle in tears to live with people.",
      question: "Where did I go in the end, and how did I feel?",
      asker: "mowgli",
    },
  ],
};
