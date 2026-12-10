# Change Detection

A visual working memory task with coloured squares, similar to the paradigm used by Luck & Vogel (1997). It started as a jsPsych version of the Matlab task shared on the [Awh/Vogel lab GitHub page](https://github.com/AwhVogelLab/change-detection-task); thank you to the Awh/Vogel lab for posting the source code. A display of coloured squares flashes up briefly. After a short delay, one square comes back, and the participant decides whether it is the **same** colour as before or **different**.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/change-detection/>
- **Takes:** about 15 minutes (6 practice trials, then 4 blocks of 48 trials)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

Each trial: fixation dot (1000 ms), squares (250 ms), blank delay (1000 ms), then one test square until the participant presses **S** (same) or **D** (different). Within each block, every set size appears equally often with and without a change, in random order. Squares are spread across the four quadrants of a grey display that scales with the window.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `setSizes` | Numbers of squares (up to 8) | `[3, 4, 5]` |
| `trialsPerCondition` | Trials per block for each set size × same/different | `8` |
| `blocks` | Number of blocks | `4` |
| `breakSeconds` | Rest between blocks (s) | `30` |
| `encodeDuration`, `retentionInterval`, `itiDuration` | Timing (ms) | `250`, `1000`, `1000` |
| `changeColour` | On change trials, use another colour from the same display (`"from-display"`) or a colour not in it (`"new"`) | `"from-display"` |
| `colours` | Colour set | 9 colours |
| `keySame`, `keyDifferent` | Response keys | `"s"`, `"d"` |
| `fullscreen` | Ask for fullscreen at the start | `true` |
| `practiceTrials` | Practice trials with feedback | `6` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const cd = createChangeDetection(jsPsych, SETTINGS);
timeline.push(...cd.timeline);
```

`cd.summary()` returns the results used on the summary screen, including K for each set size.

## Data

The saved CSV has one row per test:

| Column | Meaning |
|---|---|
| `phase`, `block`, `trial` | `practice` or `main`, block number, trial within block |
| `set_size` | Number of squares |
| `change` | `true` if the test square changed colour |
| `test_square` | Which square was tested (1 = first in `colours`) |
| `studied_colour`, `test_colour` | Colour at study and at test |
| `colours`, `positions` | All squares' colours and centres (x,y as % of the display) |
| `response`, `answer` | Key pressed, and `same` or `different` |
| `correct`, `rt` | Accuracy and response time (ms) |

A standard capacity measure is **Cowan's K** = set size × (hit rate − false-alarm rate), where a hit is answering "different" on a change trial and a false alarm is answering "different" on a no-change trial.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `cd.js` is the task itself
- `style.css` controls how the task looks
- `img/instructions.png` is the picture on the instructions screen

## References

Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. *Behavioral and Brain Sciences, 24*, 87–114.

Luck, S. J., & Vogel, E. K. (1997). The capacity of visual working memory for features and conjunctions. *Nature, 390*, 279–281.

Stephen Van Hedger. Updated for jsPsych 8 in December 2026.
