# Attention Network Test (ANT)

The ANT (Fan et al., 2002; this version follows Berman et al., 2008) combines warning cues with a flanker task to measure three attention networks. On each trial, a row of arrows appears above or below a central +, and the participant presses the arrow key that matches the **middle** arrow. Before the arrows, one or two asterisks may flash.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/ant/>
- **Takes:** about 20 minutes (24 practice trials, then 3 blocks of 96)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## How it works

Each trial: cue (100 ms), fixation (400 ms), arrows until a response (up to 1700 ms), then fixation for the rest of the response window plus a random 600 to 3200 ms. There are 48 trial types: 4 cues (none, centre, double, spatial) × 3 flanker types (congruent, incongruent, single arrow) × 2 directions × 2 locations. Each block shows every type twice in random order. Practice trials give feedback.

The three network scores use mean response time on correct trials:

- **Alerting** = no cue − double cue
- **Orienting** = centre cue − spatial cue
- **Conflict (executive)** = incongruent − congruent

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `practiceTrials` | Practice trials with feedback | `24` |
| `blocks` | Test blocks | `3` |
| `repeatsPerBlock` | Repeats of the 48 trial types per block | `2` |
| `cueDuration`, `cueTargetInterval`, `targetDuration` | Timing (ms) | `100`, `400`, `1700` |
| `itiMin`, `itiMax` | Range of the random fixation after each trial (ms) | `600`, `3200` |
| `imageHeight` | Display height (px), shrinks to fit small windows | `500` |
| `fullscreen` | Ask for fullscreen at the start | `true` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const ant = createANT(jsPsych, SETTINGS);
timeline.push(...ant.timeline);
```

`ant.summary()` returns the network scores and the RT and accuracy by cue and flanker type.

## Data

The saved CSV has one row per trial:

| Column | Meaning |
|---|---|
| `phase`, `block` | `practice` or `main`, and block number |
| `cue` | `none`, `centre`, `double` or `spatial` |
| `flanker` | `congruent`, `incongruent` or `neutral` (single arrow) |
| `direction`, `location` | Middle arrow direction (`left`/`right`) and position (`top`/`bottom`) |
| `correct_key`, `response` | Correct key and key pressed (empty if no response in time) |
| `correct`, `rt` | Accuracy and response time (ms) |

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `ant.js` is the task itself
- `style.css` controls how the task looks
- `img/` has the cue and arrow pictures

## References

Berman, M. G., Jonides, J., & Kaplan, S. (2008). The cognitive benefits of interacting with nature. *Psychological Science, 19*, 1207–1212.


Fan, J., McCandliss, B. D., Sommer, T., Raz, A., & Posner, M. I. (2002). Testing the efficiency and independence of attentional networks. *Journal of Cognitive Neuroscience, 14*, 340–347.

Stephen Van Hedger. Updated for jsPsych 8 in December 2026.
