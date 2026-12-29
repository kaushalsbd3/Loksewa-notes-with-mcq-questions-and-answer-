// Practice MCQs: take a test (it runs in ./test.js), read solutions, or practise without signing in.
import { $, $$, el, icon } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { currentStudent, onSession } from "../session.js";
import { mountFlashcards } from "../components/flashcards.js";
import { mountQuickQuiz } from "../components/quick-quiz.js";
import { setupPageTabs } from "../lib/tabs.js";
import { startTest, testIsRunning, leaveTest } from "./test.js";
import * as solutions from "./solutions.js";

const SETS = [1, 2, 3, 4];
const DEFAULT_COUNT = 100;
let bank = [];
let chosen = null;
let openTab;
let quickReady = false;

const inSet = set => bank.filter(question => question.set === set);
const isValid = question => question && Array.isArray(question.options) && question.options.length === 4 && question.text && question.options.every(option => String(option).trim());

function say(text, type = "") {
  const box = $("#practice-message");
  box.className = "message " + type;
  box.replaceChildren(text);
}

function refresh() {
  $$(".set-choice").forEach((button, index) => {
    const set = SETS[index];
    button.setAttribute("aria-pressed", String(set === chosen));
    $("span", button).textContent = `${bank.length ? inSet(set).length : DEFAULT_COUNT} practice questions`;
  });
  const start = $("#start-test");
  start.textContent = currentStudent() ? "Take test" : "Sign in to take test";
  start.disabled = !!currentStudent() && !(chosen && inSet(chosen).length);
}

async function loadBank() {
  if (!currentStudent()) {
    bank = [];
    say("Sign in with Google to open the question bank and save your marks.");
    return refresh();
  }
  say("Loading the question bank…");
  try {
    bank = (await api("/api/quiz/questions?set=all")).questions.filter(isValid);
    say(chosen ? `Set ${chosen} is ready.` : `${bank.length} questions ready. Choose one of the four sets, then tap Take test.`);
  } catch (error) { say("Question bank unavailable. " + error.message, "bad"); }
  refresh();
}

// Flashcards and a short quiz, loaded the first time the tab is opened.
async function quickPractice() {
  if (quickReady) return;
  quickReady = true;
  const load = name => fetch(`/data/${name}.json`).then(response => response.json()).then(data => data.subjects["structural-engineering"] || []);
  const [cards, quiz] = await Promise.all([load("flashcards"), load("quizzes")]);
  mountFlashcards($("#flashcards"), cards);
  mountQuickQuiz($("#quick-quiz"), quiz);
}

const quickFailed = () => {
  quickReady = false;
  $("#flashcards").replaceChildren(el("p", { class: "message bad" }, "Quick practice could not be loaded. Please try again."));
};

export function init(view) {
  openTab = setupPageTabs("practice", $('[role="tablist"]', view), { solutions: solutions.show, quick: () => quickPractice().catch(quickFailed) });
  $("#set-grid").replaceChildren(...SETS.map(set => el("button", { type: "button", class: "set-choice", "aria-pressed": "false", onclick: () => {
    chosen = set;
    if (bank.length) say(inSet(set).length ? `Set ${set} selected. ${inSet(set).length} questions ready.` : `No questions were found in Set ${set}.`);
    refresh();
  } }, icon("check"), el("strong", {}, `Set ${set}`), el("span"))));
  $("#start-test").addEventListener("click", () => {
    if (!currentStudent()) { location.hash = "#account"; return; }
    startTest({
      set: chosen, questions: inSet(chosen).map(question => ({ ...question })),
      minutes: Number($("#quiz-timer").value), negative: $("#quiz-negative").checked
    });
  });
  refresh();
  onSession(loadBank);
}

export const show = detail => openTab(detail);

// Asks before a running test is abandoned by a link or the Back button.
export const canLeave = () => testIsRunning() ? leaveTest() : true;
