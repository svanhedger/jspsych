# PANAS (Positive and Negative Affect Schedule)

A 20-item mood questionnaire (Watson, Clark, & Tellegen, 1988). Participants rate 10 positive and 10 negative feeling words from 1 (very slightly or not at all) to 5 (extremely). The positive and negative affect scores are each the sum of their 10 items (10 to 50), scored automatically.

- **Try it:** <https://svanhedger.github.io/jspsych/scripts/panas/>
- **Takes:** about 2 minutes
- **Built with:** jsPsych 8, loaded from a CDN. There is nothing to install.

## Using it

1. Download this folder. On GitHub, use **Code → Download ZIP** on the repository, or copy just this folder.
2. Open `index.html` in a browser to try it.
3. Change the questionnaire in `settings.js`:

| Setting | What it does | Default |
|---|---|---|
| `timeFrame` | The time frame people rate (e.g. `"today"`, `"during the past week"`, `"in general, that is, on the average"`) | `"right now, that is, at the present moment"` |
| `randomizeOrder` | Shuffle the 20 items | `false` |
| `required` | Every item must be answered | `true` |

4. **Saving data:** the demo offers a CSV download to the participant's own computer. For a real study, replace the `save` step in `index.html` with your own method, such as your server, JATOS, Pavlovia or Cognition.run.

### Adding it to your own experiment

```js
const panas = createPANAS(jsPsych, SETTINGS);
timeline.push(...panas.timeline);
```

You can add it more than once (for example, before and after a mood induction); each run records its own row. `panas.summary()` returns the scores from the most recent run.

## Data

The saved CSV has one row per administration:

| Column | Meaning |
|---|---|
| `PANAS_01` … `PANAS_20` | Ratings from 1 to 5, in the standard item order (Interested, Distressed, Excited, …, Afraid) |
| `PANAS_P` | Positive affect: items 1, 3, 5, 9, 10, 12, 14, 16, 17, 19 |
| `PANAS_N` | Negative affect: items 2, 4, 6, 7, 8, 11, 13, 15, 18, 20 |
| `time_frame` | The time frame used |
| `n_missing` | Items left blank (only possible if `required` is `false`) |
| `rt` | Time to complete the questionnaire (ms) |

## Files

- `index.html` runs the questionnaire, then shows the results and save screens
- `settings.js` holds the settings above
- `panas.js` is the questionnaire itself
- `style.css` controls how it looks

## Reference

Watson, D., Clark, L. A., & Tellegen, A. (1988). Development and validation of brief measures of positive and negative affect: The PANAS scales. *Journal of Personality and Social Psychology, 54*(6), 1063–1070.

Stephen Van Hedger. First version November 2021; updated for jsPsych 8 in December 2026.
