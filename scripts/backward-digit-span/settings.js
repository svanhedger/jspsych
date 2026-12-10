/* =====================================================================
   BACKWARD DIGIT SPAN: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  modality: "auditory",   // "auditory" (spoken digits) or "visual" (digits on screen)
  totalTrials: 12,        // number of trials
  startingSpan: 3,        // how many digits on the first trial
  digitDuration: 500,     // visual only: how long each digit is shown (ms)
  gapBetweenDigits: 250,  // pause between digits (ms)
  soundCheck: true,       // auditory only: play a test sound before the task
  soundFolder: "digits/", // where the spoken digits are kept
};
