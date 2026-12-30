// The learning workspace for a subject: structured lessons, navigation and saved progress.
import { el } from "../lib/dom.js";
import { doneIn, isDone, setDone } from "../lib/lessons.js";

const WORDS_PER_MINUTE = 180;
let activeObserver = null;
export const lessonText = topic => [topic.title, topic.summary, ...topic.points, topic.exam, topic.formula].join(" ");
export const countOf = (number, word) => `${number} ${word}${number === 1 ? "" : "s"}`;
export const percent = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
export const readingMinutes = topics => Math.max(1, Math.round(topics.map(lessonText).join(" ").split(/\s+/).length / WORDS_PER_MINUTE));

const lessonId = topic => "lesson-" + topic.code.replace(/\W/g, "-");
const withLinks = text => text.split(/(https:\/\/\S+)/).map(part =>
  part.startsWith("https://") ? el("a", { href: part, target: "_blank", rel: "noopener" }, part) : part);

export const lessonBody = topic => [
  topic.summary && el("p", { class: "reader-topic-summary" }, topic.summary),
  topic.points?.length && el("ul", { class: "reader-topic-points" }, topic.points.map(point => el("li", {}, withLinks(point)))),
  topic.formula && el("div", { class: "reader-formula-wrap" },
    el("span", { class: "reader-content-label" }, "KEY FORMULA"),
    el("p", { class: "formula" }, topic.formula)),
  topic.exam && el("aside", { class: "reader-self-check" },
    el("span", { class: "reader-content-label" }, "CHECK YOUR UNDERSTANDING"),
    el("p", {}, topic.exam))
];
export const lessonTitle = topic => el("h2", {}, el("span", { class: "lesson-code" }, topic.code), topic.title);

// subject: { code, title, description, topics }. Progress is saved under its code.
export function openReader(host, subject, topicCode, { crumb, about, previous, next, practice }) {
  activeObserver?.disconnect();
  activeObserver = null;
  const total = subject.topics.length;
  const scrollTo = topic => {
    document.getElementById(lessonId(topic))?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
    mobileToc.open = false;
  };
  const makeContentsButton = topic => el("button", {
    type: "button",
    "data-topic-code": topic.code,
    class: isDone(subject, topic) ? "is-done" : null,
    "aria-current": topic.code === topicCode ? "location" : null,
    onclick: () => scrollTo(topic)
  }, el("span", { class: "reader-toc-code" }, topic.code), el("span", {}, topic.title));
  const contents = subject.topics.map(makeContentsButton);
  const mobileContents = subject.topics.map(makeContentsButton);
  const mobileToc = el("details", { class: "reader-mobile-toc no-print" },
    el("summary", {}, el("span", {}, "Course contents"), el("span", { class: "reader-mobile-count" }, countOf(total, "lesson"))),
    el("ol", {}, mobileContents.map(button => el("li", {}, button))));
  const count = el("span"), bar = el("span"), percentage = el("strong");
  const mobileCount = el("span"), mobileBar = el("span"), mobilePercentage = el("strong");
  const update = () => {
    const done = doneIn(subject), value = percent(done, total);
    for (const label of [count, mobileCount]) label.textContent = `${done} of ${total} lessons completed`;
    for (const label of [percentage, mobilePercentage]) label.textContent = value + "%";
    for (const meter of [bar, mobileBar]) meter.style.width = value + "%";
  };
  const footLink = (target, label) => target && el("a", { class: "reader-next-link", href: target[1] },
    el("span", {}, label), el("strong", {}, target[0]), el("span", { "aria-hidden": "true" }, "→"));
  const sections = subject.topics.map((topic, i) => el("section", {
    id: lessonId(topic), class: "reader-lesson", "aria-labelledby": lessonId(topic) + "-title"
  },
    el("div", { class: "reader-lesson-kicker" },
      el("span", {}, `LESSON ${String(i + 1).padStart(2, "0")}`),
      el("span", {}, topic.code)),
    el("div", { id: lessonId(topic) + "-title", class: "reader-lesson-title" }, lessonTitle(topic)),
    el("div", { class: "reader-lesson-body" }, lessonBody(topic)),
    el("label", { class: "check reader-complete no-print" },
      el("input", { type: "checkbox", checked: isDone(subject, topic), onchange: event => {
        setDone(subject, topic, event.target.checked);
        contents[i].classList.toggle("is-done", event.target.checked);
        mobileContents[i].classList.toggle("is-done", event.target.checked);
        update();
      } }), "Mark this lesson as completed")));
  update();
  host.replaceChildren(el("div", { class: "wrap reader" },
    el("aside", { class: "reader-sidebar no-print" },
      el("a", { class: "reader-back-link", href: crumb[1] }, "← Back to " + crumb[0]),
      el("div", { class: "reader-sidebar-course" },
        el("span", { class: "reader-sidebar-kicker" }, about),
        el("h2", {}, subject.title),
        el("div", { class: "reader-sidebar-progress" },
          el("div", { class: "reader-progress-label" }, count, percentage),
          el("div", { class: "meter" }, bar))),
      el("nav", { class: "reader-toc", "aria-label": "Lessons in this subject" },
        el("h3", {}, "Course contents"),
        el("ol", {}, contents.map(button => el("li", {}, button))))),
    mobileToc,
    el("article", { class: "reader-main" },
      el("header", { class: "reader-head" },
        el("nav", { class: "crumbs no-print", "aria-label": "Breadcrumb" },
          el("a", { href: crumb[1] }, crumb[0]), el("span", { "aria-hidden": "true" }, "/"),
          el("span", { "aria-current": "page" }, subject.title)),
        el("span", { class: "reader-eyebrow" }, "SUBJECT LEARNING PATH"),
        el("h1", {}, subject.title),
        subject.description && el("p", { class: "reader-intro" }, subject.description),
        el("div", { class: "reader-course-meta" },
          el("span", {}, countOf(total, "lesson")),
          el("span", {}, readingMinutes(subject.topics) + " min total reading"),
          el("span", {}, "Self-paced learning")),
        el("div", { class: "reader-mobile-progress no-print" },
          el("div", { class: "reader-progress-label" }, mobileCount, mobilePercentage),
          el("div", { class: "meter" }, mobileBar))),
      el("div", { class: "reader-lessons" }, sections),
      practice && el("div", { class: "reader-practice-cta no-print" },
        el("div", {}, el("strong", {}, "Ready to check your understanding?"),
          el("p", {}, "Reinforce what you have learned with a short practice activity.")),
        el("a", { class: "button", href: practice[1] }, practice[0])),
      el("p", { class: "reader-disclaimer small muted" },
        "Use the prescribed curriculum and current official standards as your primary reference. These learning notes are supplementary."),
      el("nav", { class: "reader-foot no-print", "aria-label": "Subject navigation" },
        footLink(previous, "Previous subject"), footLink(next, "Next subject")))));
  document.title = subject.title + " | EducationHub";
  if (typeof IntersectionObserver !== "undefined") {
    activeObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const code = subject.topics.find(topic => lessonId(topic) === visible.target.id)?.code;
      if (!code) return;
      [...contents, ...mobileContents].forEach(button => {
        const active = button.dataset.topicCode === code;
        if (active) button.setAttribute("aria-current", "location");
        else button.removeAttribute("aria-current");
      });
    }, { rootMargin: "-18% 0px -68% 0px", threshold: [0, .2, .5, 1] });
    sections.forEach(section => activeObserver.observe(section));
  }
  const topic = subject.topics.find(item => item.code === topicCode);
  if (topic) requestAnimationFrame(() => document.getElementById(lessonId(topic))?.scrollIntoView({ behavior: "auto" }));
}
