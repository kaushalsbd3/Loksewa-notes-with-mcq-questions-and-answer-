// Drawing questions and their marked answers. Used by tests and solutions.
import { el } from "../lib/dom.js";

export const LETTERS = ["a", "b", "c", "d"];

export function answerButton(letter, text, onclick) {
  return el("button", {
    type: "button",
    class: "answer",
    "data-choice": letter,
    "aria-label": `Answer ${letter.toUpperCase()}: ${text}`,
    "aria-pressed": "false",
    onclick
  }, el("b", {}, letter.toUpperCase()), el("span", {}, text));
}

export function markAnswers(buttons, correct, selected) {
  for (const button of buttons) {
    const letter = button.dataset.choice;
    button.disabled = true;
    const verdict = letter === correct ? (letter === selected ? "Your answer · Correct" : "Correct answer") : letter === selected ? "Your answer" : "";
    button.classList.toggle("correct", letter === correct);
    button.classList.toggle("incorrect", letter === selected && letter !== correct);
    if (verdict) button.append(el("span", { class: "verdict" }, verdict));
  }
}

export const explanation = text => text && el("p", { class: "message explanation" }, el("strong", {}, "Explanation: "), text);
