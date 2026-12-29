// A short quiz that marks each answer straight away. Nothing is saved.
import { $$, el } from "../lib/dom.js";
import { answerButton, explanation, LETTERS, markAnswers } from "./question.js";

export function mountQuickQuiz(host, questions) {
  let index = 0, score = 0;
  host.classList.add("quick-quiz");

  function ask() {
    const question = questions[index];
    const correct = LETTERS[question.options.indexOf(question.correctAnswer)];
    const feedback = el("div", { "aria-live": "polite" });
    const next = el("button", { type: "button", class: "button small", disabled: true, onclick: () => { index++; index < questions.length ? ask() : finish(); } }, index === questions.length - 1 ? "See result" : "Next question");
    const answers = el("div", { class: "list" }, question.options.map((option, i) => answerButton(LETTERS[i], option, event => {
      const selected = event.currentTarget.dataset.choice;
      if (selected === correct) score++;
      markAnswers($$(".answer", answers), correct, selected);
      feedback.replaceChildren(explanation(question.explanation) || "");
      next.disabled = false;
      next.focus();
    })));
    host.replaceChildren(el("span", { class: "small muted" }, `Question ${index + 1} of ${questions.length} · Score ${score}`), el("h3", {}, question.question), answers, feedback, el("div", { class: "actions" }, next));
  }

  function finish() {
    const percent = Math.round(score / questions.length * 100);
    const note = percent >= 80 ? "Excellent work. Keep it up!" : percent >= 50 ? "Good effort. Review the explanations and try again." : "Review the flashcards and explanations, then give it another try.";
    host.replaceChildren(el("h3", {}, "Your score"), el("div", { class: "stat-grid" }, el("div", {}, el("strong", {}, `${score} / ${questions.length}`), el("span", {}, `${percent}%`))), el("p", {}, note),
      el("div", { class: "actions" }, el("button", { type: "button", class: "button small", onclick: () => { index = 0; score = 0; ask(); } }, "Retry quiz")));
  }
  ask();
}
