# Sentence Repetition Test (SRT)

The Sentence Repetition Test, also known as the Sentence Memory Test, taps linguistic knowledge and working memory. Participants hear 22 sentences that grow from 1 syllable ("look") to 26 syllables, and type back each one after hearing it once.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/srt/>
- **Takes:** about 10 minutes
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## Scoring

The usual score is the **longest sentence (in syllables) repeated exactly**. Capital letters and punctuation are ignored. As a secondary measure, the task also counts the words recalled in the right order (the longest run of target words in the answer, in order, allowing for missing or extra words) and the words recalled in any order.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it. Some browsers block audio from local files; if you hear nothing, run `python -m http.server` in the folder and open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `spellingTolerance` | `0` = words must be spelled exactly; `1` = accept one wrong, missing or extra letter in words of 4+ letters | `0` |
| `stopAfterMisses` | End early after this many sentences in a row with errors (`0` = always all 22) | `0` |
| `soundFolder` | Where the recordings are kept | `"sounds/"` |

4. The sentences are listed in `sentences.js`.
5. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const srt = createSRT(jsPsych, SETTINGS, SRT_SENTENCES);
timeline.push(...srt.timeline);
```

`srt.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per sentence:

| Column | Meaning |
|---|---|
| `sentence_number`, `syllables` | 1 to 22, and the sentence length in syllables |
| `sentence`, `answer` | The target sentence and what was typed |
| `n_words` | Words in the sentence |
| `words_in_order`, `words_any_order` | Target words recalled in order, and in any order |
| `correct` | `true` if the sentence was repeated exactly |
| `rt` | Time from the answer box appearing to submitting (ms) |

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `sentences.js` lists the sentences
- `srt.js` is the task itself
- `style.css` controls how the task looks
- `sounds/` has the recordings

## Reference

Spreen, O., & Benton, A. L. (1969, 1977). *Neurosensory Center Comprehensive Examination for Aphasia*. Victoria, BC: University of Victoria, Neuropsychology Laboratory.

Stephen Van Hedger. Updated for jsPsych 8 in December 2026.
