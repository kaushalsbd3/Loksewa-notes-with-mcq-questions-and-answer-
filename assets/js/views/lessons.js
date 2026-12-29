// The Level 7 lessons: a list of subjects with search and progress, and a reader for one subject.
import { $, el } from "../lib/dom.js";
import { doneIn, loadLessons } from "../lib/lessons.js";
import { countOf, lessonBody, lessonText, lessonTitle, openReader, percent, readingMinutes } from "../components/reader.js";

const PAPERS = { "Paper I": "Objective · 100 questions in 90 minutes", "Paper II": "Descriptive · 12 questions in 3 hours" };
const MIN_SEARCH_LENGTH = 2;
let subjects = [];

const address = (subject, topic) => "/#loksewa/" + subject.slug + (topic ? "/" + topic.code : "");

const toSubject = section => ({ ...section, slug: section.code.toLowerCase(), minutes: readingMinutes(section.topics) });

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
// Opens "i-t5" or "i-t5/5.2". Returns false when the address is not a subject.
export function openSubject(detail) {
  const [slug, code] = detail.split("/");
  const index = subjects.findIndex(item => item.slug === slug);
  if (index < 0) return false;
  const subject = subjects[index], link = other => other && [other.title, address(other)];
  openReader($("#lesson-reader"), subject, code, {
    crumb: ["7th Level Loksewa", "/#loksewa"], about: `${subject.paper} · ${subject.marks} marks`,
    previous: link(subjects[index - 1]), next: link(subjects[index + 1])
  });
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
