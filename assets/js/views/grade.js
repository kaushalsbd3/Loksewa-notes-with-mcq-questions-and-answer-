// Grade 11–12: subjects, question papers and the CDC curriculum.
import { $, el } from "../lib/dom.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, groupedSubjectCards, subjectRow } from "../components/resources.js";
import { openTopics } from "./topics.js";
import { SCHOOL_CURRICULUM, SCHOOL_PAPERS, SCHOOL_SUBJECTS } from "../data/library.js";

let openTab;

function renderSubjects(query = "") {
  const term = query.trim().toLocaleLowerCase();
  const groups = Object.fromEntries(Object.entries(SCHOOL_SUBJECTS).map(([grade, subjects]) => [
    grade,
    subjects.filter(subject => !term || `${grade} ${subject.title} ${subject.text}`.toLocaleLowerCase().includes(term))
  ]).filter(([, subjects]) => subjects.length));
  const count = Object.values(groups).reduce((total, subjects) => total + subjects.length, 0);
  $("#grade-subjects").replaceChildren(...(count
    ? groupedSubjectCards(groups)
    : [el("div", { class: "empty grade-no-results" },
      el("h3", {}, "No matching subjects"),
      el("p", {}, "Try another subject name or a shorter search."))]));
  $("#grade-subject-status").textContent = term
    ? `Showing ${count} of ${Object.values(SCHOOL_SUBJECTS).reduce((total, subjects) => total + subjects.length, 0)} subjects`
    : `${count} subjects across Grade 11 and Grade 12`;
}

export function init(view) {
  renderSubjects();
  $("#grade-subject-search").addEventListener("input", event => renderSubjects(event.target.value));
  $("#grade-papers").replaceChildren(...groupedRows(SCHOOL_PAPERS));
  $("#grade-curriculum").replaceChildren(subjectRow(SCHOOL_CURRICULUM));
  openTab = setupPageTabs("grade-11-12", $('[role="tablist"]', view), {});
}

// "papers" opens a tab; "grade-11-applied-mechanics" opens that subject's lessons.
export async function show(detail) {
  const reading = detail.startsWith("grade-");
  $("#grade-index").hidden = reading;
  $("#grade-reader").hidden = !reading;
  if (reading) await openTopics($("#grade-reader"), detail, { page: "grade-11-12", crumb: ["Grade 11–12", "/#grade-11-12"] });
  else openTab(detail);
}
