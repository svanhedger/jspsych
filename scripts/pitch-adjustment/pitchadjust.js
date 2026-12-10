/* =====================================================================
   PITCH ADJUSTMENT: TASK
   An auditory working memory task. On each trial the participant plays
   a brief target tone, which is masked by noise and cannot be replayed.
   They then adjust a starting tone (higher or lower than the target)
   with up and down buttons until it matches their memory of the target.
   Any continuum of sounds can be used (see settings.js).

   createPitchAdjustment(jsPsych, SETTINGS) returns a timeline you can
   push onto your own experiment, and a summary() function.

   References:
   Van Hedger, S. C., Heald, S. L. M., Koch, R., & Nusbaum, H. C. (2015).
     Auditory working memory predicts individual differences in absolute
     pitch learning. Cognition, 140, 95-110.
   Heald, S. L. M., Van Hedger, S. C., & Nusbaum, H. C. (2014). Auditory
     category knowledge in experts and novices. Frontiers in Neuroscience.
     https://doi.org/10.3389/fnins.2014.00260
   Stephen Van Hedger. First version April 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createPitchAdjustment(jsPsych, S) {
  const tone = (step) => `${S.toneFolder}${String(step).padStart(2, "0")}.wav`;
  const v = (name) => jsPsych.evaluateTimelineVariable(name);

  // All target/start pairs
  const pairs = [];
  for (const target of S.targets)
    for (const start of [...S.startsBelow, ...S.startsAbove])
      pairs.push({ target, start });
  const mainTrials = jsPsych.randomization.repeat(pairs, S.quickAssessment ? 1 : 2);
  const practiceTrials = jsPsych.randomization.sampleWithReplacement(pairs, S.practiceTrials);

  let phase = "practice";
  let trialNum = 0;
  let position, targetPlayed, unlocked, moves, replays;

  // Reused <audio> players (the files are preloaded)
  const players = {};
  function play(src) {
    if (!players[src]) players[src] = new Audio(src);
    Object.values(players).forEach((p) => { p.pause(); });
    const a = players[src];
    a.currentTime = 0;
    a.play().catch(() => {});
  }

  const preload = { type: jsPsychPreload, audio: [...Array(S.numberOfTones).keys()].map((i) => tone(i + 1)).concat([S.noise]) };

  const K = (k) => `<kbd>${k}</kbd>`;
  const instructions = {
    type: jsPsychInstructions,
    pages: [
      `<div class="pa-text"><h1>Tone matching</h1>
        <p>We are interested in how well you can recreate a briefly presented tone. Please use headphones if you can,
        and set your volume to a comfortable level.</p></div>`,
      `<div class="pa-text"><p>On each trial, click <b>T</b> to play the <b>target tone</b>. Listen carefully: it is followed
        straight away by a burst of noise, and you cannot play it again.</p>
        <p>Then click <b>S</b> to hear the <b>starting tone</b>. Use the ${K("&uarr;")} and ${K("&darr;")} buttons to move it
        higher or lower until it matches the target tone. Each step plays the new tone. Click <b>S</b> at any time to hear
        where you are now.</p>
        <p>When you think you have matched the target, click <b>Done</b> (or press ${K("Enter")}).</p>
        <p>You can also use the keyboard: ${K("&uarr;")} ${K("&darr;")} to move and ${K("S")} to replay.</p></div>`,
    ],
    show_clickable_nav: true,
    button_label_next: "Continue",
    button_label_previous: "Back",
  };

  const ready = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<p class="pa-text" style="text-align:center">${phase === "practice" ? "Practice trial" : "Trial"} ${trialNum + 1} of
      ${phase === "practice" ? practiceTrials.length : mainTrials.length}</p>`,
    choices: ["Begin"],
    post_trial_gap: 250,
  };

  const adjust = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<div class="pa-panel">
        <div class="pa-col"><span class="pa-label">Target tone (plays once)</span>
          <button type="button" class="pa-btn target" id="pa-target" aria-label="Play target tone">T</button></div>
        <div class="pa-col">
          <button type="button" class="pa-btn small" id="pa-up" aria-label="Higher" disabled>&uarr;</button>
          <button type="button" class="pa-btn" id="pa-current" aria-label="Play current tone" disabled>S</button>
          <button type="button" class="pa-btn small" id="pa-down" aria-label="Lower" disabled>&darr;</button></div>
      </div>
      <p class="pa-status" aria-live="polite">Click T to play the target tone.</p>`,
    choices: ["Done"],
    on_start: () => {
      position = v("trial").start;
      targetPlayed = false;
      unlocked = false;
      moves = [];
      replays = 0;
    },
    on_load: () => {
      const $ = (id) => document.getElementById(id);
      const done = document.querySelector("#jspsych-html-button-response-btngroup button");
      const status = document.querySelector(".pa-status");
      done.disabled = true;
      const step = (d) => {
        if (!unlocked) return;
        position = Math.min(S.numberOfTones, Math.max(1, position + d));
        moves.push(d > 0 ? "+" : "-");
        play(tone(position));
      };
      const replay = () => { if (!unlocked) return; replays++; play(tone(position)); };
      $("pa-target").addEventListener("click", () => {
        if (targetPlayed) return;
        targetPlayed = true;
        $("pa-target").disabled = true;
        status.textContent = "Listen…";
        play(tone(v("trial").target));
        jsPsych.pluginAPI.setTimeout(() => play(S.noise), S.noiseOnset);
        jsPsych.pluginAPI.setTimeout(() => {
          unlocked = true;
          ["pa-up", "pa-current", "pa-down"].forEach((id) => { $(id).disabled = false; });
          done.disabled = false;
          status.textContent = "Now click S, then move the starting tone to match the target.";
        }, S.lockAfterTarget);
      });
      $("pa-up").addEventListener("click", () => step(1));
      $("pa-down").addEventListener("click", () => step(-1));
      $("pa-current").addEventListener("click", replay);
      // stop listening once this screen is gone (e.g. after clicking the button)
      const here = document.querySelector("#jspsych-html-button-response-btngroup");
      const onKey = (e) => {
        if (!here.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.key === "ArrowUp") { e.preventDefault(); step(1); }
        else if (e.key === "ArrowDown") { e.preventDefault(); step(-1); }
        else if (e.key === "s" || e.key === "S") replay();
        else if (e.key === "Enter" && unlocked) { document.removeEventListener("keydown", onKey); done.click(); }
      };
      document.addEventListener("keydown", onKey);
    },
    on_finish: (data) => {
      const t = v("trial");
      trialNum += 1;
      Object.values(players).forEach((p) => p.pause());
      const error = position - t.target;
      Object.assign(data, {
        task: "pa-response",
        phase,
        trial: trialNum,
        target_step: t.target,
        start_step: t.start,
        start_side: t.start < t.target ? "below" : "above",
        start_distance: Math.abs(t.start - t.target),
        final_step: position,
        signed_error: error,
        abs_error: Math.abs(error),
        abs_error_cents: Math.round(Math.abs(error) * S.stepCents),
        n_moves: moves.length,
        n_replays: replays,
        moves: moves.join(""),
      });
    },
  };

  const timeline = [preload, instructions];
  if (practiceTrials.length) {
    timeline.push({ timeline: [ready, adjust], timeline_variables: practiceTrials.map((trial) => ({ trial })) });
  }
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `<p class="pa-text">${practiceTrials.length ? "That's the end of the practice. " : ""}The main task has ${mainTrials.length} trials.</p>`,
    choices: ["Begin the main task"],
    on_finish: () => { phase = "main"; trialNum = 0; },
  });
  timeline.push({ timeline: [ready, adjust], timeline_variables: mainTrials.map((trial) => ({ trial })) });
  timeline.push({ type: jsPsychHtmlButtonResponse, stimulus: '<p class="pa-text">That\'s the end of the tone matching task. Thank you!</p>', choices: ["Continue"] });

  // Results for the summary screen
  function summary() {
    const all = jsPsych.data.get().filter({ task: "pa-response", phase: "main" });
    const stats = (d) => ({
      trials: d.count(),
      absError: d.count() ? d.select("abs_error").mean() : NaN,
      signedError: d.count() ? d.select("signed_error").mean() : NaN,
      exact: d.filter({ abs_error: 0 }).count(),
    });
    return {
      ...stats(all),
      stepCents: S.stepCents,
      bySide: ["below", "above"].map((side) => ({ side, ...stats(all.filter({ start_side: side })) })),
    };
  }

  return { timeline, summary };
}
