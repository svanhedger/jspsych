/* =====================================================================
   ATTENTION NETWORK TEST: TASK
   The ANT (Fan, McCandliss, Sommer, Raz, & Posner, 2002) combines cues
   with a flanker task to measure three attention networks:
     alerting  = RT(no cue)      - RT(double cue)
     orienting = RT(centre cue)  - RT(spatial cue)
     conflict  = RT(incongruent) - RT(congruent)
   Participants press the arrow key matching the middle arrow.

   createANT(jsPsych, SETTINGS) returns a timeline you can push onto
   your own experiment, and a summary() function.
   Stephen Van Hedger. First version 2021; jsPsych 8 version 2026.
   ===================================================================== */

function createANT(jsPsych, S) {
  const CUES = { none: "fixation", centre: "center-cue", double: "both-cue" }; // spatial cues use top-cue / bottom-cue
  const FLANKER_FILE = { congruent: "congruent", incongruent: "incongruent", neutral: "noflank" };
  const img = (name) => `img/${name}.jpg`;

  // The 48 trial types: 4 cues x 3 flankers x 2 directions x 2 locations
  const TYPES = [];
  for (const cue of ["none", "centre", "double", "spatial"])
    for (const flanker of ["congruent", "incongruent", "neutral"])
      for (const direction of ["left", "right"])
        for (const location of ["top", "bottom"])
          TYPES.push({ cue, flanker, direction, location });

  const cueImage = (t) => img(t.cue === "spatial" ? `${t.location}-cue` : CUES[t.cue]);
  const targetImage = (t) => img(`${t.location}-${FLANKER_FILE[t.flanker]}-${t.direction[0]}`);
  const key = (t) => (t.direction === "left" ? "ArrowLeft" : "ArrowRight");
  const v = (name) => jsPsych.evaluateTimelineVariable(name);
  const imageTrial = (extra) => ({ type: jsPsychImageKeyboardResponse, stimulus_height: S.imageHeight, maintain_aspect_ratio: true, choices: "NO_KEYS", ...extra });

  let phase = "practice";
  let block = 0;

  const cue = imageTrial({ stimulus: () => cueImage(v("t")), trial_duration: S.cueDuration });
  const gap = imageTrial({ stimulus: img("fixation"), trial_duration: S.cueTargetInterval });
  const target = imageTrial({
    stimulus: () => targetImage(v("t")),
    choices: ["ArrowLeft", "ArrowRight"],
    trial_duration: S.targetDuration,
    on_finish: (data) => {
      const t = v("t");
      Object.assign(data, {
        task: "ant-target",
        phase,
        block,
        cue: t.cue,
        flanker: t.flanker,
        direction: t.direction,
        location: t.location,
        correct_key: key(t),
        correct: data.response !== null && jsPsych.pluginAPI.compareKeys(data.response, key(t)),
      });
    },
  });
  // The fixation after a trial also uses up the rest of the target window, as in Fan et al. (2002)
  const iti = imageTrial({
    stimulus: img("fixation"),
    trial_duration: () => {
      const last = jsPsych.data.get().last(1).values()[0];
      const leftover = last.rt === null ? 0 : S.targetDuration - last.rt;
      return leftover + S.itiMin + Math.random() * (S.itiMax - S.itiMin);
    },
  });
  const feedback = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => {
      const d = jsPsych.data.get().last(1).values()[0];
      if (d.rt === null) return '<p class="ant-feedback no">Too slow</p>';
      return d.correct ? '<p class="ant-feedback ok">Correct</p>' : '<p class="ant-feedback no">Incorrect</p>';
    },
    choices: "NO_KEYS",
    trial_duration: 800,
  };

  const trials = (repeats) => jsPsych.randomization.repeat(TYPES, repeats).map((t) => ({ t }));
  const K = (k) => `<kbd>${k}</kbd>`;

  const preload = { type: jsPsychPreload, images: [
    ...new Set(TYPES.flatMap((t) => [cueImage(t), targetImage(t)])), img("fixation")] };

  const instructions = {
    type: jsPsychInstructions,
    pages: [
      `<div class="ant-text"><h1>Arrows task</h1>
        <p>This task takes about 20 minutes. Please find a quiet place without distractions.</p></div>`,
      `<div class="ant-text"><p>You will see a row of arrows, above or below the + in the centre of the screen, for example:</p>
        <p class="ant-arrows">&rarr; &rarr; &larr; &rarr; &rarr;</p>
        <p>Your job is to say which way the <b>middle</b> arrow points: press ${K("&larr;")} for left or ${K("&rarr;")} for right.
        In this example, the answer is ${K("&larr;")}. Sometimes there is only one arrow. Just say which way it points.</p></div>`,
      `<div class="ant-text"><p>Just before the arrows, one or two asterisks (*) sometimes flash on the screen.</p>
        <p>Whether or not they appear, keep your eyes on the + and answer as <b>quickly and accurately</b> as you can.</p></div>`,
    ],
    show_clickable_nav: true,
    button_label_next: "Continue",
    button_label_previous: "Back",
  };

  const keyScreen = (html) => ({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `<div class="ant-text">${html}<p>Press ${K("&larr;")} or ${K("&rarr;")} to start.</p></div>`,
    choices: ["ArrowLeft", "ArrowRight"],
    post_trial_gap: 800,
  });

  const fullscreen = { type: jsPsychFullscreen, fullscreen_mode: true,
    message: '<p class="ant-text">This task works best in fullscreen.</p>', button_label: "Switch to fullscreen" };
  const exitFullscreen = { type: jsPsychFullscreen, fullscreen_mode: false, delay_after: 0,
    conditional_function: () => document.fullscreenElement !== null };

  const perBlock = TYPES.length * S.repeatsPerBlock;
  const timeline = [preload];
  if (S.fullscreen) timeline.push(fullscreen);
  timeline.push(instructions);
  if (S.practiceTrials > 0) {
    timeline.push(keyScreen("<p>First, some practice with feedback.</p>"));
    timeline.push({ timeline: [cue, gap, target, feedback, iti],
      timeline_variables: trials(Math.ceil(S.practiceTrials / TYPES.length)).slice(0, S.practiceTrials) });
  }
  for (let b = 1; b <= S.blocks; b++) {
    timeline.push(keyScreen(b === 1
      ? `<p>${S.practiceTrials > 0 ? "That's the end of the practice. " : ""}Now the real task starts, without feedback.
        There ${S.blocks > 1 ? `are ${S.blocks} blocks` : "is 1 block"} of ${perBlock} trials.</p>`
      : `<p>Block ${b - 1} of ${S.blocks} complete. Take a short rest if you like.</p>`));
    timeline.push({ timeline: [cue, gap, target, iti], timeline_variables: trials(S.repeatsPerBlock),
      on_timeline_start: () => { phase = "main"; block = b; } });
  }
  timeline.push({ type: jsPsychHtmlButtonResponse, stimulus: '<p class="ant-text">That\'s the end of the arrows task. Thank you!</p>', choices: ["Continue"] });
  if (S.fullscreen) timeline.push(exitFullscreen);

  // Results for the summary screen (mean RT on correct trials)
  function summary() {
    const all = jsPsych.data.get().filter({ task: "ant-target", phase: "main" });
    const ok = all.filter({ correct: true });
    const rt = (f) => { const d = ok.filter(f); return d.count() ? d.select("rt").mean() : NaN; };
    const acc = (f) => { const d = all.filter(f); return d.count() ? d.filter({ correct: true }).count() / d.count() : NaN; };
    return {
      trials: all.count(),
      accuracy: all.count() ? ok.count() / all.count() : 0,
      meanRT: ok.count() ? ok.select("rt").mean() : NaN,
      alerting: rt({ cue: "none" }) - rt({ cue: "double" }),
      orienting: rt({ cue: "centre" }) - rt({ cue: "spatial" }),
      conflict: rt({ flanker: "incongruent" }) - rt({ flanker: "congruent" }),
      byCue: ["none", "centre", "double", "spatial"].map((c) => ({ cue: c, rt: rt({ cue: c }), accuracy: acc({ cue: c }) })),
      byFlanker: ["congruent", "incongruent", "neutral"].map((f) => ({ flanker: f, rt: rt({ flanker: f }), accuracy: acc({ flanker: f }) })),
    };
  }

  return { timeline, summary };
}
