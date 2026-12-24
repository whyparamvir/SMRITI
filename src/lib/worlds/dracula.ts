import type { World } from "../types";

export const dracula: World = {
  id: "dracula",
  title: "Dracula",
  subtitle: "After Bram Stoker, 1897",
  scene: "dracula",
  mood: "crimson",
  kind: "story",
  note: "Retold in a few short pages. Bram Stoker’s own book is free to read, best by daylight.",
  beats: [
    {
      id: "castle",
      passage:
        "High on a crag stood a broken castle, and only one window was lit. A black coach climbed towards it through the snow, with wolves running behind. Inside sat Jonathan Harker, a young lawyer from England. He had come to sell a house to a nobleman called Count Dracula. In the last village, people had crossed themselves when they heard that name. The coach left him at a great dark door and was gone.",
      fact: "Jonathan rode in a black coach to Count Dracula's castle.",
      question: "Where did the black coach take me?",
      asker: "jonathan",
    },
    {
      id: "mirror",
      passage:
        "A tall old man in black opened the door himself, with a silver lamp in his hand. He had a long white moustache, very red lips and cold fingers. He was a polite host, but there were no servants, and he never ate. One dark morning he stood behind Jonathan, who was shaving. The mirror showed the lamp, but nobody was holding it. The Count threw the glass out into the snow.",
      fact: "The Count could not be seen in the mirror.",
      question: "What was so strange about my shaving mirror?",
      asker: "jonathan",
    },
    {
      id: "wall",
      passage:
        "One night a dark shape came out on the castle wall, far above the ground. Jonathan was watching from his window. It was the Count. He crept down the stones head first, like a lizard, and his cloak spread round him like wings. Bats poured out of the towers. Then Jonathan tried every door, and every door was locked. He was a prisoner. The only way out was down that same wall, and he took it.",
      fact: "The Count climbed down the castle wall head first.",
      question: "What did I see from my window at night?",
      asker: "jonathan",
    },
    {
      id: "ship",
      passage:
        "A ship with torn sails ran before a storm into a harbour in England. Nobody on board answered the people on the shore. The captain was dead, and his hands were tied to the wheel. As the ship struck the sand, a huge black dog leapt off and vanished into the dark. Below the deck lay fifty boxes, full of earth from the Count’s own land. He slept in them by day. He had arrived.",
      fact: "The Count came to England on a ship with a dead captain.",
      question: "How did the Count come to England?",
      asker: "jonathan",
    },
    {
      id: "hunt",
      passage:
        "Old Doctor Van Helsing held up a piece of holy bread, and he wore garlic flowers round his neck. He knew what the Count was: a vampire, hundreds of years old, who fed on the living. Jonathan and his brave wife Mina stood beside him with a lantern. With their friends they hunted the Count by daylight, and they made his boxes useless to him, one by one. With the last one, he fled for home.",
      fact: "Van Helsing fought the Count with garlic flowers and holy bread.",
      question: "What did Van Helsing bring to fight the Count?",
      asker: "jonathan",
    },
    {
      id: "dust",
      passage:
        "The last box raced over the snow towards the castle, and the sun was almost down. After dark, no one could stop him. The friends rode after it, fought their way through, and tore off the lid as the light was dying. For one moment there was peace in the old man’s face. Then he was only dust, blowing away over the snow. Mina took Jonathan’s hand. The night was only a night again.",
      fact: "At sunset the Count turned to dust.",
      question: "What became of the Count when we opened the last box?",
      asker: "jonathan",
    },
  ],
};
