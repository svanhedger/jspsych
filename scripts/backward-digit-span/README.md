# Backward Digit Span

A working memory task. On each trial the participant hears (or sees) a string of digits and clicks them back **in reverse order** on a keypad. Because the digits have to be held *and* rearranged, backward span is usually treated as a measure of working memory rather than short-term storage.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/backward-digit-span/>
- **Takes:** about 10 minutes (12 trials)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

The task is adaptive (a 1:2 staircase). It starts at 3 digits. A correct answer adds one digit to the next trial, and two wrong answers in a row take one away (never below 1). Digits are spoken by default. Switch to visual digits in `settings.js`.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it. For the audio version, run it from a web server rather than double-clicking the file, because some browsers block audio from local files. One easy option is to run `python -m http.server` in the folder, then open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `modality` | `"auditory"` (spoken digits) or `"visual"` (digits on screen) | `"auditory"` |
| `totalTrials` | Number of trials | `12` |
| `startingSpan` | Digits on the first trial | `3` |
| `digitDuration` | Visual only: how long each digit is shown (ms) | `500` |
| `gapBetweenDigits` | Pause between digits (ms) | `250` |
| `soundCheck` | Auditory only: play a test sound first | `true` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

`bds.js` builds the whole task as a jsPsych timeline:

```js
const bds = createBackwardDigitSpan(jsPsych, SETTINGS);
timeline.push(...bds.timeline);
```

`bds.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per trial:

| Column | Meaning |
|---|---|
| `trial_number` | 1, 2, 3, … |
| `span` | Number of digits on that trial |
| `presented` | Digits presented, e.g. `4719` |
| `target` | The correct answer (presented digits reversed) |
| `answer` | Digits the participant entered |
| `correct` | `true` if the answer matched the target exactly |
| `rt` | Time from the keypad appearing to submitting (ms) |
| `bds_modality` | `auditory` or `visual` |

A common score is the **longest span recalled correctly**. Another is the mean span across trials, which smooths over a lucky or unlucky trial.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `bds.js` is the task itself
- `style.css` controls how the task looks
- `digits/` has the spoken digits (WAV) and the sound-check clip

Stephen Van Hedger. First version April 2020; updated for jsPsych 8 in December 2026.
