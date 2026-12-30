// Solutions tab: each set opens after the student has submitted it once.
import { $, $$, el } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { currentStudent, loadSession } from "../session.js";
import { answerButton, explanation, LETTERS, markAnswers } from "../components/question.js";

let set = 1;
let onlyWrong = false;

const notice = (title, text, href, label) => el("div", { class: "empty" }, el("h2", {}, title), el("p", {}, text), el("a", { class: "button", href }, label));

function solution(item) {
  const buttons = item.options.map((option, i) => answerButton(LETTERS[i], option));
  markAnswers(buttons, item.answer, item.selected);
  return el("article", { class: "solution" }, el("h3", {}, `${item.number}. ${item.text}`), el("div", { class: "answers" }, buttons), explanation(item.explanation));
}

function renderList(host, items) {
  const wrong = items.filter(item => item.selected !== item.answer);
  const shown = onlyWrong ? wrong : items;
  const correct = items.length - wrong.length;
  host.replaceChildren(
    el("div", { class: "solution-summary" },
      el("div", { class: "stat-grid" },
        el("div", {}, el("strong", {}, String(correct)), el("span", {}, "Correct")),
        el("div", {}, el("strong", {}, String(wrong.length)), el("span", {}, "Missed")),
        el("div", {}, el("strong", {}, String(items.length)), el("span", {}, "Reviewed"))),
      el("button", { type: "button", class: "button quiet small", onclick: () => window.print() }, "Print review")),
    el("label", { class: "check" }, el("input", { type: "checkbox", checked: onlyWrong, onchange: event => { onlyWrong = event.target.checked; renderList(host, items); } }), `Show only the ${wrong.length} I missed in my latest attempt`),
    ...shown.length ? shown.map(solution) : [el("p", { class: "message ok" }, "You answered every question in this set correctly.")]);
}

async function open(host) {
  const requested = set;
  host.replaceChildren(el("div", { class: "skeleton" }));
  let content;
  try {
    const { solutions } = await api("/api/quiz/solutions?set=" + requested);
    if (requested === set) renderList(host, solutions);
    return;
  } catch (error) {
    content = error.status === 403
      ? notice(`Set ${requested} is still locked`, "Submit this set once and every answer will open here, with explanations where your teacher has added them.", "/#practice", "Take a test")
      : el("p", { class: "message bad" }, error.message);
  }
  if (requested === set) host.replaceChildren(content);
}

export async function show() {
  const body = $("#solutions-body");
  await loadSession();
  if (!currentStudent()) {
    body.replaceChildren(notice("Sign in to view solutions", "Solutions follow your own attempts, so you can see what you answered beside the correct option.", "/#account", "Sign in"));
    return;
  }
  const host = el("div");
  const buttons = LETTERS.map((_, i) => el("button", { type: "button", class: "tab", "aria-pressed": String(i + 1 === set), onclick: event => {
    set = i + 1;
    $$(".tab", bar).forEach(button => button.setAttribute("aria-pressed", String(button === event.currentTarget)));
    open(host);
  } }, `Set ${i + 1}`));
  const bar = el("div", { class: "tabs", role: "group", "aria-label": "Choose a question set" }, buttons);
  body.replaceChildren(bar, host);
  await open(host);
}
