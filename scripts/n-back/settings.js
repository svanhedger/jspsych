/* =====================================================================
   AUDITORY N-BACK: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  sounds: "letters",       // "letters", "cats", "chords" (Bohlen-Pierce) or "tones"

  // FIXED or ADAPTIVE levels of n
  adaptive: false,         // false: run the levels listed in `levels`, in order
                           // true: start at `startN` and move n up or down after each run
  levels: [1, 2, 2, 2, 3, 3, 3], // fixed mode: one run per entry (here 1 run of 1-back, 3 of 2-back, 3 of 3-back)
  startN: 1,               // adaptive mode: n for the first run
  adaptiveRuns: 10,        // adaptive mode: how many runs
  stepUpAt: 5,             // adaptive mode: hits minus false alarms needed to go UP a level
  stepDownBelow: 2,        // adaptive mode: go DOWN a level if hits minus false alarms is below this

  targetsPerRun: 10,       // matches (the participant should press SPACE)
  nonTargetsPerRun: 20,    // non-matches
  timeBetweenSounds: 2500, // ms from the start of one sound to the start of the next
  responseKey: " ",        // key for "match" (" " is the spacebar)
};
