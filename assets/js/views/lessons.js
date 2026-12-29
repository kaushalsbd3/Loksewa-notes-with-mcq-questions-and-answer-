// The Level 7 lessons: a list of subjects with search and progress, and a reader for one subject.
import { $, el } from "../lib/dom.js";
import { doneIn, isDone, loadLessons, setDone } from "../lib/lessons.js";

const WORDS_PER_MINUTE = 180;
const PAPERS = { "Paper I": "Objective · 100 questions in 90 minutes", "Paper II": "Descriptive · 12 questions in 3 hours" };
const MIN_SEARCH_LENGTH = 2;
let subjects = [];

const lessonText = topic => [topic.title, topic.summary, ...topic.points, topic.exam, topic.formula].join(" ");
const countOf = (number, word) => `${number} ${word}${number === 1 ? "" : "s"}`;
const percent = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
const address = (subject, topic) => "/#loksewa/" + subject.slug + (topic ? "/" + topic.code : "");

function toSubject(section) {
  const words = section.topics.map(lessonText).join(" ").split(/\s+/).length;
  return { ...section, slug: section.code.toLowerCase(), minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
}

/* List of subjects */
const subjectCard = subject => {
  const done = doneIn(subject), total = subject.topics.length;
  return el("a", { class: "card subject-card", href: address(subject) },
    el("span", { class: "chip" }, `${subject.marks} marks`), el("h3", {}, subject.title),
    el("p", { class: "small" }, `${countOf(total, "lesson")} · ${subject.minutes} min read`),
    el("div", { class: "card-progress" }, el("div", { class: "meter", "aria-hidden": "true" }, el("span", { style: `width:${percent(done, total)}%` })),
      el("span", { class: "small muted" }, done === total ? "Completed" : done ? `${done} of ${total} done` : "Not started")));
};

function searchResults(query) {
  const found = subjects.flatMap(subject => subject.topics.filter(topic => `${subject.title} ${lessonText(topic)}`.toLowerCase().includes(query)).map(topic => [subject, topic]));
  if (!found.length) return [el("div", { class: "empty" }, el("h3", {}, "No matching lessons"), el("p", {}, "Try a shorter or different word."))];
  return [el("p", { class: "muted", style: "margin-bottom:12px" }, countOf(found.length, "matching lesson")),
    el("div", { class: "list" }, found.map(([subject, topic]) => el("a", { class: "result-link", href: address(subject, topic) },
      el("strong", {}, topic.title), el("span", { class: "small muted" }, `${subject.paper} · ${subject.title}`))))];
}

const subjectLists = () => Object.entries(PAPERS).map(([paper, about]) => {
  const list = subjects.filter(subject => subject.paper === paper);
  return el("section", { class: "paper" }, el("div", { class: "paper-head" }, el("h2", {}, paper), el("p", { class: "muted" }, about)), el("div", { class: "grid three" }, list.map(subjectCard)));
});

export function showIndex() {
  if (!subjects.length) return;
  const total = subjects.reduce((sum, subject) => sum + subject.topics.length, 0);
  const done = subjects.reduce((sum, subject) => sum + doneIn(subject), 0);
  $("#lessons-done").textContent = `${done} of ${total} lessons completed`;
  $("#lessons-percent").textContent = percent(done, total) + "%";
  $("#lessons-meter").style.width = percent(done, total) + "%";
  const query = $("#lesson-search").value.trim().toLowerCase();
  $("#lesson-list").replaceChildren(...query.length >= MIN_SEARCH_LENGTH ? searchResults(query) : subjectLists());
}

/* Reader for one subject */
const lessonId = topic => "lesson-" + topic.code.replace(/\W/g, "-");

const lessonBody = topic => [
  el("p", {}, topic.summary), el("ul", {}, topic.points.map(point => el("li", {}, point))),
  topic.formula && el("p", { class: "formula" }, topic.formula),
  topic.exam && el("p", { class: "self-check" }, el("strong", {}, "Check yourself: "), topic.exam)
];
const lessonTitle = topic => el("h2", {}, el("span", { class: "lesson-code" }, topic.code), topic.title);

function renderReader(subject) {
  const index = subjects.indexOf(subject), total = subject.topics.length;
  const contents = subject.topics.map(topic => el("button", { type: "button", class: isDone(subject, topic) ? "is-done" : null, onclick: () => document.getElementById(lessonId(topic)).scrollIntoView() }, topic.title));
  const count = el("span"), bar = el("span");
  const update = () => { const done = doneIn(subject); count.textContent = `${done} of ${total} lessons completed`; bar.style.width = percent(done, total) + "%"; };
  const nextTo = (other, label) => other && el("a", { class: "button quiet", href: address(other) }, `${label}: ${other.title}`);
  update();
  $("#lesson-reader").replaceChildren(el("div", { class: "wrap reader" },
    el("nav", { class: "reader-toc no-print", "aria-label": "Lessons in this subject" }, el("h2", {}, "In this subject"), el("ol", {}, contents.map(button => el("li", {}, button)))),
    el("article", {},
      el("header", { class: "reader-head" },
        el("nav", { class: "crumbs no-print", "aria-label": "Breadcrumb" }, el("a", { href: "/#loksewa" }, "7th Level Loksewa"), el("span", { "aria-hidden": "true" }, "/"), el("span", { "aria-current": "page" }, subject.title)),
        el("h1", {}, subject.title), el("p", { class: "muted" }, `${subject.paper} · ${subject.marks} marks · ${countOf(total, "lesson")} · ${subject.minutes} min read`),
        subject.description && el("p", {}, subject.description),
        el("div", { class: "reader-progress no-print" }, el("div", {}, el("div", { class: "progress-line" }, count), el("div", { class: "meter" }, bar)),
          el("button", { type: "button", class: "button quiet small", onclick: () => window.print() }, "Print or save as PDF"))),
      subject.topics.map((topic, i) => el("section", { id: lessonId(topic) }, lessonTitle(topic), lessonBody(topic),
        el("label", { class: "check no-print" }, el("input", { type: "checkbox", checked: isDone(subject, topic), onchange: event => {
          setDone(subject, topic, event.target.checked);
          contents[i].classList.toggle("is-done", event.target.checked);
          update();
        } }), "I have completed this lesson"))),
      el("p", { class: "small muted", style: "padding-top:24px" }, "These are supplementary study notes. Always confirm codes, standards and laws against the current official text."),
      el("div", { class: "reader-foot no-print" }, nextTo(subjects[index - 1], "Previous"), nextTo(subjects[index + 1], "Next")))));
}

// Opens "i-t5" or "i-t5/5.2". Returns false when the address is not a subject.
export function openSubject(detail) {
  const [slug, code] = detail.split("/");
  const subject = subjects.find(item => item.slug === slug);
  if (!subject) return false;
  renderReader(subject);
  document.title = subject.title + " | EducationHub";
  const topic = subject.topics.find(item => item.code === code);
  // Waits for the reader to be shown before moving to the lesson.
  if (topic) requestAnimationFrame(() => document.getElementById(lessonId(topic)).scrollIntoView({ behavior: "instant" }));
  return true;
}

function printAll() {
  const sheet = el("div", { id: "print-all" }, el("h1", {}, "7th Level Loksewa · All lessons"),
    subjects.map(subject => el("section", {}, el("h1", {}, `${subject.paper} · ${subject.title}`), subject.topics.map(topic => el("section", {}, lessonTitle(topic), lessonBody(topic))))));
  document.body.append(sheet);
  window.addEventListener("afterprint", () => sheet.remove(), { once: true });
  window.print();
}

export async function init() {
  const list = $("#lesson-list");
  list.replaceChildren(el("div", { class: "grid three" }, Array.from({ length: 6 }, () => el("div", { class: "skeleton" }))));
  try { subjects = (await loadLessons()).sections.map(toSubject); }
  catch (error) {
    list.replaceChildren(el("p", { class: "message bad" }, error.message));
    return; // The syllabus and books still work.
  }
  $("#lesson-search").addEventListener("input", showIndex);
  $("#print-lessons").addEventListener("click", printAll);
}
