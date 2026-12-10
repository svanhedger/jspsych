/* =====================================================================
   SIMON MEMORY GAME: TASK
   A sequence memory game based on the classic electronic game "Simon"
   (Hasbro). Four coloured buttons light up and play a tone in a sequence.
   The participant repeats the sequence by clicking the buttons. Each
   correct answer adds one more step; the round ends at the first mistake.

   createSimon(jsPsych, SETTINGS) returns a timeline you can push onto
   your own experiment, and a summary() function.

   Thanks to freeCodeCamp.org, whose Simon board CSS inspired the
   original version.
   Stephen Van Hedger. First version April 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createSimon(jsPsych, S) {
  const COLOURS = ["green", "red", "yellow", "blue"];
  const LETTER = { green: "G", red: "R", yellow: "Y", blue: "B" };
  const sound = (c) => `${S.soundFolder}${c}.wav`;

  // State that changes as the task runs
  let round = 0;
  let sequence = [];   // colours in the current sequence
  let response = [];   // colours the participant has clicked
  let lastCorrect = false;

  // One <audio> element per colour, reused (the files are preloaded)
  const players = {};
  function play(c) {
    if (!players[c]) players[c] = new Audio(sound(c));
    const a = players[c];
    a.currentTime = 0;
    a.play().catch(() => {});
  }
  function flash(c, ms) {
    const pad = document.querySelector(`.sm-${c}`);
    if (!pad) return;
    pad.classList.add("lit");
    jsPsych.pluginAPI.setTimeout(() => pad.classList.remove("lit"), ms);
  }

  const board = (clickable, centre) => `<div class="sm-board${clickable ? " clickable" : ""}">
      ${COLOURS.map((c) => `<button type="button" class="sm-pad sm-${c}" data-colour="${c}" aria-label="${c}" ${clickable ? "" : "tabindex=-1"}></button>`).join("")}
      <div class="sm-centre">${centre}</div></div>`;

  const preload = { type: jsPsychPreload, audio: COLOURS.map(sound) };

  const welcome = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="sm-text">
      <h1>Memory game</h1>
      <p>This game tests your memory for sequences. It is based on the classic electronic game "Simon".</p>
      <p>Each round starts with one of the four coloured buttons lighting up and playing a sound.
      Repeat it by clicking the same button, then click <b>Done</b>.</p>
      <p>If you are right, the same sequence plays again with one more step added. Keep going as long as you can.
      The round ends at your first mistake.</p>
      <p>You will play ${S.rounds} round${S.rounds > 1 ? "s" : ""}. Please turn your sound on.</p></div>`,
    choices: ["Begin"],
  };

  const getReady = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => board(false, `<span>Round<b>${round + 1}</b></span>`),
    choices: "NO_KEYS",
    trial_duration: 1200,
    on_start: () => {
      round += 1;
      sequence = [];
    },
  };

  const present = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => board(false, "<span>Watch and<br>listen</span>"),
    choices: "NO_KEYS",
    on_start: (trial) => {
      sequence.push(jsPsych.randomization.sampleWithoutReplacement(COLOURS, 1)[0]);
      trial.trial_duration = 600 + sequence.length * S.toneInterval + 300;
    },
    on_load: () => {
      sequence.forEach((c, i) => jsPsych.pluginAPI.setTimeout(() => { flash(c, S.flashDuration); play(c); }, 600 + i * S.toneInterval));
    },
    data: { task: "simon-present" },
  };

  const respond = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => board(true, "<span>Your<br>turn</span>") +
      `<p class="sm-status" aria-live="polite"></p>
       <div class="sm-actions"><button type="button" class="sm-clear">Start over</button></div>
       <p class="sm-hint">Click the buttons in order, then press <b>Enter</b> or click <b>Done</b>.</p>`,
    choices: ["Done"],
    on_start: () => { response = []; },
    on_load: () => {
      const status = document.querySelector(".sm-status");
      const show = () => { status.textContent = response.length ? `${response.length} of ${sequence.length} clicked` : ""; };
      document.querySelectorAll(".sm-board .sm-pad").forEach((p) => p.addEventListener("click", () => {
        const c = p.dataset.colour;
        response.push(c);
        flash(c, 200);
        if (S.playSoundOnClick) play(c);
        show();
      }));
      document.querySelector(".sm-clear").addEventListener("click", () => { response = []; show(); });
      // stop listening once this screen is gone (e.g. after clicking the button)
      const here = document.querySelector("#jspsych-html-button-response-btngroup");
      const onKey = (e) => {
        if (!here.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.key === "Enter") { document.removeEventListener("keydown", onKey); document.querySelector("#jspsych-html-button-response-btngroup button").click(); }
      };
      document.addEventListener("keydown", onKey);
    },
    on_finish: (data) => {
      lastCorrect = response.join() === sequence.join();
      Object.assign(data, {
        task: "simon-response",
        round,
        sequence_length: sequence.length,
        presented: sequence.map((c) => LETTER[c]).join(""),
        answer: response.map((c) => LETTER[c]).join(""),
        correct: lastCorrect,
      });
    },
  };

  const feedback = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => lastCorrect
      ? `<p class="sm-correct">Correct!</p><p>Next: ${sequence.length + 1} steps.</p>`
      : `<p class="sm-incorrect">Not quite</p>
         <p>You correctly repeated ${sequence.length - 1} step${sequence.length - 1 === 1 ? "" : "s"} this round.</p>
         <p><i>Round ${round} of ${S.rounds} complete</i></p>`,
    choices: () => [lastCorrect ? "Next" : "Continue"],
  };

  const oneRound = {
    timeline: [getReady, { timeline: [present, respond, feedback], loop_function: () => lastCorrect }],
  };

  const finished = {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<p class="sm-text">That\'s the end of the memory game. Thanks for playing!</p>',
    choices: ["Continue"],
  };

  // Results for the summary screen
  function summary() {
    const trials = jsPsych.data.get().filter({ task: "simon-response" });
    const rounds = [];
    for (let r = 1; r <= round; r++) {
      const t = trials.filter({ round: r });
      const ok = t.filter({ correct: true });
      rounds.push({
        round: r,
        longest: ok.count() ? ok.select("sequence_length").max() : 0,
        // time per click on correct answers: a rough measure of response speed
        msPerStep: ok.count() ? Math.round(ok.values().reduce((a, x) => a + x.rt / x.sequence_length, 0) / ok.count()) : null,
      });
    }
    const longest = rounds.map((r) => r.longest);
    return {
      rounds,
      best: longest.length ? Math.max(...longest) : 0,
      mean: longest.length ? longest.reduce((a, b) => a + b, 0) / longest.length : 0,
    };
  }

  const timeline = [preload, welcome];
  for (let i = 0; i < S.rounds; i++) timeline.push(oneRound);
  timeline.push(finished);
  return { timeline, summary };
}
