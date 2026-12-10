# Multiple Object Tracking (MOT)

A short multiple object tracking task adapted for online testing. Eight white dots appear and 2 or 3 of them flash green (the targets). Then all dots move for about 30 seconds. When they stop, each dot gets a number, and the participant picks the targets.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/object-tracking/>
- **Takes:** about 15 minutes (guided practice, then 10 two-target and 10 three-target trials)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

The trials are pre-recorded videos, so every participant sees exactly the same motion. After each video, a picture of the last frame shows the dots with numbers 1 to 8. Participants click the numbers (or type them) and submit. The guided practice walks through one example and two practice trials with feedback. The main task has a block of 2-target trials, then a block of 3-target trials, each in random order.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it. Some browsers block video from local files; if the videos do not play, run `python -m http.server` in the folder and open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `guidedPractice` | Step-by-step guide and practice with feedback | `true` |
| `twoTargetTrials` | Trials with 2 targets (up to 10) | `10` |
| `threeTargetTrials` | Trials with 3 targets (up to 10) | `10` |
| `displayHeight` | Video height as a share of the window height | `0.75` |
| `fullscreen` | Ask for fullscreen at the start | `true` |

4. The videos, response pictures and correct answers are listed in `trials.js`.
5. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const mot = createMOT(jsPsych, SETTINGS, MOT_PRACTICE, MOT_TWO_TARGETS, MOT_THREE_TARGETS);
timeline.push(...mot.timeline);
```

`mot.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per trial:

| Column | Meaning |
|---|---|
| `phase` | `practice` or `main` |
| `targets_n` | Number of targets (2 or 3) |
| `video` | Video file |
| `targets`, `answer` | Correct dot numbers and the numbers chosen |
| `targets_found` | How many of the chosen dots were targets |
| `correct` | `true` if all targets were found |
| `rt` | Time from the response screen appearing to submitting (ms) |

A common score is the proportion of targets found, for each number of targets.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `trials.js` lists the videos and correct answers
- `mot.js` is the task itself
- `style.css` controls how the task looks
- `videos/`, `response/` and `practice/` hold the videos and pictures
- `psychopy/` holds the original PsychoPy version of the task (Python scripts, answer key and the spoken-syllable sounds used for the divided-attention condition). The online task does not use it.

Stephen Van Hedger & Stacey Reyes. First version December 2020; updated for jsPsych 8 in December 2026.
