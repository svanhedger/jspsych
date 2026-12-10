/* =====================================================================
   PITCH ADJUSTMENT: SETTINGS
   Change these values to adapt the task. Everything else can stay as is.
   ===================================================================== */

const SETTINGS = {
  quickAssessment: true,   // true = 32 trials (each target/start pair once); false = 64 (twice)
  practiceTrials: 2,       // practice trials before the main task

  // The tone continuum: 34 sine tones from D4 (294 Hz) to C#5 (554 Hz),
  // each one third of a semitone (33.3 cents) above the last.
  toneFolder: "tones/",
  numberOfTones: 34,
  stepCents: 33.3,
  targets: [13, 16, 19, 22],           // target tones (F#4, G4, G#4, A4)
  startsBelow: [1, 4, 7, 10],          // starting tones below the targets
  startsAbove: [25, 28, 31, 34],       // starting tones above the targets

  noise: "noise/pinknoise.wav",
  noiseOnset: 500,          // the noise mask starts this long after the target starts (ms)
  lockAfterTarget: 2000,    // the controls unlock this long after the target starts (ms)
};
