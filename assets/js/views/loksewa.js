// 7th Level Loksewa: lessons, the official syllabus and books.
import { $, el } from "../lib/dom.js";
import { loadLessons } from "../lib/lessons.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows } from "../components/resources.js";
import { BOOKS } from "../data/library.js";
import * as lessons from "./lessons.js";

let openTab;
let booksReady = false;

async function fillSources() {
  const data = await loadLessons();
  $("#syllabus-checked").textContent = data.currentness;
  $("#syllabus-sources").replaceChildren(...data.sources.map(source => el("li", {}, el("a", { href: source.url, target: "_blank", rel: "noopener" }, source.title))));
}

// Looks up the book files the first time the tab is opened.
function fillBooks() {
  if (booksReady) return;
  booksReady = true;
  $("#book-list").replaceChildren(...groupedRows(BOOKS));
}

export async function init(view) {
  openTab = setupPageTabs("loksewa", $('[role="tablist"]', view), {
    lessons: lessons.showIndex,
    syllabus: () => { fillSources().catch(() => { /* The syllabus itself is part of the page. */ }); },
    books: fillBooks
  });
  await lessons.init();
}

// "syllabus" opens a tab; "i-t5" or "i-t5/5.2" opens a subject's lessons.
export function show(detail) {
  const reading = lessons.openSubject(detail);
  $("#loksewa-index").hidden = reading;
  $("#lesson-reader").hidden = !reading;
  if (!reading) openTab(detail);
}
