/* =====================================================================
   MULTIPLE OBJECT TRACKING: TASK
   Eight white dots appear; 2 or 3 of them flash green (the targets).
   Then all dots move for about 30 seconds. When they stop, each dot gets
   a number, and the participant picks the dots they were tracking.
   The trials are pre-recorded videos (listed in trials.js).

   createMOT(jsPsych, SETTINGS, MOT_PRACTICE, MOT_TWO_TARGETS, MOT_THREE_TARGETS)
   returns a timeline you can push onto your own experiment, and a
   summary() function.
   Stephen Van Hedger & Stacey Reyes. First version December 2020;
   jsPsych 8 version 2026.
   ===================================================================== */

function createMOT(jsPsych, S, practice, two, three) {
  const height = () => Math.round(window.innerHeight * S.displayHeight);
  const width = () => Math.round((height() * 16) / 9);
  const v = (name) => jsPsych.evaluateTimelineVariable(name);
  let phase = "practice";
  let chosen = [];

  const page = (html) => `<div class="mot-text">${html}</div>`;
  const figure = (src) => `<img class="mot-figure" src="${src}" alt="">`;

  const video = {
    type: jsPsychVideoKeyboardResponse,
    stimulus: () => [v("trial").video],
    height,
    width,
    choices: "NO_KEYS",
    trial_ends_after_video: true,
    autoplay: true,
  };

  // Response screen: the last frame with numbered dots, plus number buttons
  const respond = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => {
      const n = v("trial").targets.length;
      return `<div class="mot-resp"><img src="${v("trial").picture}" style="height:${Math.round(height() * 0.85)}px" alt="Numbered dots">
        <div class="mot-numbers">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<button type="button" class="mot-num" data-n="${i}">${i}</button>`).join("")}</div>
        <p class="mot-hint">Pick the <b>${n}</b> dots you were tracking (click, or type the numbers), then press <b>Enter</b> or <b>Submit</b>.</p></div>`;
    },
    choices: ["Submit"],
    on_start: () => { chosen = []; },
    on_load: () => {
      const n = v("trial").targets.length;
      const submit = document.querySelector("#jspsych-html-button-response-btngroup button");
      const update = () => {
        document.querySelectorAll(".mot-num").forEach((b) => b.classList.toggle("on", chosen.includes(Number(b.dataset.n))));
        submit.disabled = chosen.length !== n;
      };
      const toggle = (i) => {
        if (chosen.includes(i)) chosen = chosen.filter((x) => x !== i);
        else if (chosen.length < n) chosen.push(i);
        update();
      };
      document.querySelectorAll(".mot-num").forEach((b) => b.addEventListener("click", () => toggle(Number(b.dataset.n))));
      // stop listening once this screen is gone (e.g. after clicking the button)
      const here = document.querySelector("#jspsych-html-button-response-btngroup");
      const onKey = (e) => {
        if (!here.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (/^[1-8]$/.test(e.key)) toggle(Number(e.key));
        else if (e.key === "Enter" && !submit.disabled) { document.removeEventListener("keydown", onKey); submit.click(); }
      };
      document.addEventListener("keydown", onKey);
      update();
    },
    on_finish: (data) => {
      const t = v("trial");
      const answer = chosen.slice().sort((a, b) => a - b);
      const hits = answer.filter((x) => t.targets.includes(x)).length;
      Object.assign(data, {
        task: "mot-response",
        phase,
        targets_n: t.targets.length,
        video: t.video,
        targets: t.targets.join(" "),
        answer: answer.join(" "),
        targets_found: hits,
        correct: hits === t.targets.length,
      });
    },
  };

  const feedback = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => {
      const d = jsPsych.data.get().last(1).values()[0];
      return `<div class="mot-feedback">${d.correct ? "Correct!" : `You found ${d.targets_found} of ${d.targets_n} targets.`}
        The targets were ${d.targets.split(" ").join(", ").replace(/, (\d)$/, " and $1")}.</div>`;
    },
    choices: ["Continue"],
  };

  const preload = {
    type: jsPsychPreload,
    images: [...practice, ...two, ...three].map((t) => t.picture).concat(["practice/P01.jpg", "practice/P02.jpg", "practice/P03.jpg", "practice/P06.jpg"]),
    video: practice.map((t) => t.video),
    message: "<p style='color:#fff'>Loading…</p>",
  };

  const fullscreen = { type: jsPsychFullscreen, fullscreen_mode: true,
    message: page("<h1>Object tracking</h1><p>This task works best in fullscreen.</p>"), button_label: "Switch to fullscreen" };
  const exitFullscreen = { type: jsPsychFullscreen, fullscreen_mode: false, delay_after: 0,
    conditional_function: () => document.fullscreenElement !== null };

  const button = (html, label = "Continue") => ({ type: jsPsychHtmlButtonResponse, stimulus: page(html), choices: [label] });

  const intro = button(`<h1>Object tracking</h1>
    <p>In this task you will keep track of some moving dots while ignoring others.</p>
    <p>First, keep your eyes on the cross in the centre. Then 8 dots appear, and ${S.twoTargetTrials ? 2 : 3} of them flash
    <b style="color:#1a7f37">green</b>. These are your targets. When the flashing stops, all the dots move around for about 30 seconds.
    Keep track of the targets.</p>
    <p>When the dots stop, each one gets a number. Pick the numbers of the targets.</p>`);

  const guide = {
    timeline: [
      button(`${figure("practice/P02.jpg")}<p>First you will see a cross. Keep your eyes on it.</p>`),
      button(`${figure("practice/P03.jpg")}<p>Then 8 dots appear and the targets flash green. Remember which ones flashed.</p>`),
      button("<p>Let's watch an example. Track the two dots that flash green.</p>", "Play the example"),
      { timeline: [video, respond, feedback], timeline_variables: [{ trial: practice[0] }] },
      button("<p>Now two practice trials on your own. You will be told the answer after each one.</p>", "Start practice"),
      { timeline: [video, respond, feedback], timeline_variables: practice.slice(1).map((trial) => ({ trial })) },
    ],
  };

  const block = (list, n) => ({
    timeline: [video, respond],
    timeline_variables: jsPsych.randomization.shuffle(list).slice(0, n).map((trial) => ({ trial })),
    on_timeline_start: () => { phase = "main"; },
  });

  // Videos are large, so each block's videos load just before it starts
  const loadVideos = (list) => ({ type: jsPsychPreload, video: list.map((t) => t.video), message: "<p style='color:#fff'>Loading videos…</p>" });

  const timeline = [preload];
  if (S.fullscreen) timeline.push(fullscreen);
  timeline.push(intro);
  if (S.guidedPractice) timeline.push(guide);
  if (S.twoTargetTrials > 0) {
    timeline.push(loadVideos(two));
    timeline.push(button(`<p>${S.guidedPractice ? "The practice is over. " : ""}In this part there are ${S.twoTargetTrials} videos.
      Track <b>2</b> targets in each. You will not get feedback. Be as accurate as you can.</p>`, "Begin"));
    timeline.push(block(two, S.twoTargetTrials));
  }
  if (S.threeTargetTrials > 0) {
    timeline.push(loadVideos(three));
    timeline.push(button(`<p>${S.twoTargetTrials > 0 ? "Take a short break if you like. In the next part" : "In this part"},
      you will track <b>3</b> targets in each of ${S.threeTargetTrials} videos. Otherwise everything is the same.</p>`, "Begin"));
    timeline.push(block(three, S.threeTargetTrials));
  }
  timeline.push(button("<p>That's the end of the object tracking task. Thank you!</p>"));
  if (S.fullscreen) timeline.push(exitFullscreen);

  // Results for the summary screen
  function summary() {
    const all = jsPsych.data.get().filter({ task: "mot-response", phase: "main" });
    const byLoad = [2, 3].map((n) => {
      const d = all.filter({ targets_n: n });
      return {
        targets: n,
        trials: d.count(),
        allCorrect: d.filter({ correct: true }).count(),
        // proportion of targets found, across trials
        found: d.count() ? d.select("targets_found").sum() / (n * d.count()) : NaN,
        meanRT: d.count() ? d.select("rt").mean() : NaN,
      };
    }).filter((x) => x.trials > 0);
    return { trials: all.count(), allCorrect: all.filter({ correct: true }).count(), byLoad };
  }

  return { timeline, summary };
}
