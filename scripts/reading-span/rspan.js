/* =====================================================================
   READING SPAN: TASK
   Automated reading span, a "complex span" measure of working memory.
   Participants read a sentence and judge whether it makes sense, then
   see a letter to remember. After 3 to 7 sentence/letter pairs, they
   recall the letters in order. They should keep their sentence accuracy
   above 85%.

   createReadingSpan(jsPsych, SETTINGS, PRACTICE_SENTENCES, MAIN_SENTENCES)
   returns a timeline you can push onto your own experiment, and a
   summary() function.

   References:
   Daneman, M., & Carpenter, P. A. (1980). Individual differences in working
     memory and reading. Journal of Verbal Learning and Verbal Behavior, 19, 450-466.
   Conway, A. R. A., Kane, M. J., Bunting, M. F., Hambrick, D. Z., Wilhelm, O.,
     & Engle, R. W. (2005). Working memory span tasks: A methodological review
     and user's guide. Psychonomic Bulletin & Review, 12, 769-786.
   Unsworth, N., Heitz, R. P., Schrock, J. C., & Engle, R. W. (2005). An
     automated version of the operation span task. Behavior Research Methods,
     37, 498-505.

   Stephen Van Hedger. First version May 2020; jsPsych 8 version 2026.
   ===================================================================== */

function createReadingSpan(jsPsych, S, practiceSentences, mainSentences) {
  const LETTERS = ["F", "H", "J", "K", "L", "N", "P", "Q", "R", "S", "T", "Y"];
  const FALLBACK_LIMIT = 10000;

  // State that changes as the task runs
  let phase = "";          // "letter-practice", "sentence-practice", "combined-practice", "main"
  let setNumber = 0;       // counts sets within the current phase
  let letters = [];        // letters for the current set
  let response = [];       // letters the participant has entered ("_" = skipped)
  let sentence = null;     // the sentence on screen
  let timedOut = false;    // did the last sentence time out?
  let readTimes = [];      // reading times from the sentence practice
  let timeLimit = typeof S.sentenceTimeLimit === "number" ? S.sentenceTimeLimit : FALLBACK_LIMIT;
  const mainPool = jsPsych.randomization.shuffle(mainSentences.slice());
  let mainIndex = 0;

  function nextMainSentence() {
    if (mainIndex >= mainPool.length) { // ran out: reuse in a new random order
      console.warn("Reading span: more sentences needed than MAIN_SENTENCES holds; reusing sentences.");
      mainPool.push(...jsPsych.randomization.shuffle(mainSentences.slice()));
    }
    return mainPool[mainIndex++];
  }

  function sentenceRows(phases) {
    return jsPsych.data.get().filterCustom((t) => t.task === "rspan-sentence" && phases.includes(t.phase));
  }
  function runningAccuracy() {
    const rows = sentenceRows(phase === "main" ? ["main"] : ["combined-practice"]);
    return rows.count() ? Math.round((100 * rows.filter({ correct: true }).count()) / rows.count()) : 100;
  }

  const page = (html) => `<div class="rs-text">${html}</div>`;
  const continueButton = { choices: ["Continue"] };

  /* ------------------------------------------------------------------
     Building blocks
     ------------------------------------------------------------------ */

  // "..." before each set; also picks the letters for the set
  function setStart(size, thisPhase) {
    return {
      type: jsPsychHtmlKeyboardResponse,
      stimulus: '<p class="rs-fix">...</p>',
      choices: "NO_KEYS",
      trial_duration: 1000,
      on_start: () => {
        phase = thisPhase;
        setNumber += 1;
        letters = jsPsych.randomization.sampleWithoutReplacement(LETTERS, size);
        response = [];
      },
      data: { task: "rspan-setstart" },
    };
  }

  function showLetter(i) {
    return {
      type: jsPsychHtmlKeyboardResponse,
      stimulus: () => `<p class="rs-letter">${letters[i]}</p>`,
      choices: "NO_KEYS",
      trial_duration: S.letterDuration,
      post_trial_gap: 250,
      data: { task: "rspan-letter" },
    };
  }

  // The sentence fills the screen; clicking anywhere moves on
  function readSentence(pick, timed) {
    return {
      type: jsPsychHtmlButtonResponse,
      stimulus: "",
      choices: ["read"],
      button_html: () => `<button class="rs-sentence"><span class="rs-sentence-text">${sentence.sentence}</span>
        <span class="rs-sentence-hint">When you have read this sentence, click anywhere to continue.</span></button>`,
      trial_duration: timed ? () => timeLimit : null,
      post_trial_gap: 250,
      on_start: () => { sentence = pick(); },
      data: { task: "rspan-read" },
      on_finish: (data) => {
        timedOut = data.rt === null;
        sentence.readRT = data.rt;
        if (phase === "sentence-practice") readTimes.push(data.rt);
      },
    };
  }

  function sentenceData(data, judged) {
    Object.assign(data, {
      task: "rspan-sentence",
      phase,
      set_number: phase === "sentence-practice" ? "" : setNumber,
      sentence: sentence.sentence,
      makes_sense: sentence.makesSense,
      read_rt: sentence.readRT,
      time_limit: phase === "sentence-practice" ? "" : timeLimit,
      timed_out: !judged,
      judgment: judged ? (data.response === 0 ? "makes sense" : "does not make sense") : "",
      correct: judged ? (data.response === 0) === sentence.makesSense : false,
    });
  }

  const judge = {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<p class="rs-judge-q">This sentence makes sense.</p>',
    choices: ["TRUE", "FALSE"],
    button_layout: "flex",
    css_classes: ["rs-judge"],
    on_finish: (data) => sentenceData(data, true),
  };

  // Judged if the participant finished reading in time; otherwise logged as an error
  const judgeOrTimeout = {
    timeline: [
      { timeline: [judge], conditional_function: () => !timedOut },
      {
        timeline: [{ type: jsPsychCallFunction, func: () => {}, on_finish: (data) => sentenceData(data, false) }],
        conditional_function: () => timedOut,
      },
    ],
  };

  const judgeFeedback = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: () => jsPsych.data.get().last(1).values()[0].correct
      ? '<p class="rs-correct">Correct</p>' : '<p class="rs-incorrect">Incorrect</p>',
    choices: "NO_KEYS",
    trial_duration: 750,
    post_trial_gap: 250,
  };

  // Recall screen: letter keys, Skip for a forgotten letter, Backspace, Done
  const recall = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => `<div class="rs-keypad">
        <p>Click the letters <b>in the order you saw them</b>. If you forget one, click <b>Skip</b> to leave a blank in its place.</p>
        <div class="rs-slots">${letters.map(() => '<span class="rs-slot"></span>').join("")}</div>
        <div class="rs-keys">${LETTERS.map((l) => `<button type="button" class="rs-key" data-letter="${l}">${l}</button>`).join("")}</div>
        <div class="rs-edit"><button type="button" class="rs-skip">Skip</button><button type="button" class="rs-back">Backspace</button></div>
        <p class="rs-hint">Press <b>Enter</b> or click <b>Done</b> when you are finished.</p>
      </div>`,
    choices: ["Done"],
    on_load: () => {
      const slots = [...document.querySelectorAll(".rs-slot")];
      const show = () => slots.forEach((s, i) => {
        s.textContent = response[i] === "_" ? "–" : (response[i] || "");
        s.classList.toggle("next", i === response.length);
      });
      const add = (l) => { if (response.length < letters.length) { response.push(l); show(); } };
      document.querySelectorAll(".rs-key").forEach((b) => b.addEventListener("click", () => add(b.dataset.letter)));
      document.querySelector(".rs-skip").addEventListener("click", () => add("_"));
      document.querySelector(".rs-back").addEventListener("click", () => { response.pop(); show(); });
      // stop listening once this screen is gone (e.g. after clicking the button)
      const here = document.querySelector("#jspsych-html-button-response-btngroup");
      const onKey = (e) => {
        if (!here.isConnected) { document.removeEventListener("keydown", onKey); return; }
        const k = e.key.toUpperCase();
        if (e.key === "Enter") { document.removeEventListener("keydown", onKey); document.querySelector("#jspsych-html-button-response-btngroup button").click(); }
        else if (e.key === "Backspace") { response.pop(); show(); }
        else if (LETTERS.includes(k)) add(k);
      };
      document.addEventListener("keydown", onKey);
      show();
    },
    on_finish: (data) => {
      const hits = letters.map((l, i) => response[i] === l);
      const nCorrect = hits.filter(Boolean).length;
      Object.assign(data, {
        task: "rspan-recall",
        phase,
        set_number: setNumber,
        set_size: letters.length,
        presented: letters.join(""),
        answer: letters.map((_, i) => response[i] || "_").join(""),
        letters_correct: nCorrect,
        all_correct: nCorrect === letters.length,
        sentence_accuracy: phase === "letter-practice" ? "" : runningAccuracy(),
      });
    },
  };

  const setFeedback = {
    type: jsPsychHtmlButtonResponse,
    stimulus: () => {
      const r = jsPsych.data.get().filter({ task: "rspan-recall" }).last(1).values()[0];
      const shown = letters.map((l, i) => `<span class="${response[i] === l ? "hit" : "miss"}">${l}</span>`).join(" ");
      let acc = "";
      if (S.showSentenceAccuracy && phase !== "letter-practice") {
        const a = runningAccuracy();
        acc = `<div class="rs-acc">Sentence accuracy<b class="${a >= S.accuracyTarget ? "ok" : "low"}">${a}%</b></div>`;
      }
      return `${acc}<p class="rs-feedback-letters">${shown}</p>
        <p>You recalled ${r.letters_correct} of ${r.set_size} letters in the right place.</p>`;
    },
    ...continueButton,
  };

  function letterSet(size, thisPhase, withSentences, timed) {
    const tl = [setStart(size, thisPhase)];
    for (let i = 0; i < size; i++) {
      if (withSentences) tl.push(readSentence(nextMainSentence, timed), judgeOrTimeout);
      tl.push(showLetter(i));
    }
    tl.push(recall, setFeedback);
    return { timeline: tl };
  }

  /* ------------------------------------------------------------------
     1. Letter practice
     ------------------------------------------------------------------ */
  const letterPractice = [
    {
      type: jsPsychInstructions,
      pages: [
        page(`<h1>Reading and memory task</h1>
          <p>In this task you will try to remember letters that appear on the screen while you also read sentences.</p>
          <p>First, you will get a few minutes of practice. We will begin with the letter part of the task.</p>`),
        page(`<p>Letters will appear on the screen one at a time. Try to remember each letter in the order it appears.</p>
          <p>After 2 or 3 letters, you will see a response screen. Click the letters <b>in the order you saw them</b>.
          If you forget a letter, click <b>Skip</b> to leave a blank in its place.</p>
          <p>Getting the letters in the right order is very important.</p>`),
      ],
      show_clickable_nav: true,
      button_label_next: "Continue",
      button_label_previous: "Back",
    },
    { type: jsPsychHtmlButtonResponse, stimulus: page("<p>When you are ready, start the letter practice.</p>"), choices: ["Begin practice"],
      on_finish: () => { setNumber = 0; } },
    letterSet(2, "letter-practice", false),
    letterSet(2, "letter-practice", false),
    letterSet(3, "letter-practice", false),
    letterSet(3, "letter-practice", false),
  ];

  /* ------------------------------------------------------------------
     2. Sentence practice (also measures reading time for the time limit)
     ------------------------------------------------------------------ */
  let practiceIndex = 0;
  const nextPracticeSentence = () => practiceSentences[practiceIndex++];
  const sentencePractice = [
    {
      type: jsPsychInstructions,
      pages: [
        page(`<p>Now you will practise the sentence part of the task. A sentence will appear on the screen, like this:</p>
          <p class="rs-example">I like to run in the park.</p>
          <p>Read it and decide whether it makes sense. That one does. A sentence that does <b>not</b> make sense would be:</p>
          <p class="rs-example">I like to run in the sky.</p>
          <p>When you have read the sentence and decided, click anywhere on the screen.</p>`),
        page(`<p>The next screen will say <b>"This sentence makes sense."</b> with a TRUE button and a FALSE button.
          Click TRUE if the sentence made sense and FALSE if it did not. You will then be told if you were right.</p>
          <p>It is very important to answer the sentences correctly, and to read them as quickly as you can.</p>`),
      ],
      show_clickable_nav: true,
      button_label_next: "Continue",
      button_label_previous: "Back",
    },
    { type: jsPsychHtmlButtonResponse, stimulus: page("<p>When you are ready, start the sentence practice.</p>"), choices: ["Begin practice"],
      on_finish: () => { phase = "sentence-practice"; } },
    ...practiceSentences.map(() => ({ timeline: [readSentence(nextPracticeSentence, false), judge, judgeFeedback] })),
    {
      type: jsPsychHtmlButtonResponse,
      stimulus: () => {
        const rows = sentenceRows(["sentence-practice"]);
        const n = rows.filter({ correct: true }).count();
        const good = (100 * n) / rows.count() >= S.accuracyTarget;
        return page(`<p>You answered ${n} of ${rows.count()} sentences correctly.${good ? " Good job!" : ""}</p>
          ${good ? "" : "<p><b>In the main task, please try harder to answer accurately.</b></p>"}`);
      },
      ...continueButton,
      on_finish: () => {
        if (S.sentenceTimeLimit === "calibrated" && readTimes.length > 1) {
          const m = readTimes.reduce((a, b) => a + b, 0) / readTimes.length;
          const sd = Math.sqrt(readTimes.reduce((a, b) => a + (b - m) ** 2, 0) / (readTimes.length - 1));
          timeLimit = Math.round(m + 2.5 * sd);
        }
      },
    },
  ];

  /* ------------------------------------------------------------------
     3. Combined practice, then 4. the main task
     ------------------------------------------------------------------ */
  const limitText = () => S.sentenceTimeLimit === "calibrated" && S.sentencePractice
    ? "The computer has worked out how long you usually take to read a sentence. If you take much longer than that,"
    : `You have ${Math.round(timeLimit / 1000)} seconds to read each sentence. If you take longer than that,`;
  const accText = S.showSentenceAccuracy
    ? `<p>On the feedback screen, the number in the top right corner is your sentence accuracy so far.
       Please keep it at <b>${S.accuracyTarget}% or higher</b> while remembering as many letters as you can.</p>`
    : `<p>Please keep your sentence accuracy at <b>${S.accuracyTarget}% or higher</b> while remembering as many letters as you can.</p>`;

  const combinedPractice = [
    {
      type: jsPsychInstructions,
      pages: () => [
        page(`<p>Now you will practise doing both parts at the same time.</p>
          <p>You will read a sentence and decide whether it makes sense. Then a letter will appear. Try to remember it.
          Then another sentence appears, then another letter, and so on.</p>
          <p>At the end of each set, recall the letters in order, just as before.</p>`),
        page(`<p>${limitText()} the task will skip the TRUE/FALSE question and count that sentence as an error.
          So read each sentence as quickly and accurately as you can.</p>${accText}`),
      ],
      show_clickable_nav: true,
      button_label_next: "Continue",
      button_label_previous: "Back",
    },
    { type: jsPsychHtmlButtonResponse, stimulus: page("<p>When you are ready, start the practice.</p>"), choices: ["Begin practice"],
      on_finish: () => { setNumber = 0; } },
    letterSet(2, "combined-practice", true, true),
    letterSet(2, "combined-practice", true, true),
    letterSet(2, "combined-practice", true, true),
  ];

  const mainSizes = jsPsych.randomization.shuffle(S.setSizes.flatMap((n) => Array(S.setsPerSize).fill(n)));
  const mainTask = [
    {
      type: jsPsychHtmlButtonResponse,
      stimulus: page(`<h1>The real task</h1>
        <p>The real sets work just like the practice: a sentence to judge, then a letter to remember.
        Some sets have more sentences and letters than others (${Math.min(...S.setSizes)} to ${Math.max(...S.setSizes)}).</p>
        <p>Work quickly and accurately on the sentences, and keep your sentence accuracy at ${S.accuracyTarget}% or higher.</p>
        <p><b>Please do not write the letters down.</b> The task is meant to be challenging.</p>`),
      choices: ["Begin"],
      on_finish: () => { setNumber = 0; },
    },
    ...mainSizes.map((n) => letterSet(n, "main", true, true)),
    {
      type: jsPsychHtmlButtonResponse,
      stimulus: page("<p>That's the end of the reading and memory task. Thank you!</p>"),
      ...continueButton,
    },
  ];

  /* ------------------------------------------------------------------
     Results for the summary screen
     ------------------------------------------------------------------ */
  function summary() {
    const sets = jsPsych.data.get().filter({ task: "rspan-recall", phase: "main" });
    const sents = sentenceRows(["main"]);
    const judged = sents.filter({ timed_out: false });
    const bySize = S.setSizes.map((n) => {
      const s = sets.filter({ set_size: n });
      return {
        setSize: n,
        sets: s.count(),
        perfect: s.filter({ all_correct: true }).count(),
        lettersCorrect: s.select("letters_correct").sum(),
        letters: n * s.count(),
      };
    });
    return {
      absoluteScore: sets.filter({ all_correct: true }).select("set_size").sum(),
      totalScore: sets.select("letters_correct").sum(),
      maxScore: sets.select("set_size").sum(),
      sentenceAccuracy: sents.count() ? Math.round((100 * sents.filter({ correct: true }).count()) / sents.count()) : 0,
      sentenceErrors: judged.filter({ correct: false }).count(),
      sentenceTimeouts: sents.filter({ timed_out: true }).count(),
      meanReadingTime: judged.count() ? Math.round(judged.select("read_rt").mean()) : 0,
      timeLimit,
      bySize,
    };
  }

  const timeline = [];
  if (S.letterPractice) timeline.push(...letterPractice);
  if (S.sentencePractice) timeline.push(...sentencePractice);
  if (S.combinedPractice) timeline.push(...combinedPractice);
  timeline.push(...mainTask);
  return { timeline, summary };
}
