import type { World } from "../types";

export const oz: World = {
  id: "oz",
  title: "The Wonderful Wizard of Oz",
  subtitle: "After L. Frank Baum, 1900",
  scene: "oz",
  mood: "emerald",
  kind: "story",
  note: "Retold in a few short pages. Baum’s own book is free to read, and it is full of wonders that did not fit here.",
  beats: [
    {
      id: "cyclone",
      passage:
        "The cyclone came roaring over the grey prairie of Kansas. Dorothy had stopped to catch her little dog Toto, so they were too late for the cellar. The wind took hold of the small wooden house, spun it round and carried it up into the sky. Hour after hour it rode on the top of the storm, as lightly as a feather. Dorothy held Toto tight, and at last they both fell asleep.",
      fact: "A cyclone carried Dorothy's house up into the sky.",
      question: "How did my house leave Kansas?",
      asker: "dorothy",
    },
    {
      id: "road",
      passage:
        "Dorothy stepped out into a bright green country, with Toto at her heels. Her house had landed on the Wicked Witch of the East, and the people there danced for joy. A kind old witch gave Dorothy the dead witch’s silver shoes. “Only the great Wizard of Oz can send you home,” she said. “Follow the road of yellow brick.” So Dorothy tied on her pink sunbonnet and set out.",
      fact: "Dorothy was given silver shoes and followed the yellow brick road.",
      question: "What was I given, and which road did I follow?",
      asker: "dorothy",
    },
    {
      id: "friends",
      passage:
        "A Scarecrow, a Tin Woodman and a Lion joined her on the way. The Scarecrow was stuffed with straw, and he wished for brains. The Woodman was hollow, and he wished for a heart. The Lion was the biggest of them all, but he was afraid of everything, and he dried his tears with the tip of his tail. He wished for courage. “Then come with me,” said Dorothy. “We will ask the Wizard.”",
      fact: "A Scarecrow, a Tin Woodman and a Lion joined Dorothy.",
      question: "Who came along with me to see the Wizard?",
      asker: "dorothy",
    },
    {
      id: "city",
      passage:
        "The Emerald City shone so brightly that everyone in it wore green spectacles. Over the throne hung an enormous head, with no hair and no body. Its eyes rolled slowly until they found Dorothy. “I am Oz, the Great and Terrible,” it said. “I can send you home, and I can give your friends what they wish for. But first, you must put an end to the Wicked Witch of the West.”",
      fact: "In the Emerald City, Oz appeared as an enormous head.",
      question: "What did the great Oz look like when I met him?",
      asker: "dorothy",
    },
    {
      id: "witch",
      passage:
        "The Wicked Witch of the West had only one eye, but it could see for miles. She caught Dorothy and made her scrub the floors. More than anything, she wanted the magic silver shoes. One day she tripped the girl and snatched one. Dorothy was so angry that she picked up a bucket of water and threw it. The Witch screamed, and sank, and melted away like sugar in hot tea.",
      fact: "Dorothy threw water over the Wicked Witch, and she melted.",
      question: "What happened to the Witch when I lost my temper?",
      asker: "dorothy",
    },
    {
      id: "home",
      passage:
        "Behind a screen stood a small old man with a bald head, pulling threads. He was the great Oz, and the head was only paper. But he was kind, and he showed the three friends that they had been wise, loving and brave all along. Dorothy had not needed him either. She knocked the heels of her silver shoes together three times, and flew home with Toto to Aunt Em.",
      fact: "Dorothy knocked her silver heels together and flew home.",
      question: "How did I get home in the end?",
      asker: "dorothy",
    },
  ],
};
