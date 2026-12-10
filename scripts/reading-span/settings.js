/* =====================================================================
   READING SPAN: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   The sentences themselves are in sentences.js.
   ===================================================================== */

const SETTINGS = {
  setSizes: [3, 4, 5, 6, 7], // letters per set in the main task
  setsPerSize: 3,            // how many sets of each size (shown in random order)

  letterPractice: true,      // practice remembering letters on their own
  sentencePractice: true,    // practice judging sentences on their own
  combinedPractice: true,    // practice doing both together

  // How long participants may spend reading each sentence in the combined
  // practice and main task. "calibrated" = their mean reading time in the
  // sentence practice + 2.5 SD (the standard automated procedure).
  // Or give a fixed time in ms, e.g. 10000. Without the sentence practice,
  // "calibrated" falls back to 10000.
  sentenceTimeLimit: "calibrated",

  letterDuration: 1000,      // how long each letter is shown (ms)
  accuracyTarget: 85,        // sentence accuracy participants should stay above (%)
  showSentenceAccuracy: true // show running sentence accuracy on the feedback screens
};
