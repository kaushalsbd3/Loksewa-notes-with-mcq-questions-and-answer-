// Grade 11–12: subjects, question papers and the CDC curriculum.
import { $ } from "../lib/dom.js";
import { setupPageTabs } from "../lib/tabs.js";
import { groupedRows, subjectRow } from "../components/resources.js?v=4";
import { openTopics } from "./topics.js";
import { SCHOOL_CURRICULUM, SCHOOL_PAPERS, SCHOOL_SUBJECTS } from "../data/library.js";

let openTab;

export function init(view) {
  $("#grade-subjects").replaceChildren(...groupedRows(SCHOOL_SUBJECTS));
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
