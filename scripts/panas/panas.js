/* =====================================================================
   PANAS: QUESTIONNAIRE
   Positive and Negative Affect Schedule: 20 mood words (10 positive,
   10 negative), each rated from 1 (very slightly or not at all) to
   5 (extremely). Positive and negative affect scores are sums of their
   10 items (each 10 to 50).

   createPANAS(jsPsych, SETTINGS) returns a timeline you can push onto
   your own experiment, and a summary() function.

   Reference: Watson, D., Clark, L. A., & Tellegen, A. (1988).
   Development and validation of brief measures of positive and negative
   affect: The PANAS scales. Journal of Personality and Social
   Psychology, 54(6), 1063-1070.
   Stephen Van Hedger. First version November 2021; jsPsych 8 version 2026.
   ===================================================================== */

function createPANAS(jsPsych, S) {
  // Item order and wording as in Watson et al. (1988); scale P = positive, N = negative
  const ITEMS = [
    ["Interested", "P"], ["Distressed", "N"], ["Excited", "P"], ["Upset", "N"], ["Strong", "P"],
    ["Guilty", "N"], ["Scared", "N"], ["Hostile", "N"], ["Enthusiastic", "P"], ["Proud", "P"],
    ["Irritable", "N"], ["Alert", "P"], ["Ashamed", "N"], ["Inspired", "P"], ["Nervous", "N"],
    ["Determined", "P"], ["Attentive", "P"], ["Jittery", "N"], ["Active", "P"], ["Afraid", "N"],
  ].map(([word, scale], i) => ({ word, scale, name: `PANAS_${String(i + 1).padStart(2, "0")}` }));
  const LABELS = ["1<br>Very slightly or not at all", "2<br>A little", "3<br>Moderately", "4<br>Quite a bit", "5<br>Extremely"];

  let scores = null;

  const questionnaire = {
    type: jsPsychSurveyLikert,
    preamble: `<div class="panas-text"><h1>How do you feel?</h1>
      <p>This scale consists of a number of words that describe different feelings and emotions.
      Read each item and then mark the appropriate answer. Indicate to what extent you feel this way
      <b>${S.timeFrame}</b>.</p></div>`,
    questions: ITEMS.map((it) => ({ prompt: it.word, name: it.name, labels: LABELS, required: S.required })),
    randomize_question_order: S.randomizeOrder,
    button_label: "Done",
    on_finish: (data) => {
      // survey-likert records 0 to 4; the PANAS uses 1 to 5
      const r = {};
      for (const it of ITEMS) r[it.name] = data.response[it.name] === undefined || data.response[it.name] === null ? null : data.response[it.name] + 1;
      const sum = (scale) => ITEMS.filter((it) => it.scale === scale).reduce((a, it) => a + (r[it.name] ?? 0), 0);
      const missing = ITEMS.filter((it) => r[it.name] === null).length;
      scores = { positive: sum("P"), negative: sum("N"), missing };
      Object.assign(data, { task: "panas", time_frame: S.timeFrame, ...r, PANAS_P: scores.positive, PANAS_N: scores.negative, n_missing: missing });
    },
  };

  function summary() { return scores; }

  return { timeline: [questionnaire], summary, items: ITEMS };
}
