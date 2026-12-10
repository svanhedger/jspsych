/* =====================================================================
   CHANGE DETECTION: TASK
   Colour change detection, similar to the coloured-squares paradigm
   used by Luck & Vogel (1997) and the Awh and Vogel labs. A display of
   coloured squares appears briefly. After a short delay, one square
   comes back. Is it the same colour as before, or different?

   createChangeDetection(jsPsych, SETTINGS) returns a timeline you can
   push onto your own experiment, and a summary() function.
   Stephen Van Hedger. First version 2022; jsPsych 8 version 2026.
   ===================================================================== */

function createChangeDetection(jsPsych, S) {
  const SIZE = 9;          // square size, % of the display width
  const MIN_GAP = 15;      // minimum distance between square centres (%)
  const QUADS = [[8, 46, 8, 46], [54, 92, 8, 46], [8, 46, 54, 92], [54, 92, 54, 92]]; // x0, x1, y0, y1
  const rand = (a, b) => a + Math.random() * (b - a);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // Square positions, spread across the four quadrants and away from the centre
  function positions(n) {
    for (let attempt = 0; attempt < 200; attempt++) {
      const quads = jsPsych.randomization.shuffle([0, 1, 2, 3]);
      const pts = [];
      for (let i = 0; i < n; i++) {
        const [x0, x1, y0, y1] = QUADS[quads[i % 4]];
        let p, tries = 0;
        do { p = { x: rand(x0, x1), y: rand(y0, y1) }; tries++; }
        while (tries < 200 && (dist(p, { x: 50, y: 50 }) < 14 || pts.some((q) => dist(p, q) < MIN_GAP)));
        pts.push(p);
      }
      if (pts.every((p, i) => pts.every((q, j) => i === j || dist(p, q) >= MIN_GAP))) {
        return pts.map((p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }));
      }
    }
    throw new Error("Could not place the squares: try fewer squares.");
  }

  function makeTrial(n, change) {
    const colours = jsPsych.randomization.sampleWithoutReplacement(S.colours, n);
    const pos = positions(n);
    const test = Math.floor(Math.random() * n);
    let testColour = colours[test];
    if (change) {
      const pool = S.changeColour === "new" || n === 1
        ? S.colours.filter((c) => !colours.includes(c))
        : colours.filter((c) => c !== colours[test]);
      testColour = jsPsych.randomization.sampleWithoutReplacement(pool, 1)[0];
    }
    return { n, change, colours, pos, test, testColour };
  }

  function makeBlock(perCondition) {
    const trials = [];
    for (const n of S.setSizes) for (const change of [false, true]) for (let i = 0; i < perCondition; i++) trials.push(makeTrial(n, change));
    return jsPsych.randomization.shuffle(trials);
  }

  const square = (p, colour) => `<div class="cd-square" style="left:${p.x}%;top:${p.y}%;width:${SIZE}%;height:${SIZE}%;background:${colour}"></div>`;
  const stage = (inner = "") => `<div class="cd-stage"><div class="cd-dot"></div>${inner}</div>`;
  const K = (k) => `<kbd>${k.toUpperCase()}</kbd>`;
  const current = () => jsPsych.evaluateTimelineVariable("trial");

  let block = 0;
  let trialInBlock = 0;
  let phase = "practice";

  const iti = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: stage(),
    choices: "NO_KEYS",
    trial_duration: S.itiDuration,
  };
  const encode = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => { const t = current(); return stage(t.pos.map((p, i) => square(p, t.colours[i])).join("")); },
    choices: "NO_KEYS",
    trial_duration: S.encodeDuration,
  };
  const retention = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: stage(),
    choices: "NO_KEYS",
    trial_duration: S.retentionInterval,
  };
  const test = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => { const t = current(); return stage(square(t.pos[t.test], t.testColour) +
      `<div class="cd-keys">${K(S.keySame)} same &nbsp;&nbsp; ${K(S.keyDifferent)} different</div>`); },
    choices: [S.keySame, S.keyDifferent],
    on_start: () => { trialInBlock += 1; },
    on_finish: (data) => {
      const t = current();
      const saidDifferent = jsPsych.pluginAPI.compareKeys(data.response, S.keyDifferent);
      Object.assign(data, {
        task: "cd-test",
        phase,
        block: phase === "main" ? block : 0,
        trial: trialInBlock,
        set_size: t.n,
        change: t.change,
        test_square: t.test + 1,
        studied_colour: t.colours[t.test],
        test_colour: t.testColour,
        colours: t.colours.join(" "),
        positions: t.pos.map((p) => `${p.x},${p.y}`).join(" "),
        answer: saidDifferent ? "different" : "same",
        correct: saidDifferent === t.change,
      });
    },
  };
  const feedback = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => {
      const ok = jsPsych.data.get().last(1).values()[0].correct;
      return stage(`<div class="cd-feedback ${ok ? "ok" : "no"}">${ok ? "Correct" : "Incorrect"}</div>`);
    },
    choices: "NO_KEYS",
    trial_duration: 800,
  };

  const welcome = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="cd-text">
      <h1>Remember the colours!</h1>
      <img src="img/instructions.png" alt="The four screens of a trial">
      <ol>
        <li>Look at the dot and wait for the squares.</li>
        <li>Some coloured squares flash up briefly.</li>
        <li>Remember the colours during the short delay.</li>
        <li>One square comes back. Is it the same colour as before?</li>
      </ol>
      <p>Press ${K(S.keySame)} if the colour is the <b>same</b>, or ${K(S.keyDifferent)} if it is <b>different</b>.
      Try to keep your eyes on the centre dot.</p></div>`,
    choices: ["Continue"],
  };

  const fullscreen = { type: jsPsychFullscreen, fullscreen_mode: true,
    message: '<p class="cd-text">The task works best in fullscreen, so the squares have plenty of room.</p>',
    button_label: "Switch to fullscreen" };
  const exitFullscreen = { type: jsPsychFullscreen, fullscreen_mode: false, delay_after: 0,
    conditional_function: () => document.fullscreenElement !== null };

  const keyScreen = (html) => ({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `<div class="cd-text">${html}<p>Press ${K(S.keySame)} or ${K(S.keyDifferent)} to start.</p></div>`,
    choices: [S.keySame, S.keyDifferent],
    post_trial_gap: 500,
  });

  const nTrialsPerBlock = S.setSizes.length * 2 * S.trialsPerCondition;
  const timeline = [];
  if (S.fullscreen) timeline.push(fullscreen);
  timeline.push(welcome);
  if (S.practiceTrials > 0) {
    timeline.push(keyScreen("<p>First, a few practice trials with feedback.</p>"));
    timeline.push({ timeline: [iti, encode, retention, test, feedback],
      timeline_variables: makeBlock(Math.ceil(S.practiceTrials / (S.setSizes.length * 2))).slice(0, S.practiceTrials).map((trial) => ({ trial })) });
    timeline.push(keyScreen(`<p>That's the end of the practice. The real task has ${S.blocks} block${S.blocks > 1 ? "s" : ""}
      of ${nTrialsPerBlock} trials, without feedback.</p>`));
  }
  for (let b = 1; b <= S.blocks; b++) {
    timeline.push({
      timeline: [iti, encode, retention, test],
      timeline_variables: makeBlock(S.trialsPerCondition).map((trial) => ({ trial })),
      on_timeline_start: () => { phase = "main"; block = b; trialInBlock = 0; },
    });
    if (b < S.blocks && S.breakSeconds > 0) {
      timeline.push({
        type: jsPsychHtmlKeyboardResponse,
        stimulus: `<div class="cd-text"><p>Block ${b} of ${S.blocks} complete! Take a short rest.</p>
          <p>The next block starts in</p><p class="cd-countdown">${S.breakSeconds}</p></div>`,
        choices: "NO_KEYS",
        trial_duration: S.breakSeconds * 1000,
        on_load: () => {
          let left = S.breakSeconds;
          const el = document.querySelector(".cd-countdown");
          const tick = () => { left -= 1; if (left > 0) { el.textContent = left; jsPsych.pluginAPI.setTimeout(tick, 1000); } };
          jsPsych.pluginAPI.setTimeout(tick, 1000);
        },
      });
      timeline.push(keyScreen(`<p>Ready for block ${b + 1}?</p>`));
    }
  }
  timeline.push({ type: jsPsychHtmlButtonResponse, stimulus: '<p class="cd-text">That\'s the end of the colour memory task. Thank you!</p>', choices: ["Continue"] });
  if (S.fullscreen) timeline.push(exitFullscreen);

  // Results for the summary screen.
  // Cowan's K = set size x (hit rate - false alarm rate), where a hit is
  // saying "different" when the colour changed and a false alarm is
  // saying "different" when it did not.
  function summary() {
    const all = jsPsych.data.get().filter({ task: "cd-test", phase: "main" });
    const bySize = S.setSizes.map((n) => {
      const t = all.filter({ set_size: n });
      const changed = t.filter({ change: true });
      const same = t.filter({ change: false });
      const hit = changed.count() ? changed.filter({ answer: "different" }).count() / changed.count() : 0;
      const fa = same.count() ? same.filter({ answer: "different" }).count() / same.count() : 0;
      const correct = t.filter({ correct: true });
      return {
        setSize: n,
        trials: t.count(),
        accuracy: t.count() ? correct.count() / t.count() : 0,
        hitRate: hit,
        falseAlarmRate: fa,
        K: n * (hit - fa),
        meanRT: correct.count() ? correct.select("rt").mean() : null,
      };
    });
    const withTrials = bySize.filter((s) => s.trials > 0);
    return {
      trials: all.count(),
      accuracy: all.count() ? all.filter({ correct: true }).count() / all.count() : 0,
      maxK: withTrials.length ? Math.max(...withTrials.map((s) => s.K)) : 0,
      bySize,
    };
  }

  return { timeline, summary };
}
