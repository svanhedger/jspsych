# jsPsych scripts

Free jsPsych 8 scripts for web-based behavioural testing, with an index page at <https://svanhedger.github.io/jspsych/>.

## Layout

- `scripts/<name>/` — one folder per task. Each has `index.html` (runs the task, results summary, CSV save), `settings.js` (options), the task file, `style.css` and a `README.md`. jsPsych is loaded from a CDN, so each folder runs on its own.
- `scripts/1100E`, `2115A`, `3760F`, `4880E` — course materials, served as they are.
- `src/` — the index page (Eleventy). The list of scripts and their descriptions are in `src/_data/scripts.yml`.
- `.github/workflows/pages.yml` — builds the site and publishes it to GitHub Pages on every push to `master`. Pull requests are built but not published.

## Adding a script

1. Add its folder under `scripts/` (copying an existing script, such as `forward-digit-span`, is the easiest start).
2. Add an entry to `src/_data/scripts.yml` with its title, folder, minutes and description.
3. Push. The build fails with a clear message if a listed folder is missing `index.html` or `README.md`.

To preview locally: `npm install`, then `npx @11ty/eleventy --serve` and open <http://localhost:8080/jspsych/>.
