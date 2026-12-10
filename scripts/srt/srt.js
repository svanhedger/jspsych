/* =====================================================================
   SENTENCE REPETITION TEST: TASK
   The Sentence Repetition Test (SRT), also known as the Sentence Memory
   Test. Participants hear sentences that grow from 1 to 26 syllables and
   type back each one. It taps linguistic knowledge and working memory.
   The usual score is the longest sentence (in syllables) repeated
   exactly; the proportion of words recalled is a secondary measure.

   createSRT(jsPsych, SETTINGS, SRT_SENTENCES) returns a timeline you can
   push onto your own experiment, and a summary() function.

   Reference: Spreen, O., & Benton, A. L. (1969, 1977). Neurosensory
   Center Comprehensive Examination for Aphasia. Victoria, BC:
   University of Victoria, Neuropsychology Laboratory.
   Stephen Van Hedger. First version 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createSRT(jsPsych, S, sentences) {
  let index = 0;       // which sentence is next
  let missesInRow = 0;
  let stopped = false;
  let typed = "";

  // Lower case, straight apostrophes, no other punctuation
  const words = (text) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);

  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const same = (a, b) => a === b || (S.spellingTolerance > 0 && b.length >= 4 && editDistance(a, b) <= S.spellingTolerance);

  // Words recalled in the right order = longest common subsequence
  function inOrder(answer, target) {
    const d = Array.from({ length: answer.length + 1 }, () => Array(target.length + 1).fill(0));
    for (let i = 1; i <= answer.length; i++)
      for (let j = 1; j <= target.length; j++)
        d[i][j] = same(answer[i - 1], target[j - 1]) ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    return d[answer.length][target.length];
  }
  // Words recalled in any order (each answer word used once)
  function anyOrder(answer, target) {
    const left = answer.slice();
    let n = 0;
    for (const t of target) { const k = left.findIndex((a) => same(a, t)); if (k >= 0) { n++; left.splice(k, 1); } }
    return n;
  }

  const current = () => sentences[index];

  const preload = { type: jsPsychPreload, audio: sentences.map((s) => S.soundFolder + s.file) };

  const intro = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="srt-text"><h1>Sentence repetition</h1>
      <p>On each trial you will hear a spoken sentence. Then type back exactly what you heard.</p>
      <p>The sentences get longer as you go: the first is a single word, and the last ones have about 20 words.
      Nobody is expected to recall every sentence perfectly, but please try your best.
      Each sentence plays only once. There are ${sentences.length} sentences.</p>
      <p>Please turn your sound on.</p></div>`,
    choices: ["Begin"],
  };

  const ready = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<p class="srt-text" style="text-align:center">Sentence ${index + 1} of ${sentences.length}</p>`,
    choices: ["Play sentence"],
    post_trial_gap: 250,
  };

  const listen = {
    type: jsPsychAudioKeyboardResponse,
    stimulus: () => S.soundFolder + current().file,
    prompt: '<p class="srt-listen" aria-label="Listening">&#128266;</p><p>Listen…</p>',
    choices: "NO_KEYS",
    trial_ends_after_audio: true,
    post_trial_gap: 250,
  };

  const respond = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<p>Type exactly what you heard. Capital letters and punctuation do not matter; please spell as accurately as you can.</p>
      <input type="text" class="srt-answer" autocomplete="off" spellcheck="false" aria-label="Your answer">
      <p class="srt-hint">Press <b>Enter</b> or click <b>Submit</b> when you are done.</p>`,
    choices: ["Submit"],
    on_load: () => {
      const box = document.querySelector(".srt-answer");
      box.focus();
      box.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); document.querySelector("#jspsych-html-button-response-btngroup button").click(); }
      });
      // remember what was typed, since the box is removed when the trial ends
      typed = "";
      box.addEventListener("input", () => { typed = box.value; });
    },
    on_finish: (data) => {
      const s = current();
      const target = words(s.sentence);
      const answer = words(typed);
      const ordered = inOrder(answer, target);
      const exact = answer.length === target.length && ordered === target.length;
      Object.assign(data, {
        task: "srt-response",
        sentence_number: index + 1,
        syllables: s.syllables,
        sentence: s.sentence,
        answer: typed.trim(),
        n_words: target.length,
        words_in_order: ordered,
        words_any_order: anyOrder(answer, target),
        correct: exact,
      });
      missesInRow = exact ? 0 : missesInRow + 1;
      index += 1;
      if (S.stopAfterMisses > 0 && missesInRow >= S.stopAfterMisses) stopped = true;
    },
  };

  const loop = {
    timeline: [ready, listen, respond],
    loop_function: () => index < sentences.length && !stopped,
  };

  const finished = {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<p class="srt-text">That\'s the end of the sentence repetition task. Thank you!</p>',
    choices: ["Continue"],
  };

  // Results for the summary screen
  function summary() {
    const all = jsPsych.data.get().filter({ task: "srt-response" });
    const ok = all.filter({ correct: true });
    const bands = [[1, 5], [6, 11], [13, 19], [20, 26]].map(([lo, hi]) => {
      const d = all.filterCustom((t) => t.syllables >= lo && t.syllables <= hi);
      return { label: `${lo}–${hi}`, sentences: d.count(), exact: d.filter({ correct: true }).count(),
        words: d.count() ? d.select("words_in_order").sum() / d.select("n_words").sum() : NaN };
    }).filter((b) => b.sentences > 0);
    return {
      sentences: all.count(),
      exact: ok.count(),
      maxSyllables: ok.count() ? ok.select("syllables").max() : 0,
      wordsInOrder: all.count() ? all.select("words_in_order").sum() / all.select("n_words").sum() : 0,
      bands,
    };
  }

  return { timeline: [preload, intro, loop, finished], summary };
}
