/* =====================================================================
   MATRIX REASONING: TASK
   A matrix reasoning task similar to Raven's Progressive Matrices,
   meant to assess fluid intelligence. Each item is a 3 x 3 pattern with
   the lower-right piece missing; participants pick the piece that
   completes it from 8 options.

   createMatrixReasoning(jsPsych, SETTINGS, MATRIX_ITEMS) returns a
   timeline you can push onto your own experiment, and a summary()
   function.

   Reference: Matzen, L. E., Benz, Z. O., Dixon, K. R., et al. (2010).
   Recreating Raven's: Software for systematically generating large
   numbers of Raven-like matrix problems with normed properties.
   Behavior Research Methods, 42, 525-541.
   https://doi.org/10.3758/BRM.42.2.525
   Stephen Van Hedger. First version June 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createMatrixReasoning(jsPsych, S, allItems) {
  const items = S.shortForm ? allItems.filter((_, i) => i % 2 === 0) : allItems.slice();
  const option = (it, k) => `${it.options}_0${k}.png`;
  const v = (name) => jsPsych.evaluateTimelineVariable(name);
  const limitMs = S.timeLimitMinutes * 60000;
  let startTime = null;
  let timeUp = false;
  let shown = 0;

  function remaining() {
    const ms = Math.max(0, limitMs - (performance.now() - startTime));
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  const preload = { type: jsPsychPreload, images: items.flatMap((it) => [it.pattern, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => option(it, k))]) };

  const instructions = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="mx-text"><h1>Pattern completion</h1>
      <p>You will see patterns of shapes, one at a time. The lower-right piece of each pattern is missing.
      Your job is to pick the option that best completes the pattern.</p>
      <p>There are ${items.length} patterns, and they get harder as you go.
      ${limitMs ? `You have ${S.timeLimitMinutes} minutes to complete as many as you can.` : "Take as long as you need."}
      Once you choose an answer, you cannot go back.</p></div>`,
    choices: ["Begin"],
    on_finish: () => { startTime = performance.now(); },
  };

  const item = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<p class="mx-progress">Pattern ${shown + 1} of ${items.length}</p>
      <img class="mx-pattern" src="${v("it").pattern}" alt="Pattern with the lower-right piece missing">
      <p class="mx-prompt">Which piece completes the pattern?</p>`,
    choices: () => [1, 2, 3, 4, 5, 6, 7, 8].map((k) => option(v("it"), k)),
    button_html: (src, i) => `<button class="mx-option" aria-label="Option ${i + 1}"><img src="${src}" alt=""><span>${i + 1}</span></button>`,
    post_trial_gap: 250,
    on_load: () => {
      if (!limitMs || !S.showTimer) return;
      const el = document.createElement("div");
      el.className = "mx-timer";
      document.querySelector(".jspsych-content").appendChild(el);
      const tick = () => { el.textContent = `Time left ${remaining()}`; jsPsych.pluginAPI.setTimeout(tick, 1000); };
      tick();
    },
    on_finish: (data) => {
      const it = v("it");
      shown += 1;
      Object.assign(data, {
        task: "matrix-item",
        item: it.item,
        item_number: shown,
        item_type: it.type,
        correct_option: it.answer,
        chosen_option: data.response === null ? null : data.response + 1,
        correct: data.response !== null && data.response + 1 === it.answer,
        timed_out: data.response === null,
      });
    },
  };

  const items_tl = {
    name: "matrix-items",
    timeline: [item],
    timeline_variables: items.map((it) => ({ it })),
    on_timeline_start: () => {
      if (!limitMs) return;
      setTimeout(() => {
        timeUp = true;
        jsPsych.abortTimelineByName("matrix-items");
        if (jsPsych.getCurrentTrial()?.type === jsPsychHtmlButtonResponse && document.querySelector(".mx-pattern")) jsPsych.finishTrial({ response: null, rt: null });
      }, limitMs);
    },
  };

  const finished = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<div class="mx-text"><p>${timeUp ? "Time is up. " : ""}That's the end of the pattern completion task. Thank you!</p></div>`,
    choices: ["Continue"],
  };

  // Results for the summary screen
  function summary() {
    const all = jsPsych.data.get().filter({ task: "matrix-item", timed_out: false });
    const types = ["1-relation", "2-relation", "logic", "3-relation"];
    return {
      total: items.length,
      attempted: all.count(),
      correct: all.filter({ correct: true }).count(),
      meanRT: all.count() ? all.select("rt").mean() : NaN,
      timeUp,
      byType: types.map((t) => {
        const d = all.filter({ item_type: t });
        return { type: t, total: items.filter((it) => it.type === t).length, attempted: d.count(), correct: d.filter({ correct: true }).count(),
          meanRT: d.count() ? d.select("rt").mean() : NaN };
      }).filter((x) => x.total > 0),
    };
  }

  return { timeline: [preload, instructions, items_tl, finished], summary };
}
