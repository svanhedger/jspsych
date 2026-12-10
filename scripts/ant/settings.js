/* =====================================================================
   ATTENTION NETWORK TEST: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  practiceTrials: 24,      // practice trials with feedback (0 = no practice)
  blocks: 3,               // number of test blocks
  repeatsPerBlock: 2,      // each block has 48 trial types x this number (2 = 96 trials)

  cueDuration: 100,        // cue (ms)
  cueTargetInterval: 400,  // fixation between cue and target (ms)
  targetDuration: 1700,    // how long the arrows stay up / time to respond (ms)
  itiMin: 600,             // fixation after each trial: random between itiMin
  itiMax: 3200,            // and itiMax (ms)

  imageHeight: 500,        // display height in pixels (shrinks to fit small windows)
  fullscreen: true,        // ask to switch to fullscreen at the start
};
