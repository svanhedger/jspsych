# Reading Span

A "complex span" measure of working memory. Participants read sentences and judge whether each one makes sense, and between sentences they see letters to remember. At the end of each set they recall the letters **in order**. They should keep their sentence accuracy at 85% or higher.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/reading-span/>
- **Takes:** about 20 to 25 minutes with the practice
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

1. **Letter practice:** 4 short sets of letters on their own (2 to 3 letters).
2. **Sentence practice:** 15 sentences on their own, with feedback. This also measures how long the participant takes to read a sentence.
3. **Combined practice:** 3 sets of 2 sentence/letter pairs.
4. **Main task:** 15 sets, 3 each of 3, 4, 5, 6 and 7 letters, in random order (75 sentences).

In the combined practice and main task, each sentence has a time limit. By default it is the participant's mean reading time in the sentence practice plus 2.5 SD (Unsworth et al., 2005). A sentence that runs out of time skips the TRUE/FALSE question and counts as a sentence error. After each set, participants see which letters they got right and their running sentence accuracy.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `setSizes` | Letters per set in the main task | `[3, 4, 5, 6, 7]` |
| `setsPerSize` | Sets of each size | `3` |
| `letterPractice`, `sentencePractice`, `combinedPractice` | Turn each practice block on or off | `true` |
| `sentenceTimeLimit` | `"calibrated"` (mean + 2.5 SD of practice reading times) or a fixed time in ms, e.g. `10000` | `"calibrated"` |
| `letterDuration` | How long each letter is shown (ms) | `1000` |
| `accuracyTarget` | Sentence accuracy participants should stay above (%) | `85` |
| `showSentenceAccuracy` | Show running sentence accuracy after each set | `true` |

4. The sentences are in `sentences.js`, so you can swap in your own (for example, in another language). The main list needs one sentence per letter: 81 with the default settings.
5. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const rspan = createReadingSpan(jsPsych, SETTINGS, PRACTICE_SENTENCES, MAIN_SENTENCES);
timeline.push(...rspan.timeline);
```

`rspan.summary()` returns the scores used on the summary screen.

## Data

The saved CSV has one row per sentence (`task` = `rspan-sentence`) and one row per letter set (`task` = `rspan-recall`). `phase` says which part of the task each row comes from: `letter-practice`, `sentence-practice`, `combined-practice` or `main`.

| Column | Meaning |
|---|---|
| `set_number` | Set within the phase |
| `sentence`, `makes_sense` | The sentence and whether it makes sense |
| `read_rt` | Time spent reading the sentence (ms; empty if it timed out) |
| `time_limit` | Reading time limit for that sentence (ms) |
| `timed_out` | `true` if the reading time ran out |
| `judgment`, `correct` | The participant's answer and whether it was right |
| `rt` | Sentence rows: time to answer TRUE/FALSE. Set rows: time on the recall screen |
| `set_size`, `presented`, `answer` | Letters shown and entered (`_` = skipped) |
| `letters_correct`, `all_correct` | Letters recalled in the right place, and whether all were |
| `sentence_accuracy` | Running sentence accuracy (%) at the end of the set |

Two scores are common (Conway et al., 2005). The **absolute score** adds up the set sizes of sets recalled perfectly. The **total score** counts every letter recalled in the right place. Many labs only keep participants with at least 85% sentence accuracy.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `sentences.js` holds the practice and main sentences
- `rspan.js` is the task itself
- `style.css` controls how the task looks

## References

Conway, A. R. A., Kane, M. J., Bunting, M. F., Hambrick, D. Z., Wilhelm, O., & Engle, R. W. (2005). Working memory span tasks: A methodological review and user's guide. *Psychonomic Bulletin & Review, 12*, 769–786.

Daneman, M., & Carpenter, P. A. (1980). Individual differences in working memory and reading. *Journal of Verbal Learning and Verbal Behavior, 19*, 450–466.

Unsworth, N., Heitz, R. P., Schrock, J. C., & Engle, R. W. (2005). An automated version of the operation span task. *Behavior Research Methods, 37*, 498–505.

Stephen Van Hedger. First version May 2020; updated for jsPsych 8 in December 2026.
