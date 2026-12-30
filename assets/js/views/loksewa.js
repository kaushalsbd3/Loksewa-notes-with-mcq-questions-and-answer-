// 7th Level Loksewa: lessons, the official syllabus, books and Provincial Loksewa.
import { $, el } from "../lib/dom.js";
import { loadLessons } from "../lib/lessons.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, subjectRow } from "../components/resources.js";
import { BOOKS, PROVINCES, PROVINCIAL_GUIDES } from "../data/library.js";
import { CIVPREP_RESOURCES, CIVPREP_ARCHIVES, CIVIL_PAST_PAPERS, PAST_PAPER_REGIONS, CIVIL_SOLUTION_GUIDES } from "../data/civprepmaster.js";
import { CIVPREP_TOPIC_RESOURCES } from "../data/civprep-topic-library.js";
import { CIVPREP_SOLUTION_SUBJECTS, CIVPREP_SOLUTION_NAV } from "../data/civprepmaster-solutions.js";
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
      resource.category ? el("p", { class: "small muted" }, resource.category) : null,
      el("p", {}, resource.description),
      el("p", { class: "small muted" }, resource.status)),
    preview,
    el("div", { class: "files" },
      el("a", { class: "button small", href: resource.url, target: "_blank", rel: "noopener" }, resource.action)));
}


function fillPastPaperBank() {
  const host = el("section", { class: "past-paper-bank" });
  const heading = el("h2", { class: "group-title" }, "Past question papers · Federal & Pradesh Level 7");
  const intro = el("p", { class: "small muted" }, "Browse papers by examining authority and province. The links open the original publisher; EducationHub stores only the index, not the documents.");
  const search = el("input", { class: "input", type: "search", placeholder: "Search subject, date, authority or source…", "aria-label": "Search past question papers" });
  const region = el("select", { class: "input", "aria-label": "Filter by province or authority" },
    el("option", { value: "All" }, "All provinces & authorities"),
    ...PAST_PAPER_REGIONS.map(name => el("option", { value: name }, name)));
  const category = el("select", { class: "input", "aria-label": "Filter paper category" },
    el("option", { value: "All" }, "All paper categories"),
    el("option", { value: "PSC" }, "Federal & Pradesh PSC"),
    el("option", { value: "NEA" }, "NEA / other employers"));
  const count = el("p", { class: "small muted", role: "status", "aria-live": "polite" });
  const results = el("div", { class: "list" });
  const note = el("p", { class: "message small" },
    "Coverage note: indexed Level 7 papers are available for Federal, Koshi, Madhesh, Bagmati, Gandaki and Karnali. For Lumbini, the official 7th Level syllabus is linked, but no verified Civil 7th Level past paper was located in the sources checked. For Sudurpashchim, a 2082/07/26 video discussion is listed as an unverified lead, not as a verified paper copy. Mapped worked solutions are currently available for Federal 2079/10/19, Madhesh 2081/12/24, Bagmati 2079/10/04 and 2079/10/29, Koshi 2080/10/27, Gandaki 2080/10/14 and Karnali 2079/12/13. These are EducationHub study explanations, not official PSC answer keys. Older or mixed-subgroup entries are labelled; confirm the original notice before relying on them.");
  function render() {
    const q = search.value.trim().toLowerCase();
    const r = region.value;
    const cat = category.value;
    const found = CIVIL_PAST_PAPERS.filter(p => {
      const text = [p.title, p.authority, p.region, p.level, p.date, p.paper, p.source].join(" ").toLowerCase();
      return (r === "All" || p.region === r) &&
        (cat === "All" || (cat === "NEA" ? p.region === "NEA" : p.region !== "NEA")) &&
        (!q || text.includes(q));
    });
    count.textContent = found.length + " paper" + (found.length === 1 ? "" : "s") + " found";
    results.replaceChildren(...found.map(p => {
      const guides = CIVIL_SOLUTION_GUIDES.filter(g => g.paperDate === p.date && g.authority === p.authority);
      const solutionPanel = guides.length ? el("details", { class: "solution-details", style: "margin-top:12px;padding:12px;border:1px solid var(--border, #8884);border-radius:10px" },
        el("summary", { style: "cursor:pointer;font-weight:600" }, guides.length + " mapped worked solution" + (guides.length === 1 ? "" : "s")),
        ...guides.map(g => el("section", { style: "padding-top:12px" },
          el("h4", {}, g.questionNo + " · " + g.subject),
          el("p", {}, g.question),
          el("p", { class: "small muted" }, g.status),
          el("ol", {}, ...g.answer.map(point => el("li", { style: "margin:6px 0" }, point))),
          el("a", { href: g.sourceUrl, target: "_blank", rel: "noopener noreferrer", class: "text-link" }, g.sourceLabel))))
        : null;
      return el("article", { class: "row-card" },
        el("div", {},
          el("h3", {}, p.title),
          el("p", { class: "small muted" }, p.authority + " · " + p.region + " · " + p.level),
          el("p", {}, p.date + " · " + p.paper),
          el("p", { class: "small muted" }, "Source: " + p.source)),
        el("div", { class: "files" },
          el("a", { class: "button small", href: p.url, target: "_blank", rel: "noopener noreferrer" }, "Open original paper")),
        solutionPanel);
    }));
    if (!found.length) {
      const empty = el("p", { class: "message" }, "No matching papers are indexed yet. Try another province or search term.");
      const selectedProvince = PROVINCES.find(p => p.name === r);
      const officialUrl = selectedProvince?.url || (r === "Federal" ? "https://psc.gov.np/" : null);
      results.append(empty);
      if (officialUrl) results.append(el("p", { class: "small" },
        el("a", { href: officialUrl, target: "_blank", rel: "noopener noreferrer" }, "Check the official " + r + " Public Service Commission website for new notices and papers")));
    }
  }
  search.addEventListener("input", render);
  region.addEventListener("change", render);
  category.addEventListener("change", render);
  host.append(heading, intro,
    el("div", { class: "paper-filters", style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:14px 0" }, search, region, category),
    count, results, note);
  render();
  return host;
}


function topicDocumentCard(resource) {
  const card = el("details", { class: "row-card topic-document-card" });
  const summary = el("summary", { style: "cursor:pointer;list-style: none;display:flex;align-items:center;justify-content:space-between;gap:12px" },
    el("div", {},
      el("h3", {}, resource.title),
      el("p", { class: "small muted" }, resource.topic + " · " + resource.type),
      el("p", {}, resource.description),
      el("p", { class: "small muted" }, resource.status)),
    el("span", { class: "text-link" }, "Load document"));
  const previewHost = resource.previewUrl
    ? el("div", { class: "external-preview", style: "margin-top:12px;aspect-ratio:4/3;min-height:300px;overflow:hidden;border:1px solid var(--border, #8884);border-radius:12px" })
    : null;
  const documentLinks = Array.isArray(resource.documents) && resource.documents.length
    ? el("div", { class: "files topic-document-links" }, ...resource.documents.map(document => el("a", { class: "button small", href: document.url, target: "_blank", rel: "noopener noreferrer" }, document.title)))
    : el("div", { class: "files" }, el("a", { class: "button small", href: resource.url, target: "_blank", rel: "noopener noreferrer" }, resource.previewUrl ? "Open original source" : "Open study document"));
  let loaded = false;
  card.addEventListener("toggle", () => {
    if (!card.open || loaded || !resource.previewUrl || !previewHost) return;
    loaded = true;
    previewHost.append(el("iframe", {
      src: resource.previewUrl,
      title: resource.title,
      loading: "lazy",
      referrerpolicy: "strict-origin-when-cross-origin",
      allowfullscreen: "true",
      style: "width:100%;height:100%;min-height:300px;border:0"
    }));
  });
  card.append(summary, ...(previewHost ? [previewHost] : []), documentLinks);
  return card;
}

function fillTopicDocumentLibrary() {
  const section = el("section", { class: "topic-document-library" });
  const coverage = el("p", { class: "message small" },
    "These independently curated supplementary references come from universities, open-textbook publishers and Nepal-focused study sites. They are separate from the resources actually published in the CivPrepMaster Solutions catalogue above.");
  const intro = el("p", { class: "message small" },
    "Documents are matched to the Civil Engineering subject names used in the Loksewa study structure. Previews load from their original hosts inside EducationHub when embedding is permitted. Scribd, Google Drive and other providers may require sign-in or block embeds; use the original-source link if a preview is unavailable. Files are not copied to EducationHub servers.");
  const search = el("input", { class: "input", type: "search", placeholder: "Search topic or document…", "aria-label": "Search topic documents" });
  const topicNames = [...new Set(CIVPREP_TOPIC_RESOURCES.map(resource => resource.topic))];
  const topic = el("select", { class: "input", "aria-label": "Filter documents by topic" },
    el("option", { value: "All" }, "All topics"),
    ...topicNames.map(name => el("option", { value: name }, name)));
  const count = el("p", { class: "small muted", role: "status", "aria-live": "polite" });
  const results = el("div", { class: "list" });
  function render() {
    const q = search.value.trim().toLowerCase();
    const selected = topic.value;
    const found = CIVPREP_TOPIC_RESOURCES.filter(resource => {
      const text = [resource.title, resource.topic, resource.type, resource.description, resource.status, resource.provider].join(" ").toLowerCase();
      return (selected === "All" || resource.topic === selected) && (!q || text.includes(q));
    });
    count.textContent = found.length + " topic-matched document" + (found.length === 1 ? "" : "s");
    results.replaceChildren(...found.map(topicDocumentCard));
  }
  search.addEventListener("input", render);
  topic.addEventListener("change", render);
  section.append(
    el("h2", { class: "group-title" }, "Additional curated study references"),
    coverage,
    intro,
    el("div", { class: "paper-filters", style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:14px 0" }, search, topic),
    count,
    results
  );
  render();
  return section;
}

function fillCivPrepSolutions() {
  const section = el("section", { class: "civprep-solutions" });
  const search = el("input", { class: "input", type: "search", placeholder: "Find a subject…", "aria-label": "Search CivPrepMaster solution subjects" });
  const count = el("p", { class: "small muted", role: "status", "aria-live": "polite" });
  const results = el("div", { class: "list civprep-solution-subjects" });
  const linkCount = CIVPREP_SOLUTION_SUBJECTS.reduce((total, subject) => total + subject.resources.length, 0);
  const note = el("p", { class: "message small" },
    `The source catalogue lists ${CIVPREP_SOLUTION_SUBJECTS.length} subjects. It currently publishes ${linkCount} subject-specific solution links; the other subjects are marked “Solutions coming soon” on the original site. Links open at their original publishers.`);
  const source = el("a", { href: "https://arunpanthi.com.np/Resources/Solutions/", target: "_blank", rel: "noopener noreferrer" }, "Open original CivPrepMaster Solutions catalogue ↗");
  const related = el("nav", { class: "link-list civprep-related-links", "aria-label": "Related CivPrepMaster resources" },
    ...CIVPREP_SOLUTION_NAV.map(item => el("a", { href: item.url, target: "_blank", rel: "noopener noreferrer" }, item.title)));
  function render() {
    const query = search.value.trim().toLowerCase();
    const found = CIVPREP_SOLUTION_SUBJECTS.filter(subject =>
      !query || subject.name.toLowerCase().includes(query) ||
      subject.resources.some(resource => resource.title.toLowerCase().includes(query)));
    count.textContent = `${found.length} of ${CIVPREP_SOLUTION_SUBJECTS.length} subjects · ${linkCount} published source links`;
    results.replaceChildren(...found.map(subject => {
      const details = el("details", { class: "row-card civprep-solution-subject" });
      const published = subject.resources.length > 0;
      const summary = el("summary", {},
        el("span", {}, subject.name),
        el("span", { class: "small muted" }, published ? `${subject.resources.length} source link` : "Not published yet"));
      const body = published
        ? el("div", {}, ...subject.resources.flatMap(resource => [
            el("div", { class: "files" }, el("a", { class: "button small", href: resource.url, target: "_blank", rel: "noopener noreferrer" }, resource.title)),
            ...(resource.note ? [el("p", { class: "small muted" }, resource.note)] : [])
          ]))
        : el("p", { class: "small muted" }, "CivPrepMaster currently marks this subject’s solutions as coming soon. No document link is listed here.");
      details.append(summary, body);
      return details;
    }));
  }
  search.addEventListener("input", render);
  section.append(
    el("h2", { class: "group-title" }, "CivPrepMaster Solutions · source catalogue"),
    note,
    el("div", { class: "paper-filters", style: "display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:14px 0" }, search),
    count,
    results,
    el("p", { class: "small" }, source),
    el("h3", { class: "group-title" }, "Related CivPrepMaster libraries"),
    related
  );
  render();
  return section;
}

function fillBooks() {
  if (booksReady) return;
  const bookList = $("#book-list");
  if (!bookList) return;
  booksReady = true;
  const sourceNote = el("p", { class: "message", style: "margin-top:16px" },
    "External resources remain on their original websites; EducationHub does not download or rehost them. Some providers may require sign-in or limit previews. Always check the exam authority, level and date before treating a paper as an official Level 7 question.");
  const supplementary = el("details", { class: "topic-document-library-details" },
    el("summary", {}, "Additional curated references from independent sources"),
    el("p", { class: "small muted" }, "This optional collection is separate from the CivPrepMaster Solutions catalogue. Expand it to search supplementary notes, open textbooks, university resources and document libraries."),
    fillTopicDocumentLibrary(),
    el("h3", { class: "group-title" }, "Other external study resources · past papers & practice"),
    el("div", { class: "list" }, CIVPREP_RESOURCES.filter(resource => !["CEM Manual", "Applied Dynamics Manual", "Project Management resource (source listing)"].includes(resource.title)).map(externalResourceRow)),
    el("h3", { class: "group-title" }, "Document libraries & syllabus references"),
    el("div", { class: "list" }, CIVPREP_ARCHIVES.map(externalResourceRow))
  );
  bookList.replaceChildren(
    ...groupedRows(BOOKS),
    fillCivPrepSolutions(),
    supplementary,
    fillPastPaperBank(),
    sourceNote
  );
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