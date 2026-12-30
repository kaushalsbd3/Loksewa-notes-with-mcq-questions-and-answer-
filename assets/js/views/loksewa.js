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

// External files stay with their original hosts. Show previews in-page where supported,
// while always retaining a direct link because Scribd may block embeds or require sign-in.
function externalResourceRow(resource) {
  const preview = resource.previewUrl
    ? el("div", { class: "external-preview", style: "margin-top:12px;aspect-ratio:4/3;min-height:260px;overflow:hidden;border:1px solid var(--border, #8884);border-radius:12px" },
        el("iframe", {
          src: resource.previewUrl,
          title: resource.title,
          loading: "lazy",
          referrerpolicy: "strict-origin-when-cross-origin",
          allowfullscreen: "true",
          style: "width:100%;height:100%;min-height:260px;border:0"
        }))
    : null;
  return el("article", { class: "row-card" },
    el("div", {},
      el("h3", {}, resource.title),
      el("p", {}, resource.description),
      el("p", { class: "small muted" }, resource.status)),
    preview,
    el("div", { class: "files" },
      el("a", { class: "button small", href: resource.url, target: "_blank", rel: "noopener" }, resource.action)));
}

function fillBooks() {
  if (booksReady) return;
  booksReady = true;
  const sourceNote = el("p", { class: "message", style: "margin-top:16px" },
    "These are learning links and previews, not files hosted by EducationHub. Scribd or other providers may require sign-in/subscription and may disable embedding or downloads. If an embedded preview is blank, use Open on Scribd / Open original PDF. EducationHub does not bypass provider access controls.");
  $("#book-list").replaceChildren(
    ...groupedRows(BOOKS),
    el("h2", { class: "group-title" }, "CivPrepMaster · read resources here"),
    el("div", { class: "list" }, CIVPREP_RESOURCES.map(externalResourceRow)),
    el("h2", { class: "group-title" }, "More CivPrepMaster resources"),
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
