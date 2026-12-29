// Study Notes: short outlines, each with its PDF and the lessons that explain it.
import { $, el } from "../lib/dom.js";
import { pdfButton } from "../lib/pdf-links.js";
import { STUDY_NOTES } from "../data/library.js";

const noteCard = (note, index) => el("article", { class: "card reveal", style: `--i:${index % 3}` },
  el("span", { class: "chip" }, note.tag), el("h2", { class: "card-title" }, note.title), el("p", {}, note.text),
  note.links && el("ul", { class: "link-list" }, note.links.map(([label, href]) => el("li", {}, el("a", { href }, label)))),
  note.pdf && el("div", { class: "card-foot" }, el("span", { class: "small muted" }, "PDF notes"), pdfButton(note.pdf, note.title, "Open notes")));

export function init() { $("#notes-grid").replaceChildren(...STUDY_NOTES.map(noteCard)); }
