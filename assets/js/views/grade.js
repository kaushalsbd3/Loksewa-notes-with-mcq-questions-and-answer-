// Grade 11–12: subjects, question papers and the CDC curriculum.
import { $ } from "../lib/dom.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, subjectRow } from "../components/resources.js";
import { SCHOOL_CURRICULUM, SCHOOL_PAPERS, SCHOOL_SUBJECTS } from "../data/library.js";

let openTab;

export function init(view) {
  $("#grade-subjects").replaceChildren(...groupedRows(SCHOOL_SUBJECTS));
  $("#grade-papers").replaceChildren(...groupedRows(SCHOOL_PAPERS));
  $("#grade-curriculum").replaceChildren(subjectRow(SCHOOL_CURRICULUM));
  openTab = setupPageTabs("grade-11-12", $('[role="tablist"]', view), {});
}

export const show = detail => openTab(detail);
