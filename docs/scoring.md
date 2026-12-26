# How recall is scored

Each part of a world has one short fact, such as "The monkey said he had left his heart in the tree." When you finish speaking, one Prism request asks two questions about every fact:

1. Does this retelling correctly state or clearly imply this?
2. Does this retelling say something that contradicts this?

Prism gives a probability for each. [`src/lib/recall.ts`](../src/lib/recall.ts) turns the pair into a verdict, in this order:

| Check | Verdict |
|---|---|
| Contradiction is 0.90 or more | **wrong** |
| Otherwise, match is 0.30 or more | **remembered** |
| Otherwise | **missing** |

A contradiction always beats a match, so a fact scored as contradicted is never shown as remembered, however well the rest matches.

Stopping early is not a mistake. "They became friends" contradicts "the friendship ended", but a child who has only told the beginning is right. So when a contradiction comes after the last part that was told rightly, Prism is asked once more whether that part was really told wrongly.

Your retelling is compared with the fact directly. It is not translated first. While you are still speaking, a part can come back but cannot break, because you may be mid-sentence. When a character asks a question, Prism sees the question together with your answer, so a one-word reply can be enough. Where a short reply would not match the fact, the part has a second wording just for answers.

## How often it is right

We tested it on 60 short retellings in English, Hindi, Tamil, Punjabi and Bengali: full, partial, vague and wrong. Half were used to choose the cut-offs. The other half gave these results:

| Test half, 160 facts | Correct |
|---|---|
| First run, never seen before | 144 (90%) |
| After we reworded five facts, on the same retellings | 156 (98%) |
| Now that stopping early is no mistake, same retellings again | 153 (96%) |

The 90% is the only fully clean number, because the later runs reused retellings we had already looked at. When it fails, it mostly overlooks a mistake: it now catches 15 of 21 wrong facts, where it caught 18 before, and shows 2 of them as remembered. In return it no longer blames a reader who stops early: with any one of the 52 built-in facts told alone, none of the others is called wrong. The retellings and their labels were written by an AI and not checked by native speakers. The six classics came later and are not in this test. Every miss is listed in [`bench/RESULTS.md`](../bench/RESULTS.md).

The rules of the game are in [`src/lib/game.ts`](../src/lib/game.ts), as plain functions with no network or graphics.
