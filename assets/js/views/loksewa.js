// 7th Level Loksewa: lessons, the official syllabus, books and Provincial Loksewa.
import { $, el } from "../lib/dom.js";
import { loadLessons } from "../lib/lessons.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, subjectRow } from "../components/resources.js";
import { BOOKS, PROVINCES, PROVINCIAL_GUIDES } from "../data/library.js";
import { CIVPREP_RESOURCES, CIVPREP_ARCHIVES } from "../data/civprepmaster.js";
import { openTopics } from "./topics.js";
import * as lessons from "./lessons.js";

let openTab;
let booksReady = false;

async function fillSources() {
  const data = await loadLessons();
  $("#syllabus-checked").textContent = data.currentness;
  $("#syllabus-sources").replaceChildren(...data.sources.map(source => el("li", {}, el("a", { href: source.url, target: "_blank", rel: "noopener" }, source.title))));
}

// Load local books first, then add verified third-party links from CivPrepMaster.
function externalResourceRow(resource) {
  return el("article", { class: "row-card" },
    el("div", {},
      el("h3", {}, resource.title),
      el("p", {}, resource.description),
      el("p", { class: "small muted" }, resource.status)),
    el("div", { class: "files" },
      el("a", { class: "button small", href: resource.url, target: "_blank", rel: "noopener" }, resource.action)));
}

function fillBooks() {
  if (booksReady) return;
  booksReady = true;
  const sourceNote = el("p", { class: "message", style: "margin-top:16px" },
    "External materials remain hosted by their original providers. Scribd may require sign-in or a subscription. Check the document title and content before relying on it; these links are not EducationHub-authored solutions.");
  $("#book-list").replaceChildren(
    ...groupedRows(BOOKS),
    el("h2", { class: "group-title" }, "CivPrepMaster · external solution materials"),
    el("div", { class: "list" }, CIVPREP_RESOURCES.map(externalResourceRow)),
    el("h2", { class: "group-title" }, "CivPrepMaster · past-question archive"),
    el("div", { class: "list" }, CIVPREP_ARCHIVES.map(externalResourceRow)),
    sourceNote);
}

const provinceCard = ({ name, seat, districts, url }) => el("a", { class: "card province", href: url, target: "_blank", rel: "noopener" },
  el("h3", {}, name), el("p", { class: "small" }, `${seat} · ${districts} districts`), el("span", { class: "text-link" }, new URL(url).hostname));

export async function init(view) {
  $("#provincial-guides").replaceChildren(...PROVINCIAL_GUIDES.map(subjectRow));
  $("#province-list").replaceChildren(...PROVINCES.map(provinceCard));
  openTab = setupPageTabs("loksewa", $('[role="tablist"]', view), {
    lessons: lessons.showIndex,
    syllabus: () => { fillSources().catch(() => { /* The syllabus itself is part of the page. */ }); },
    books: fillBooks
  });
  await lessons.init();
}

// "syllabus" opens a tab; "i-t5", "i-t5/5.2" or "pradesh-engineer-level-7" opens a subject's lessons.
export async function show(detail) {
  const provincial = detail.startsWith("pradesh-");
  const reading = provincial || lessons.openSubject(detail);
  $("#loksewa-index").hidden = reading;
  $("#lesson-reader").hidden = !reading;
  if (provincial) await openTopics($("#lesson-reader"), detail, { page: "loksewa", crumb: ["Provincial Loksewa", "/#loksewa/provincial"] });
  else if (!reading) openTab(detail);
}
