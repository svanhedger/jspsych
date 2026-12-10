/* =====================================================================
   BACKWARD DIGIT SPAN: TASK
   Adaptive backward digit span (1:2 staircase). On each trial the
   participant hears or sees a string of digits, then clicks them back
   in REVERSE order. A correct answer adds one digit to the next trial;
   two wrong answers in a row take one away.

   createBackwardDigitSpan(jsPsych, SETTINGS) returns a timeline you can
   push onto your own experiment, and a summary() function.
   Stephen Van Hedger. First version April 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createBackwardDigitSpan(jsPsych, S) {
  const auditory = S.modality === "auditory";
  const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  const audioFile = (d) => `${S.soundFolder}${WORDS[d]}.wav`;

  jsPsych.data.addProperties({ bds_modality: S.modality });

  // State that changes as the task runs
  let trialNum = 0;
  let span = S.startingSpan;
  let digits = [];      // digits for the current trial
  let position = 0;     // which digit is being presented
  let response = [];    // digits the participant has clicked
  let recentResults = []; // results since the span last changed (for the staircase)

  // Random digits for a trial (each digit used once before any repeats)
  function newDigitList(length) {
    let pool = [];
    while (pool.length < length) pool = pool.concat(jsPsych.randomization.shuffle(DIGITS));
    return pool.slice(0, length);
  }

  // 1:2 staircase: up after one correct, down after two incorrect in a row
  function updateSpan(correct) {
    recentResults.push(correct);
    if (correct) {
      span += 1;
      recentResults = [];
    } else if (recentResults.length === 2) {
      span = Math.max(1, span - 1);
      recentResults = [];
    }
  }

  const example = auditory
    ? 'if you heard <b>one</b>, <b>two</b>, <b>three</b>, you would click <b>3</b>, <b>2</b>, <b>1</b>'
    : 'if you saw <b>1</b>, <b>2</b>, <b>3</b>, you would click <b>3</b>, <b>2</b>, <b>1</b>';

  const welcome = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="bds-text">
      <h1>Digit span</h1>
      <p>On each trial you will ${auditory ? "hear" : "see"} a sequence of digits.
      Then you will click the digits <b>in reverse order</b>, starting with the last one.
      For example, ${example}.</p>
      <p>Please do the task in your head, without writing anything down.</p>
      <p>There are ${S.totalTrials} trials. The task takes about 10 minutes.</p></div>`,
    choices: ["Continue"],
  };

  const preload = {
    type: jsPsychPreload,
    audio: auditory ? DIGITS.map(audioFile).concat(S.soundCheck ? [S.soundFolder + "volumetest.mp3"] : []) : [],
  };

  const soundCheck = {
    timeline: [{
      type: jsPsychAudioButtonResponse,
      stimulus: S.soundFolder + "volumetest.mp3",
      prompt: '<p class="bds-text">You should hear a sound now. Adjust your volume to a comfortable level.</p>',
      choices: ["Play it again", "I can hear it"],
      response_allowed_while_playing: true,
      data: { task: "bds-soundcheck" },
    }],
    loop_function: (data) => data.values()[0].response === 0,
    conditional_function: () => auditory && S.soundCheck,
  };

  const getReady = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<p class="bds-text">Trial ${trialNum + 1} of ${S.totalTrials}</p>`,
    choices: ["Begin"],
    post_trial_gap: 500,
    on_finish: () => {
      trialNum += 1;
      digits = newDigitList(span);
      position = 0;
      response = [];
    },
  };

  const showDigit = auditory
    ? {
        type: jsPsychAudioKeyboardResponse,
        stimulus: () => audioFile(digits[position]),
        choices: "NO_KEYS",
        trial_ends_after_audio: true,
        post_trial_gap: S.gapBetweenDigits,
        data: { task: "bds-digit" },
        on_finish: () => { position += 1; },
      }
    : {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: () => `<p class="bds-digit">${digits[position]}</p>`,
        choices: "NO_KEYS",
        trial_duration: S.digitDuration,
        post_trial_gap: S.gapBetweenDigits,
        data: { task: "bds-digit" },
        on_finish: () => { position += 1; },
      };

  const presentDigits = {
    timeline: [showDigit],
    loop_function: () => position < digits.length,
  };

  const keypad = `<div class="bds-keypad">
      <p>What were the digits, <b>in reverse order</b>?</p>
      <div class="bds-keys">${DIGITS.map((d) => `<button type="button" class="bds-key" data-digit="${d}">${d}</button>`).join("")}</div>
      <p class="bds-answer" aria-live="polite">&nbsp;</p>
      <div class="bds-actions"><button type="button" class="bds-clear">Clear</button></div>
      <p class="bds-hint">Press <b>Enter</b> or click <b>Done</b> to submit.</p>
    </div>`;

  const respond = {
    type: jsPsychHtmlButtonResponse,
    stimulus: keypad,
    choices: ["Done"],
    on_load: () => {
      const answer = document.querySelector(".bds-answer");
      const show = () => { answer.innerHTML = response.length ? response.join(" ") : "&nbsp;"; };
      document.querySelectorAll(".bds-key").forEach((b) =>
        b.addEventListener("click", () => { response.push(Number(b.dataset.digit)); show(); }));
      document.querySelector(".bds-clear").addEventListener("click", () => { response = []; show(); });
      // Enter submits, like the Done button
      // stop listening once this screen is gone (e.g. after clicking the button)
      const here = document.querySelector("#jspsych-html-button-response-btngroup");
      const onKey = (e) => {
        if (!here.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.key === "Enter") { document.removeEventListener("keydown", onKey); document.querySelector("#jspsych-html-button-response-btngroup button").click(); }
      };
      document.addEventListener("keydown", onKey);
    },
    on_finish: (data) => {
      const target = digits.slice().reverse();
      const correct = JSON.stringify(response) === JSON.stringify(target);
      data.task = "bds-response";
      data.trial_number = trialNum;
      data.span = span;
      data.presented = digits.join("");
      data.target = target.join("");
      data.answer = response.join("");
      data.correct = correct;
      updateSpan(correct);
    },
  };

  const trialLoop = {
    timeline: [getReady, presentDigits, respond],
    loop_function: () => trialNum < S.totalTrials,
  };

  const finished = {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<p class="bds-text">That\'s the end of the digit span task. Thank you!</p>',
    choices: ["Continue"],
  };

  // Results for the summary screen
  function summary() {
    const trials = jsPsych.data.get().filter({ task: "bds-response" });
    const correctTrials = trials.filter({ correct: true });
    const n = trials.count();
    return {
      trials: n,
      correct: correctTrials.count(),
      longestCorrect: correctTrials.count() ? correctTrials.select("span").max() : 0,
      meanSpan: n ? trials.select("span").mean() : 0,
    };
  }

  return {
    timeline: [preload, welcome, soundCheck, trialLoop, finished],
    summary,
  };
}
