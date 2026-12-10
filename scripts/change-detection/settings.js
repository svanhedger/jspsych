/* =====================================================================
   CHANGE DETECTION: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  setSizes: [3, 4, 5],     // how many squares can appear on a trial (up to 8)
  trialsPerCondition: 8,   // per block, for each set size x (same, different)
  blocks: 4,               // number of blocks (48 trials each with the defaults)
  breakSeconds: 30,        // rest between blocks (s); 0 = no break

  encodeDuration: 250,     // how long the squares are shown (ms)
  retentionInterval: 1000, // blank delay before the test square (ms)
  itiDuration: 1000,       // fixation dot before each trial (ms)

  // Colour of the test square on "different" trials:
  // "from-display" = the colour of another square from the same display
  // "new"          = a colour that was not in the display
  changeColour: "from-display",

  colours: ["black", "white", "yellow", "cyan", "limegreen", "magenta", "blue", "red", "orange"],
  keySame: "s",            // key for "same colour"
  keyDifferent: "d",       // key for "different colour"
  fullscreen: true,        // ask to switch to fullscreen at the start
  practiceTrials: 6,       // practice trials with feedback before block 1 (0 = none)
};
