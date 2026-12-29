// The Grade 11–12 and Provincial Loksewa reading subjects, and the list of practice subjects.
let pending = null;

async function load() {
  const response = await fetch("/data/study-topics.json");
  if (!response.ok) throw new Error("The lessons could not be loaded. Please refresh the page.");
  const data = await response.json();
  return { ...data, subjects: data.subjects.map(subject => ({ ...subject, code: subject.slug })) };
}

export function loadStudyTopics() {
  pending ??= load().catch(error => { pending = null; throw error; });
  return pending;
}
