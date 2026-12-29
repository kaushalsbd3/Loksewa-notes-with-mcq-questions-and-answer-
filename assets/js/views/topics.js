// Opens a Grade 11–12 or Provincial subject in the reader.
import { el } from "../lib/dom.js";
import { loadStudyTopics } from "../lib/study-topics.js";
import { openReader } from "../components/reader.js";

let latest = "";

// detail is "grade-11-applied-mechanics" or "grade-11-applied-mechanics/2.1".
export async function openTopics(host, detail, { page, crumb }) {
  latest = detail;
  const [slug, code] = detail.split("/");
  host.replaceChildren(el("div", { class: "wrap section" }, el("div", { class: "skeleton" })));
  const problem = text => host.replaceChildren(el("div", { class: "wrap section" }, el("p", { class: "message bad" }, text, " ", el("a", { href: crumb[1] }, `Back to ${crumb[0]}`))));
  let data;
  try { data = await loadStudyTopics(); } catch (error) { return problem(error.message); }
  if (latest !== detail) return; // Another subject was opened while this one loaded.
  const subject = data.subjects.find(item => item.slug === slug);
  if (!subject) return problem("This subject could not be found.");

  const hasPractice = item => data.practice.some(other => other.slug === item.slug);
  // Previous and Next move between full subjects of the same page.
  const family = data.subjects.filter(item => item.slug.split("-")[0] === slug.split("-")[0] && hasPractice(item));
  const index = family.indexOf(subject);
  const link = item => item && [item.title, `/#${page}/${item.slug}`];
  openReader(host, subject, code, {
    crumb, about: subject.level, previous: link(family[index - 1]), next: index < 0 ? null : link(family[index + 1]),
    practice: hasPractice(subject) && ["Try the flashcards and quiz for this subject.", `/#practice/quick/${slug}`]
  });
}
