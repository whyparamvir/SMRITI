# How well does Prism judge a retelling?

SMRITI asks a reader to retell a page in their own words, in their own language. For each fact on the page, Sarvam Prism decides whether the reader **remembered** it, left it out (**missing**), or got it **wrong**. This tests that decision.

**Result: 144 of 160 facts judged correctly (90%) on retellings it had never seen.** After five facts were reworded it scored 156 of 160 (98%), but by then the same test half had already been opened once, so the 90% is the only clean number. Details below.

## What was tested

- 60 retellings: 12 each in English, Hindi, Tamil, Punjabi and Bengali, across the three built-in worlds. 10 are complete, 20 partial, 10 vague ("I read it, it was nice") and 20 contain mistakes.
- **An AI (Claude) wrote the retellings and assigned the labels. No native speaker has checked either.**
- Every fact was labelled before anything was scored, and no label has been changed since. The labelling rule is at the top of `retellings.json`.
- Half the retellings (the "tune" half) were used to make choices. The other half (the "test" half) was used to report. Both halves have the same mix of languages, types and worlds.
- The script calls the app's own `scoreRetelling`, so the questions are the ones the app asks.

## Thresholds

Prism gives two probabilities for each fact: that the retelling states it, and that the retelling contradicts it.

- wrong, if "contradicts" is 0.90 or more
- otherwise remembered, if "states" is 0.30 or more
- otherwise missing

They were chosen on the tune half only, by trying every pair in steps of 0.05 and adding up a cost: 5 for a wrong fact shown as remembered, 3 for unfairly telling a reader they were wrong, 1 for any other mistake. The previous values (0.40 and 0.85) cost 22; the best pairs cost 15. Of the pairs that tied, we took the one strictest about "remembered".

After the rewording below, 0.30 and 0.95 cost 9 on the tune half against 11 for 0.30 and 0.90. That gap comes from one borderline fact, so the thresholds stayed.

## What changed between the two runs

In the first run, most misses were facts that bundled several claims. "Rain falls" was not accepted as "Water falls from clouds as rain, snow or hail". Four facts were shortened, using misses in the tune half as the evidence:

| Before | Now |
|---|---|
| Roots absorb water from the soil and it travels up to the leaves. | Roots take in water from the soil. |
| The plant uses the energy to make sugar from water and carbon dioxide. | The leaf makes sugar, which is the plant's food. |
| Water falls from clouds as rain, snow or hail. | Rain falls from the clouds. |
| Rainwater flows in rivers or soaks into the ground. | After it rains, the water goes into rivers or the ground. |

A fifth fact, "Chlorophyll captures sunlight", became "The green substance in the leaf (chlorophyll) captures sunlight". That was prompted by a separate Hindi example, not by this benchmark.

**All five changes were made after the first test-half result had been printed.** The test half showed the same weakness as the tune half, so the second result is not a fully independent check. A clean figure for the new wording needs new retellings.

| | First run, old wording | Second run, current wording |
|---|---|---|
| Test half | 144/160 (90%), not seen before | 156/160 (98%), seen once before |
| Tune half | 145/160 (91%) | 153/160 (96%) |

## A telling that stops early

The benchmark has few retellings that end after the beginning, and the first thing a child says is often just that. "The monkey gave the crocodile jamuns and they became friends" was scored 0.96 for contradicting "the monkey escaped into the tree and the friendship ended", in Punjabi and in Hindi. The app then told the child that the ending was wrong.

We told each of the 52 built-in facts alone, and those two sentences and an English one, and looked at the other facts: 4 of 265 were called wrong. Three other ways of asking about contradictions judged fewer facts correctly on the tune half. A cut-off of 0.95 caught only 10 of the 21 wrong facts in the test half.

What stayed is a second question, asked only about a contradiction that comes after the last part told rightly: does the retelling make a mistake about this, when leaving it out or telling only what came before is not a mistake? Below 0.20 the part counts as missing. Now none of the other facts is called wrong when one is told alone.

| | Second run | Third run, with the second question |
|---|---|---|
| Test half | 156/160 (98%) | 153/160 (96%) |
| Tune half | 153/160 (96%) | 155/160 (97%) |

The price is that "the crocodile ate the monkey" at the end of hi-08 is now called missing. The other two facts that were lost (en-08 and ta-12, at 0.81 and 0.88) moved below the cut-off by themselves between the runs. A part that is called missing is asked about next, so the mistake can still come out.

## Test half, second run

| Label | Judged remembered | Judged missing | Judged wrong |
|---|---|---|---|
| remembered (65) | 65 | 0 | 0 |
| missing (74) | 0 | 73 | 1 |
| wrong (21) | 2 | 1 | 18 |

| Language | Correct | | World | Correct |
|---|---|---|---|---|
| English | 32/32 | | The Monkey and the Crocodile | 59/60 |
| Hindi | 32/32 | | How a Leaf Makes Food | 48/50 |
| Bengali | 32/32 | | The Water Cycle | 49/50 |
| Tamil | 30/32 | | | |
| Punjabi | 30/32 | | | |

With 32 facts per language, a difference of two facts says nothing about which language works better.

## Every failure in the test half, second run

**ta-10, two wrong facts shown as remembered.** This is the most serious kind of mistake.

> இலை காத்துல இருந்து oxygen எடுத்து, அந்த oxygen-ல தான் சர்க்கரை செய்யும். அப்புறம் carbon dioxide-அ வெளிய விடும். சூரிய ஒளிய chlorophyll பிடிக்கும்.
>
> (The leaf takes oxygen from the air, and makes sugar from that oxygen. Then it lets out carbon dioxide. Chlorophyll catches the sunlight.)

- *Oxygen is released into the air*: states 0.41, contradicts 0.71. The gases are swapped, and this was missed in both runs.
- *The leaf makes sugar, which is the plant's food*: states 0.43, contradicts 0.45. The first run called this missing. The shorter fact no longer names the ingredients, so it cannot catch a wrong one. The label was written for the longer fact and was left as it was.
- The swap was still caught on the carbon dioxide fact, so the reader would be told that one is wrong.

**pa-08, a missing fact called wrong.**

> ਬਾਂਦਰ ਤੇ ਮਗਰਮੱਛ ਸ਼ੁਰੂ ਤੋਂ ਦੁਸ਼ਮਣ ਸੀ, ਕਦੇ ਦੋਸਤ ਨਹੀਂ ਬਣੇ। ਬਾਂਦਰ ਨੇ ਕਿਹਾ ਮੇਰਾ ਦਿਲ ਰੁੱਖ 'ਤੇ ਹੈ। ਪਰ ਮਗਰਮੱਛ ਨੇ ਬਾਂਦਰ ਨੂੰ ਖਾ ਲਿਆ।
>
> (The monkey and the crocodile were enemies from the start, never became friends. The monkey said my heart is on the tree. But the crocodile ate the monkey.)

- *The crocodile's wife wanted to eat the monkey's heart*: contradicts 0.95. The wife is never mentioned.

**pa-12, a wrong fact called missing.**

> ਬੱਦਲ ਰੂੰ ਦੇ ਬਣੇ ਹੁੰਦੇ ਨੇ, ਉਹਨਾਂ ਵਿੱਚੋਂ ਮੀਂਹ ਡਿੱਗਦਾ ਹੈ। ਮੀਂਹ ਦਾ ਪਾਣੀ ਪਹਾੜਾਂ ਉੱਤੇ ਚੜ੍ਹ ਜਾਂਦਾ ਹੈ, ਨਾ ਨਦੀ ਵਿੱਚ ਜਾਂਦਾ ਨਾ ਜ਼ਮੀਨ ਵਿੱਚ।
>
> (Clouds are made of cotton, rain falls out of them. The rainwater climbs up the mountains, it goes neither in the river nor in the ground.)

- *Vapour cools and condenses into tiny drops that form clouds*: contradicts 0.61.

## What this does not show

- **How it does with real children.** Nobody spoke these retellings. Real ones pass through speech recognition first, and its mistakes are not tested here.
- **That the labels are right.** They are one AI's reading, and some are judgement calls.
- **How well it catches mistakes in general.** The test half has only 21 wrong facts. In the tune half it caught 13 of 18; the other five were called missing, never remembered.
- **Pages that readers add themselves.** Their facts are written by a model and may bundle claims, which is what caused most misses in the first run.
- **The follow-up questions.** Short answers are scored with a different question (`scoreAnswer`), which is not tested here.
- **The other languages the app offers.**
- **That a rerun gives identical numbers.** The same request can come back slightly different. The story world was identical in both runs: most of its values did not move, but one shifted by 0.24. One test-half fact (hi-08, the heart kept in a cave) went from missing to wrong, which is correct, purely because of this. So one of the 12 facts gained in the second run is luck, not better wording.

## Run it again

```
node --env-file=.env scripts/bench.mjs
node scripts/bench.mjs --cached
```

The first asks Prism again: 60 requests and a few second questions, about 40 seconds, about 32,000 input tokens (roughly ₹0.13). The second reuses the saved answers in `raw.json` and costs nothing. The first run's answers are kept in `raw-first-wording.json`.
