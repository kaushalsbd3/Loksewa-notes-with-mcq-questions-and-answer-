// A single test from start to marked answers, shown full screen.
import { $, $$, confirmDialog, el } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { answerButton, explanation, LETTERS, markAnswers } from "../components/question.js";

const LOW_TIME_SECONDS = 60;
let test = null; // { set, questions, minutes, negative, startedAt, submitted, practice, review, timer }

export const testIsRunning = () => !!test;
const answered = () => test.questions.filter(question => question.selected).length;
const keyOf = item => item.set + ":" + item.number;

function updateProgress() {
  const done = answered(), total = test.questions.length;
  $("#test-count").textContent = `${done} of ${total} answered`;
  $("#test-meter").style.width = `${total ? done / total * 100 : 0}%`;
}

function setCurrentQuestion(index) {
  if (!test || test.submitted) return;
  test.currentIndex = Math.max(0, Math.min(test.questions.length - 1, index));
  $$(".palette ol button").forEach((button, buttonIndex) =>
    button.toggleAttribute("aria-current", buttonIndex === test.currentIndex));
  $("#test-question-position").textContent = `Question ${test.currentIndex + 1} of ${test.questions.length}`;
  $("#test-prev").disabled = test.currentIndex === 0;
  $("#test-next").disabled = test.currentIndex === test.questions.length - 1;
}

function jumpToQuestion(index) {
  if (!test) return;
  setCurrentQuestion(index);
  document.getElementById("question-" + test.currentIndex)?.scrollIntoView({ block: "start", behavior: "smooth" });
}

function questionCard(question, index) {
  const answers = el("div", { class: "answers" }, question.options.map((option, i) => answerButton(LETTERS[i], option, event => {
    if (test.submitted) return;
    question.selected = event.currentTarget.dataset.choice;
    $$(".answer", answers).forEach(button => button.setAttribute("aria-pressed", String(button.dataset.choice === question.selected)));
    $$(".palette ol button")[index].classList.add("is-answered");
    updateProgress();
  })));
  return el("article", { class: "question", id: "question-" + index, onclick: () => setCurrentQuestion(index) },
    el("p", { class: "small muted" }, `Set ${question.set} · Question ${question.number}`), el("h3", {}, `${index + 1}. ${question.text}`), answers);
}

function render() {
  const title = test.practice ? `Set ${test.set} · Wrong questions` : `Set ${test.set}`;
  $("#test-screen").replaceChildren(
    el("div", { class: "test-bar" },
      el("div", { class: "wrap" }, el("span", { class: "title" }, title), el("span", { class: "timer", id: "test-timer", hidden: true }), el("span", { class: "muted", id: "test-count" }),
        el("button", { type: "button", class: "button quiet small", onclick: () => leaveTest() }, "Exit test")),
      el("div", { class: "meter" }, el("span", { id: "test-meter" }))),
    el("div", { class: "wrap" }, el("div", { id: "test-results", "aria-live": "polite" })),
    el("div", { class: "wrap test-layout" },
      el("div", {},
        el("div", { class: "question-nav", "aria-label": "Question navigation" },
          el("button", { type: "button", class: "button quiet small", id: "test-prev", onclick: () => jumpToQuestion(test.currentIndex - 1) }, "Previous"),
          el("span", { class: "small muted", id: "test-question-position", "aria-live": "polite" }),
          el("button", { type: "button", class: "button quiet small", id: "test-next", onclick: () => jumpToQuestion(test.currentIndex + 1) }, "Next")),
        test.questions.map(questionCard),
        el("div", { class: "actions", id: "test-actions", style: "padding-top:24px" }, el("button", { type: "button", class: "button", id: "submit-test", onclick: requestSubmit }, "Submit answers"))),
      el("nav", { class: "palette", "aria-label": "Jump to a question" }, el("strong", {}, "Questions"),
        el("ol", {}, test.questions.map((question, index) => el("li", {}, el("button", { type: "button", "aria-label": `Jump to question ${index + 1}`, onclick: () => jumpToQuestion(index) }, index + 1)))))));
  updateProgress();
  setCurrentQuestion(0);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function startTimer() {
  if (!test.minutes || test.practice) return;
  const running = test, end = Date.now() + test.minutes * 60000, box = $("#test-timer");
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    box.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    box.classList.toggle("is-low", left <= LOW_TIME_SECONDS);
    if (left) return;
    clearInterval(running.timer);
    $$("dialog[open]").forEach(dialog => dialog.close());
    submit();
  };
  box.hidden = false;
  tick();
  test.timer = setInterval(tick, 500);
}

function begin(options) {
  clearInterval(test?.timer);
  test = { startedAt: Date.now(), submitted: false, practice: false, review: null, currentIndex: 0, ...options };
  test.questions.forEach(question => { delete question.selected; });
  render();
  startTimer();
}

function handleTestKeys(event) {
  if (!test || test.submitted || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest("input, textarea, select, dialog")) return;
  const number = Number(event.key);
  if (number >= 1 && number <= 4) {
    event.preventDefault();
    const index = test.currentIndex;
    const answer = document.querySelector(`#question-${index} .answer[data-choice="${LETTERS[number - 1]}"]`);
    answer?.click();
  } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    jumpToQuestion(test.currentIndex + 1);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    jumpToQuestion(test.currentIndex - 1);
  }
}

export async function startTest(options) {
  $("#practice-home").hidden = true;
  $("#test-screen").hidden = false;
  document.body.classList.add("test-mode");
  begin(options);
  window.addEventListener("beforeunload", warnBeforeUnload);
  window.addEventListener("keydown", handleTestKeys);
  // The test works without real full screen, so a refusal is harmless.
  try { await document.documentElement.requestFullscreen?.(); } catch { /* Not allowed in this browser. */ }
}

function warnBeforeUnload(event) {
  if (test && !test.submitted) event.preventDefault();
}

// Resolves true when the test has been closed.
export async function leaveTest() {
  if (!test.submitted) {
    const sure = await confirmDialog({ title: "Do you want to leave the test?", text: "Your current answers will be lost if you leave before submitting.", confirm: "Yes, leave", cancel: "No, stay", danger: true });
    if (!sure || !test) return !test;
  }
  clearInterval(test.timer);
  test = null;
  window.removeEventListener("beforeunload", warnBeforeUnload);
  window.removeEventListener("keydown", handleTestKeys);
  document.body.classList.remove("test-mode");
  $("#test-screen").hidden = true;
  $("#test-screen").replaceChildren();
  $("#practice-home").hidden = false;
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
  return true;
}

async function requestSubmit() {
  const left = test.questions.length - answered();
  if (left && !await confirmDialog({ title: "Submit with unanswered questions?", text: `Unanswered questions: ${left}`, confirm: "Submit anyway", cancel: "Keep answering" })) return;
  submit();
}

function showMarks(review) {
  const palette = $$(".palette ol button");
  test.questions.forEach((question, index) => {
    const item = review.get(keyOf(question));
    if (!item) return;
    const card = document.getElementById("question-" + index);
    markAnswers($$(".answer", card), item.correctAnswer, question.selected);
    const note = explanation(item.explanation);
    if (note) card.append(note);
    palette[index].className = !question.selected ? "" : question.selected === item.correctAnswer ? "is-correct" : "is-wrong";
  });
}

function showResults(heading, stats, note, buttons) {
  $("#test-results").replaceChildren(el("section", { class: "results" }, el("h2", {}, heading),
    el("div", { class: "stat-grid" }, stats.map(([value, label]) => el("div", {}, el("strong", {}, value), el("span", {}, label)))), el("p", { class: "muted" }, note), el("div", { class: "actions", style: "margin-top:16px" }, buttons)));
  $("#test-actions").hidden = true;
  $("#test-count").textContent = "Submitted";
  $("#test-timer").hidden = true;
  window.scrollTo({ top: 0 });
}

function nextSteps(review) {
  const { set, minutes, negative, fullSet = test.questions } = test;
  const wrong = test.questions.filter(question => question.selected !== review.get(keyOf(question))?.correctAnswer);
  return [
    wrong.length > 0 && el("button", { type: "button", class: "button", onclick: () => begin({ set, minutes, negative, fullSet, review, practice: true, questions: wrong.map(question => ({ ...question })) }) }, "Retry wrong questions"),
    el("button", { type: "button", class: "button quiet", onclick: () => begin({ set, minutes, negative, questions: fullSet.map(question => ({ ...question })) }) }, "Retake quiz"),
    el("a", { class: "button quiet", href: "/#practice/solutions" }, "See solutions")
  ].filter(Boolean);
}

async function submit() {
  if (!test || test.submitted) return;
  const running = test;
  test.submitted = true;
  // A practice round is checked on this device and not saved.
  if (test.practice) {
    clearInterval(test.timer);
    const right = test.questions.filter(question => question.selected === test.review.get(keyOf(question)).correctAnswer).length;
    showMarks(test.review);
    showResults("Practice round checked", [[right, "Correct"], [test.questions.length, "Questions"]], "This round is not saved to your account.", nextSteps(test.review));
    return;
  }
  const button = $("#submit-test");
  button.disabled = true;
  button.textContent = "Saving result…";
  try {
    const data = await api("/api/quiz/submit", { body: {
      set: String(test.set), negative: test.negative, durationSeconds: Math.max(0, Math.round((Date.now() - test.startedAt) / 1000)),
      answers: test.questions.map(question => ({ set: question.set, number: question.number, choice: question.selected || null }))
    } });
    if (test !== running) return;
    clearInterval(test.timer);
    const review = new Map(data.review.map(item => [keyOf(item), item]));
    const result = data.attempt;
    showMarks(review);
    showResults("Your result is saved", [[`${Number(result.percentage).toFixed(1)}%`, "Percentage"], [result.correct, "Correct"], [result.wrong, "Wrong"], [result.unanswered, "Unanswered"], [result.total, "Total questions"]],
      result.negative ? `Score after negative marking: ${result.score}` : `You attempted ${result.attempted} of ${result.total} questions.`, nextSteps(review));
  } catch (error) {
    if (test !== running) return;
    test.submitted = false;
    button.disabled = false;
    button.textContent = "Submit answers";
    $("#test-results").replaceChildren(el("p", { class: "message bad", style: "margin-top:20px" }, error.message + " Your answers are still here. Try submitting again."));
    window.scrollTo({ top: 0 });
  }
}
