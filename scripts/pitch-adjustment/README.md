# Pitch Adjustment

An auditory working memory task that our group has used to assess auditory category knowledge and working memory precision. On each trial, the participant plays a brief target tone, which is immediately masked by noise. They then hear a starting tone, higher or lower than the target, and adjust it with up and down buttons to recreate the target as closely as they can.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/pitch-adjustment/>
- **Takes:** about 10 minutes (2 practice trials, then 32 trials)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

The tones are 34 sine tones from D4 (294 Hz) to C#5 (554 Hz), each a third of a semitone (33.3 cents) apart. As in Van Hedger et al. (2015), the targets are tones 13, 16, 19 and 22 (F#4, G4, G#4 and A4), and the starting tones are 1, 4, 7 and 10 (below) or 25, 28, 31 and 34 (above). The quick assessment uses every target/start pair once (32 trials); the full version uses each pair twice (64). The noise starts 500 ms after the target, and the controls unlock 2 s after the target starts. Any continuum of sounds can be used instead: replace the files in `tones/` and update `settings.js`.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it. Some browsers block audio from local files; if you hear nothing, run `python -m http.server` in the folder and open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `quickAssessment` | `true` = 32 trials, `false` = 64 | `true` |
| `practiceTrials` | Practice trials | `2` |
| `toneFolder`, `numberOfTones`, `stepCents` | The continuum (files named `01.wav`, `02.wav`, …) and its step size | `"tones/"`, `34`, `33.3` |
| `targets`, `startsBelow`, `startsAbove` | Target and starting tones (numbers in the continuum) | see file |
| `noise`, `noiseOnset` | Noise mask file and its delay after the target (ms) | pink noise, `500` |
| `lockAfterTarget` | Time before the controls unlock (ms) | `2000` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const pa = createPitchAdjustment(jsPsych, SETTINGS);
timeline.push(...pa.timeline);
```

`pa.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per trial:

| Column | Meaning |
|---|---|
| `phase`, `trial` | `practice` or `main`, and trial number |
| `target_step`, `start_step`, `final_step` | Tone numbers of the target, the starting tone and the final answer |
| `start_side`, `start_distance` | Whether the start was `below` or `above` the target, and how many steps away |
| `signed_error`, `abs_error` | Final minus target, in steps, and its absolute value |
| `abs_error_cents` | Absolute error in cents |
| `n_moves`, `n_replays`, `moves` | Up/down steps taken, replays of the current tone, and the sequence of steps (`+`/`-`) |
| `rt` | Time on the trial screen (ms) |

The usual measure is the mean absolute error. Signed error by starting side shows whether people stop short of the target (a bias toward the starting tone).

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `pitchadjust.js` is the task itself
- `style.css` controls how the task looks
- `tones/` holds the tone continuum and `noise/` the pink-noise mask

## References

Heald, S. L. M., Van Hedger, S. C., & Nusbaum, H. C. (2014). Auditory category knowledge in experts and novices. *Frontiers in Neuroscience, 8*, 260. https://doi.org/10.3389/fnins.2014.00260

Van Hedger, S. C., Heald, S. L. M., Koch, R., & Nusbaum, H. C. (2015). Auditory working memory predicts individual differences in absolute pitch learning. *Cognition, 140*, 95–110.

Stephen Van Hedger. First version April 2020; updated for jsPsych 8 in December 2026.
