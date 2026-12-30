// Home: a search across every lesson, and the notice board when there is something on it.
import { $, el, formatDate } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { loadLessons } from "../lib/lessons.js";
import { loadStudyTopics } from "../lib/study-topics.js";
import { doneIn } from "../lib/lessons.js";
import { countOf, lessonText } from "../components/reader.js";

const MIN_SEARCH_LENGTH = 2;
const MAX_RESULTS = 12;
let index = null; // Every lesson, loaded when the search is first used.

async function buildIndex() {
  const [level7, study] = await Promise.all([loadLessons(), loadStudyTopics()]);
  const entry = (topic, subject, place, address) => ({ title: topic.title, place: `${place} · ${subject.title}`, address: `${address}/${topic.code}`, text: `${subject.title} ${lessonText(topic)}`.toLowerCase() });
  return [
    ...study.subjects.flatMap(subject => subject.topics.map(topic => entry(topic, subject, subject.level, `/#${subject.slug.startsWith("grade-") ? "grade-11-12" : "loksewa"}/${subject.slug}`))),
    ...level7.sections.flatMap(section => section.topics.map(topic => entry(topic, section, "7th Level Loksewa", "/#loksewa/" + section.code.toLowerCase())))
  ];
}
const loadIndex = () => index ??= buildIndex().catch(error => { index = null; throw error; });

function results(lessons, query) {
  const words = query.split(/\s+/);
  const inTitle = lesson => words.every(word => lesson.title.toLowerCase().includes(word));
  const found = lessons.filter(lesson => words.every(word => lesson.text.includes(word)));
  if (!found.length) return [el("div", { class: "empty" }, el("h3", {}, "No matching lessons"), el("p", {}, "Try a shorter or different word."))];
  // Lessons named after the search come first.
  const shown = [...found.filter(inTitle), ...found.filter(lesson => !inTitle(lesson))].slice(0, MAX_RESULTS);
  return [el("p", { class: "muted" }, countOf(found.length, "matching lesson") + (found.length > MAX_RESULTS ? `. Showing the first ${MAX_RESULTS}; add a word to narrow it down.` : "")),
    ...shown.map(lesson => el("a", { class: "result-link", href: lesson.address }, el("strong", {}, lesson.title), el("span", { class: "small muted" }, lesson.place)))];
}

async function search() {
  const field = $("#home-search"), host = $("#home-results");
  const read = () => field.value.trim().toLowerCase();
  const searching = read().length >= MIN_SEARCH_LENGTH;
  $("#start-paths").hidden = searching;
  host.hidden = !searching;
  if (!searching) return;
  let content;
  try {
    const lessons = await loadIndex();
    if (read().length < MIN_SEARCH_LENGTH) return; // Cleared while the lessons loaded.
    content = results(lessons, read());
  } catch (error) { content = [el("p", { class: "message bad" }, error.message)]; }
  host.replaceChildren(...content);
}

async function showLearningPaths() {
  try {
    const data = await loadStudyTopics();
    const grades = ["Grade 11", "Grade 12"];
    const cards = grades.map(grade => {
      const subjects = data.subjects.filter(subject => subject.level === grade);
      const total = subjects.reduce((sum, subject) => sum + subject.topics.length, 0);
      const done = subjects.reduce((sum, subject) => sum + doneIn(subject), 0);
      const progress = total ? Math.round(done / total * 100) : 0;
      return el("article", { class: "home-course-card" },
        el("div", { class: "home-course-head" },
          el("div", {}, el("span", { class: "chip" }, grade), el("h3", {}, grade + " Civil Engineering")),
          el("span", { class: "home-course-total" }, countOf(subjects.length, "subject"))),
        el("p", { class: "small muted" }, `${subjects.length} subjects · ${countOf(total, "lesson")}`),
        el("div", { class: "home-course-progress" },
          el("div", {}, el("span", {}, done ? `${done} of ${total} lessons completed` : "Your progress"), el("strong", {}, progress + "%")),
          el("div", { class: "meter" }, el("span", { style: `width:${progress}%` }))),
        el("div", { class: "home-course-subjects" }, subjects.map(subject => {
          const completed = doneIn(subject);
          return el("a", { href: `/#grade-11-12/${subject.slug}` },
            el("span", {}, subject.title),
            el("span", { class: "home-course-subject-progress" }, `${completed}/${subject.topics.length}`),
            el("span", { class: "home-course-arrow", "aria-hidden": "true" }, "→"));
        })),
        el("a", { class: "home-course-footer", href: "/#grade-11-12" }, "Explore " + grade + " subjects →"));
    });
    $("#home-learning-list").replaceChildren(...cards);
    $("#home-learning").hidden = !cards.length;
  } catch { /* Keep the homepage usable if the learning catalogue is unavailable. */ }
}

async function showNotices() {
  const { notices } = await api("/api/notices").catch(() => ({ notices: [] }));
  if (!notices?.length) return;
  $("#home-notice-list").replaceChildren(...notices.slice(0, 3).map(notice =>
    el("article", { class: "card" }, el("p", { class: "pre" }, notice.message), el("span", { class: "small muted" }, formatDate(notice.createdAt)))));
  $("#home-notices").hidden = false;
}

export async function init() {
  $("#home-search").addEventListener("input", search);
  $("#home-search-form").addEventListener("submit", event => { event.preventDefault(); search(); });
  search(); // The browser may have filled the box in after going back.
  await Promise.all([showLearningPaths(), showNotices()]);
}
