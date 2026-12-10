# Memory Game (Simon)

A sequence memory game based on the classic electronic game "Simon" (Hasbro). Four coloured buttons light up and play a tone, one after another. The participant repeats the sequence by clicking the buttons. Each correct answer replays the sequence with one more step added; the round ends at the first mistake.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/simon/>
- **Takes:** about 5 minutes (3 rounds)
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it. Some browsers block audio from local files; if you hear nothing, run `python -m http.server` in the folder and open <http://localhost:8000>.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `rounds` | Number of rounds | `3` |
| `toneInterval` | Time from one tone's start to the next (ms) | `750` |
| `flashDuration` | How long each button lights up (ms) | `450` |
| `playSoundOnClick` | Play the button's tone when clicked | `true` |
| `soundFolder` | Where the four tones are kept | `"sounds/"` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const simon = createSimon(jsPsych, SETTINGS);
timeline.push(...simon.timeline);
```

`simon.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per answer:

| Column | Meaning |
|---|---|
| `round` | 1, 2, 3, … |
| `sequence_length` | Steps in the sequence |
| `presented` | Colours presented (G = green, R = red, Y = yellow, B = blue), e.g. `GGRB` |
| `answer` | Colours clicked |
| `correct` | `true` if the answer matched exactly |
| `rt` | Time from the response screen appearing to clicking Done (ms) |

A common score is the **longest sequence repeated correctly** in each round (the last correct `sequence_length`), averaged across rounds.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `simon.js` is the task itself
- `style.css` controls how the board looks
- `sounds/` has the four tones

Stephen Van Hedger. First version April 2020; updated for jsPsych 8 in December 2026.
