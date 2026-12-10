# Matrix Reasoning

A matrix reasoning task similar to Raven's Progressive Matrices, meant to assess fluid intelligence. Each item is a 3 × 3 pattern with the lower-right piece missing, and the participant picks the piece that completes it from 8 options. The items are "List 1" from the Sandia matrices (Matzen et al., 2010).

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/matrix-reasoning/>
- **Takes:** the full form usually takes 45 to 60 minutes; the short form about half that
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it.
3. Change the task in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `shortForm` | `true` = 21 items (every other item), `false` = all 42. The short form has not been psychometrically assessed. | `true` |
| `timeLimitMinutes` | The task ends after this many minutes (`0` = no limit) | `60` |
| `showTimer` | Show the time left in the corner | `true` |

4. The items, their correct answers and their types are listed in `items.js`.
5. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const matrices = createMatrixReasoning(jsPsych, SETTINGS, MATRIX_ITEMS);
timeline.push(...matrices.timeline);
```

`matrices.summary()` returns the results used on the summary screen.

## Data

The saved CSV has one row per item shown:

| Column | Meaning |
|---|---|
| `item`, `item_number` | Item name (MAT-01 to MAT-42) and its position in this session |
| `item_type` | `1-relation`, `2-relation`, `3-relation` or `logic` |
| `correct_option`, `chosen_option` | Correct option and the option chosen (1 to 8) |
| `correct` | `true` if the chosen option was correct |
| `rt` | Time spent on the item (ms) |
| `timed_out` | `true` for the item on screen when time ran out (not scored) |

The usual score is the number correct.

## Files

- `index.html` runs the task, then shows the results and save screens
- `settings.js` holds the settings above
- `items.js` lists the items and answers
- `matrices.js` is the task itself
- `style.css` controls how the task looks
- `one/`, `two/`, `three/` and `logic/` hold the item pictures

## Reference

Matzen, L. E., Benz, Z. O., Dixon, K. R., Posey, J., Kroger, J. K., & Speed, A. E. (2010). Recreating Raven's: Software for systematically generating large numbers of Raven-like matrix problems with normed properties. *Behavior Research Methods, 42*, 525–541. https://doi.org/10.3758/BRM.42.2.525

Stephen Van Hedger. First version June 2020; updated for jsPsych 8 in December 2026.
