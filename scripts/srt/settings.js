/* =====================================================================
   SENTENCE REPETITION TEST: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  // Spelling tolerance when scoring words: 0 = exact match only (as in
  // the original version); 1 = also accept one wrong, missing or extra
  // letter in words of 4 or more letters.
  spellingTolerance: 0,
  stopAfterMisses: 0,    // end early after this many sentences in a row with errors (0 = always do all 22)
  soundFolder: "sounds/",
};
