// The 216 Level 7 lessons and each student's progress through them.
let pending = null;

async function load() {
  const response = await fetch("/level7-topics.json.gz");
  if (!response.ok) throw new Error("The lessons could not be loaded. Please refresh the page.");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const data = await new Response(stream).json();
  upgradeOldProgress(data.sections);
  return data;
}

export function loadLessons() {
  pending ??= load().catch(error => { pending = null; throw error; });
  return pending;
}

/* Progress is kept in this browser as "section|lesson", for example "I-T5|5.2". */
const PROGRESS_KEY = "eh-lessons-completed";
const OLD_PROGRESS_KEY = "eh-level7-completed";

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function write(done) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify([...done])); } catch { /* Private browsing: progress is not kept. */ }
}

const completed = new Set(read(PROGRESS_KEY));

// The old Topic Studio stored "Paper I|5.2", which could mean lessons in two subjects.
function upgradeOldProgress(sections) {
  const old = new Set(read(OLD_PROGRESS_KEY));
  if (!old.size) return;
  for (const section of sections) for (const topic of section.topics) if (old.has(section.paper + "|" + topic.code)) completed.add(lessonKey(section, topic));
  write(completed);
  try { localStorage.removeItem(OLD_PROGRESS_KEY); } catch { /* Nothing to clear. */ }
}

export const lessonKey = (section, topic) => section.code + "|" + topic.code;
export const isDone = (section, topic) => completed.has(lessonKey(section, topic));
export const doneIn = section => section.topics.filter(topic => isDone(section, topic)).length;
export const completedCount = () => completed.size || read(OLD_PROGRESS_KEY).length;
export function setDone(section, topic, done) {
  completed[done ? "add" : "delete"](lessonKey(section, topic));
  write(completed);
}
