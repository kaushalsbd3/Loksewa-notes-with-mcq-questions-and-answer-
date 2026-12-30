// Shared pieces for study material: a subject with its PDF buttons and lesson links.
import { el } from "../lib/dom.js";
import { pdfButton } from "../lib/pdf-links.js";
import { LESSON_TITLES } from "../data/library.js";

export function lessonLinks(codes = []) {
  if (!codes.length) return null;
  return el("div", { class: "related" }, el("span", { class: "muted" }, "Related Level 7 lessons:"),
    codes.map(code => el("a", { href: "/#loksewa/" + code.toLowerCase() }, LESSON_TITLES[code])));
}

export function subjectRow(subject) {
  return el("article", { class: "row-card" },
    el("div", {}, el("h3", {}, subject.title), el("p", {}, subject.text), lessonLinks(subject.lessons)),
    el("div", { class: "files" }, subject.read && el("a", { class: "button small", href: subject.read, "aria-label": `Read online: ${subject.title}` }, "Read online"), (subject.files || []).map(file =>
      el("div", { class: "file" }, el("span", { class: file.name ? null : "muted" }, file.name || "PDF"), pdfButton(file.pdf, file.name || subject.title)))));
}

export const groupedRows = groups => Object.entries(groups).flatMap(([heading, subjects]) => [
  el("h2", { class: "group-title" }, heading), el("div", { class: "list" }, subjects.map(subjectRow))
]);
