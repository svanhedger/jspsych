# Auditory N-Back

A working memory task. The participant hears a stream of sounds and presses the spacebar whenever the current sound matches the one **n** positions back. The task can follow a fixed set of levels (1-back, 2-back, 3-back, …) or adapt the level to performance.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/n-back/>
- **Takes:** about 15 minutes with the default settings (7 runs of about 75 seconds)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

Each run starts with *n* unscored "lead-in" sounds, followed by 10 matches (targets) and 20 non-matches in random order. A new sound starts every 2.5 seconds.

- **Fixed mode** (default) runs the levels listed in `levels`: one 1-back run, then three 2-back and three 3-back runs.
- **Adaptive mode** (`adaptive: true`) starts at `startN`. After each run, *hits minus false alarms* decides the next level: at least 5 goes up one level, below 2 goes down one level (never below 1-back), and anything in between stays at the same level.

Four sound sets are included: spoken **letters**, **cats** (cat vocalizations), **chords** (novel chords from the Bohlen-Pierce scale) and **tones** (musical notes).

## Using it

1. Download this folder (on GitHub: **Code → Download ZIP**, or copy just this folder).
2. Serve it from a web server rather than double-clicking `index.html`, because browsers block audio loading from local files. For example, run `python -m http.server` in the folder, then open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `sounds` | `"letters"`, `"cats"`, `"chords"` or `"tones"` | `"letters"` |
| `adaptive` | `false` = fixed levels, `true` = adaptive | `false` |
| `levels` | Fixed mode: one run per entry, in order | `[1, 2, 2, 2, 3, 3, 3]` |
| `startN` | Adaptive mode: level of the first run | `1` |
| `adaptiveRuns` | Adaptive mode: number of runs | `10` |
| `stepUpAt` | Adaptive mode: hits − false alarms needed to go up | `5` |
| `stepDownBelow` | Adaptive mode: go down if hits − false alarms is below this | `2` |
| `targetsPerRun` | Matches per run | `10` |
| `nonTargetsPerRun` | Non-matches per run | `20` |
| `timeBetweenSounds` | Time from one sound to the next (ms) | `2500` |
| `responseKey` | Key for "match" (`" "` is the spacebar) | `" "` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

To add the task to your own experiment:

```js
const task = createNBack(jsPsych, SETTINGS);
timeline.push(...task.timeline);
```

## Data

The CSV has one row per sound (`task` = `nback-item`) and one row per run (`task` = `nback-run`).

**Sound rows**

| Column | Meaning |
|---|---|
| `run`, `n`, `position` | Run number, level of n, and position in the run |
| `sound` | File played |
| `item_type` | `target` (a match), `nontarget`, or `lead-in` (the first n sounds, which are not scored) |
| `responded` | Whether the key was pressed |
| `hit` | Targets only: `true` if the participant pressed the key |
| `false_alarm` | Non-targets only: `true` if the participant pressed the key |
| `rt` | Response time from the start of the sound (ms) |

**Run rows:** `hits`, `false_alarms`, `hit_rate`, `false_alarm_rate`, and `level_change` (adaptive mode: +1, 0 or −1).

A common summary is the hit rate and false-alarm rate at each level, or d′ computed from them.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `nback.js` is the task itself
- `style.css` controls how the task looks
- `letters/`, `cats/`, `chords/`, `tones/` have the sound sets (8 sounds each)

Stephen Van Hedger. First version April 2020, adaptive version 2021; updated for jsPsych 8 in December 2026.
