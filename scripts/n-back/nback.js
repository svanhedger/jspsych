/* =====================================================================
   AUDITORY N-BACK: TASK
   The participant hears a stream of sounds and presses SPACE whenever
   the current sound matches the one n positions back. Runs can follow a
   fixed list of n levels, or adapt to performance (see settings.js).

   createNBack(jsPsych, SETTINGS) returns { timeline, summary }.
   Stephen Van Hedger. First version April 2020 (adaptive version 2021);
   jsPsych 8 version 2026.
   ===================================================================== */

function createNBack(jsPsych, S) {
  const FOLDERS = { letters: "letters", cats: "cats", "cat sounds": "cats", chords: "chords", tones: "tones" };
  const NAMES = { letters: "letters", cats: "cat sounds", chords: "chords", tones: "tones" };
  const folder = FOLDERS[S.sounds] || "letters";
  const soundName = NAMES[folder];
  const files = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `${folder}/${i}.wav`);
  const keyName = S.responseKey === " " ? "SPACEBAR" : S.responseKey.toUpperCase();

  jsPsych.data.addProperties({ nback_sounds: folder, nback_mode: S.adaptive ? "adaptive" : "fixed" });

  // Run state
  let runIndex = 0;
  let n = S.adaptive ? S.startN : S.levels[0];
  let sequence = [];   // [{ file, type }] for the current run
  let position = 0;
  let runHits = 0, runFalseAlarms = 0;
  const totalRuns = S.adaptive ? S.adaptiveRuns : S.levels.length;

  // Build one run: n unscored "lead-in" sounds, then targets and non-targets in random order
  function buildRun(level) {
    const types = jsPsych.randomization.shuffle(
      Array(S.targetsPerRun).fill("target").concat(Array(S.nonTargetsPerRun).fill("nontarget")));
    const seq = [];
    for (let i = 0; i < level; i++) seq.push({ file: jsPsych.randomization.sampleWithReplacement(files, 1)[0], type: "lead-in" });
    for (const type of types) {
      const back = seq[seq.length - level].file;
      const file = type === "target" ? back : jsPsych.randomization.sampleWithReplacement(files.filter((f) => f !== back), 1)[0];
      seq.push({ file, type });
    }
    return seq;
  }

  const ex = (n, seq, hits) => `<p class="nb-example">${seq.split("").map((c, i) => hits.includes(i) ? `<b>${c}</b>` : c).join(" … ")}</p>`;
  const instructions = {
    type: jsPsychInstructions,
    show_clickable_nav: true,
    pages: [
      `<div class="nb-text"><h1>Auditory n-back</h1>
        <p>You will hear a sequence of ${soundName}, one every ${(S.timeBetweenSounds / 1000).toFixed(1)} seconds.
        Your job is to listen for <b>repeats</b>.</p><p>The task takes about 15 minutes, with short breaks.</p></div>`,
      `<div class="nb-text"><h2>1-back</h2><p>Press <b>${keyName}</b> whenever the sound matches the one <b>just before it</b>.
        Otherwise, don't press anything. For example, you would respond to the sounds in red:</p>
        ${ex(1, "BDDFFFCE", [2, 4, 5])}</div>`,
      `<div class="nb-text"><h2>2-back</h2><p>Press <b>${keyName}</b> whenever the sound matches the one <b>two positions back</b>:</p>
        ${ex(2, "BDBCBCEF", [2, 4, 5])}</div>`,
      `<div class="nb-text"><h2>3-back</h2><p>Press <b>${keyName}</b> whenever the sound matches the one <b>three positions back</b>:</p>
        ${ex(3, "BDGBDCED", [3, 4, 7])}
        <p>The task gets harder as n increases.</p>
        ${folder !== "letters" ? `<p><em>The examples use letters, but you will hear ${soundName}.</em></p>` : ""}
        <p>Please find a quiet place, free from distractions.</p></div>`,
    ],
    button_label_next: "Continue",
    button_label_previous: "Back",
  };

  const preload = { type: jsPsychPreload, audio: files };

  const runIntro = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<div class="nb-text"><p class="nb-run">Run ${runIndex + 1} of ${totalRuns}</p>
      <h2>${n}-back</h2><p>Press <b>${keyName}</b> whenever the sound matches the one
      <b>${n === 1 ? "just before it" : n + " positions back"}</b>.</p></div>`,
    choices: ["Start"],
    post_trial_gap: 500,
    on_finish: () => { sequence = buildRun(n); position = 0; runHits = 0; runFalseAlarms = 0; },
  };

  const sound = {
    type: jsPsychAudioKeyboardResponse,
    stimulus: () => sequence[position].file,
    choices: [S.responseKey],
    prompt: `<div class="nb-cross">+</div>`,
    trial_duration: S.timeBetweenSounds,
    response_ends_trial: false,
    response_allowed_while_playing: true,
    on_finish: (data) => {
      const item = sequence[position];
      const responded = data.response !== null;
      data.task = "nback-item";
      data.run = runIndex + 1;
      data.n = n;
      data.position = position + 1;
      data.sound = item.file;
      data.item_type = item.type;
      data.responded = responded;
      data.hit = item.type === "target" ? responded : null;
      data.false_alarm = item.type === "nontarget" ? responded : null;
      if (item.type === "target" && responded) runHits++;
      if (item.type === "nontarget" && responded) runFalseAlarms++;
      position++;
    },
  };

  const playRun = { timeline: [sound], loop_function: () => position < sequence.length };

  const endOfRun = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<div class="nb-text"><p>End of run ${runIndex + 1}.</p>
      ${runIndex + 1 < totalRuns ? "<p>Take a short break if you like. Click below when you're ready.</p>" : ""}</div>`,
    choices: ["Continue"],
    on_finish: (data) => {
      const score = runHits - runFalseAlarms;
      let change = 0;
      if (S.adaptive) change = score >= S.stepUpAt ? 1 : score < S.stepDownBelow ? -1 : 0;
      data.task = "nback-run";
      data.run = runIndex + 1;
      data.n = n;
      data.hits = runHits;
      data.false_alarms = runFalseAlarms;
      data.hit_rate = runHits / S.targetsPerRun;
      data.false_alarm_rate = runFalseAlarms / S.nonTargetsPerRun;
      data.level_change = change;
      runIndex++;
      n = S.adaptive ? Math.max(1, n + change) : S.levels[runIndex];
    },
  };

  const runs = { timeline: [runIntro, playRun, endOfRun], loop_function: () => runIndex < totalRuns };

  const finished = {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<p class="nb-text">That\'s the end of the n-back task. Thank you!</p>',
    choices: ["Continue"],
  };

  // Hit and false-alarm rates for each level of n, for the summary screen
  function summary() {
    const runsData = jsPsych.data.get().filter({ task: "nback-run" }).values();
    const byN = {};
    for (const r of runsData) {
      byN[r.n] = byN[r.n] || { runs: 0, hits: 0, fas: 0 };
      byN[r.n].runs++; byN[r.n].hits += r.hits; byN[r.n].fas += r.false_alarms;
    }
    const hitRTs = jsPsych.data.get().filter({ task: "nback-item", hit: true });
    const levels = Object.keys(byN).map(Number).sort((a, b) => a - b).map((k) => ({
      n: k, runs: byN[k].runs,
      hitRate: byN[k].hits / (byN[k].runs * S.targetsPerRun),
      falseAlarmRate: byN[k].fas / (byN[k].runs * S.nonTargetsPerRun),
      hitRT: hitRTs.filter({ n: k }).count() ? hitRTs.filter({ n: k }).select("rt").mean() : null,
    }));
    return { levels, highestN: runsData.length ? Math.max(...runsData.map((r) => r.n)) : 0, adaptive: S.adaptive };
  }

  return { timeline: [preload, instructions, runs, finished], summary };
}
