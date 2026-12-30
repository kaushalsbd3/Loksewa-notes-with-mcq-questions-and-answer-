// Grade 11–12: subject discovery, question papers and the CDC curriculum.
import { $, el } from "../lib/dom.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, groupedSubjectCards, subjectRow } from "../components/resources.js";
import { openTopics } from "./topics.js";
import { SCHOOL_CURRICULUM, SCHOOL_PAPERS, SCHOOL_SUBJECTS } from "../data/library.js";

let openTab;
let selectedGrade = "all";

function renderSubjects(query = "") {
  const term = query.trim().toLocaleLowerCase();
  const groups = Object.fromEntries(Object.entries(SCHOOL_SUBJECTS)
    .filter(([grade]) => selectedGrade === "all" || selectedGrade === grade)
    .map(([grade, subjects]) => [grade,
      subjects.filter(subject => !term || `${grade} ${subject.title} ${subject.text}`.toLocaleLowerCase().includes(term))
    ]).filter(([, subjects]) => subjects.length));
  const count = Object.values(groups).reduce((total, subjects) => total + subjects.length, 0);
  const available = Object.entries(SCHOOL_SUBJECTS).reduce((total, [grade, subjects]) =>
    total + (selectedGrade === "all" || selectedGrade === grade ? subjects.length : 0), 0);
  $("#grade-subjects").replaceChildren(...(count
    ? groupedSubjectCards(groups)
    : [el("div", { class: "empty grade-no-results" },
      el("h3", {}, "No matching subjects"),
      el("p", {}, "Try another subject name or change the grade filter."))]));
  $("#grade-subject-status").textContent = term
    ? `Showing ${count} of ${available} matching-grade subjects`
    : `${count} subjects available`;
}

export function init(view) {
  renderSubjects();
  const search = $("#grade-subject-search");
  search.addEventListener("input", () => renderSubjects(search.value));
  document.querySelectorAll("[data-grade-filter]").forEach(button => {
    button.addEventListener("click", () => {
      selectedGrade = button.dataset.gradeFilter;
      document.querySelectorAll("[data-grade-filter]").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderSubjects(search.value);
    });
  });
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
