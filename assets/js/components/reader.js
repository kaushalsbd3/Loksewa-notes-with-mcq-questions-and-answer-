// The page for reading one subject: its lessons, a contents list and the student's progress.
import { el } from "../lib/dom.js";
import { doneIn, isDone, setDone } from "../lib/lessons.js";

const WORDS_PER_MINUTE = 180;
export const lessonText = topic => [topic.title, topic.summary, ...topic.points, topic.exam, topic.formula].join(" ");
export const countOf = (number, word) => `${number} ${word}${number === 1 ? "" : "s"}`;
export const percent = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
export const readingMinutes = topics => Math.max(1, Math.round(topics.map(lessonText).join(" ").split(/\\s+/).length / WORDS_PER_MINUTE));

const lessonId = topic => "lesson-" + topic.code.replace(/\\W/g, "-");

// Turns a web address inside a sentence into a link.
const withLinks = text => text.split(/(https:\\/\\/\\S+)/).map(part => part.startsWith("https://") ? el("a", { href: part, target: "_blank", rel: "noopener" }, part) : part);

export const lessonBody = topic => [
  el("p", {}, topic.summary), el("ul", {}, topic.points.map(point => el("li", {}, withLinks(point)))),
  topic.formula && el("p", { class: "formula" }, topic.formula),
  topic.exam && el("p", { class: "self-check" }, el("strong", {}, "Check yourself: "), topic.exam)
];
export const lessonTitle = topic => el("h2", {}, el("span", { class: "lesson-code" }, topic.code), topic.title);

// subject: { code, title, description, topics }. Progress is saved under its code.
// page: { crumb: [title, address], about, previous, next, practice }, where the last three are [title, address].
export function openReader(host, subject, topicCode, { crumb, about, previous, next, practice }) {
  const total = subject.topics.length;
  const scrollTo = topic => {
    document.getElementById(lessonId(topic))?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start"
    });
    mobileToc.open = false;
  };
  const makeContentsButton = topic => el("button", {
    type: "button",
    class: isDone(subject, topic) ? "is-done" : null,
    onclick: () => scrollTo(topic)
  }, topic.title);
  const contents = subject.topics.map(makeContentsButton);
  const mobileContents = subject.topics.map(makeContentsButton);
  const mobileToc = el("details", { class: "reader-mobile-toc no-print" },
    el("summary", {}, `On this page · ${countOf(total, "lesson")}`),
    el("ol", {}, mobileContents.map(button => el("li", {}, button))));
  const count = el("span"), bar = el("span");
  const update = () => {
    const done = doneIn(subject);
    count.textContent = `${done} of ${countOf(total, "lesson")} completed`;
    bar.style.width = percent(done, total) + "%";
  };
  const footLink = (target, label) => target && el("a", { class: "button quiet", href: target[1] }, `${label}: ${target[0]}`);
  update();
  host.replaceChildren(el("div", { class: "wrap reader" },
    el("nav", { class: "reader-toc no-print", "aria-label": "Lessons in this subject" }, el("h2", {}, "In this subject"), el("ol", {}, contents.map(button => el("li", {}, button)))),
    mobileToc,
    el("article", {},
      el("header", { class: "reader-head" },
        el("nav", { class: "crumbs no-print", "aria-label": "Breadcrumb" }, el("a", { href: crumb[1] }, crumb[0]), el("span", { "aria-hidden": "true" }, "/"), el("span", { "aria-current": "page" }, subject.title)),
        el("h1", {}, subject.title), el("p", { class: "muted" }, `${about} · ${countOf(total, "lesson")} · ${readingMinutes(subject.topics)} min read`),
        subject.description && el("p", {}, subject.description),
        el("div", { class: "reader-progress no-print" }, el("div", {}, el("div", { class: "progress-line" }, count), el("div", { class: "meter" }, bar)),
          el("button", { type: "button", class: "button quiet small", onclick: () => window.print() }, "Print or save as PDF"))),
      subject.topics.map((topic, i) => el("section", { id: lessonId(topic) }, lessonTitle(topic), lessonBody(topic),
        el("label", { class: "check no-print" }, el("input", { type: "checkbox", checked: isDone(subject, topic), onchange: event => {
          setDone(subject, topic, event.target.checked);
          contents[i].classList.toggle("is-done", event.target.checked);
          mobileContents[i].classList.toggle("is-done", event.target.checked);
          update();
        } }), "I have completed this lesson"))),
      practice && el("p", { class: "message no-print", style: "margin-top:24px" }, "Finished reading? ", el("a", { href: practice[1] }, practice[0])),
      el("p", { class: "small muted", style: "padding-top:24px" }, "These are supplementary study notes. Always confirm codes, standards and laws against the current official text."),
      el("div", { class: "reader-foot no-print" }, footLink(previous, "Previous"), footLink(next, "Next")))));
  document.title = subject.title + " | EducationHub";
  const topic = subject.topics.find(item => item.code === topicCode);
  // Waits for the reader to be shown before moving to the lesson.
  if (topic) requestAnimationFrame(() => document.getElementById(lessonId(topic))?.scrollIntoView({ behavior: "instant" }));
}
