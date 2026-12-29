// Makes data/study-topics.json, the public file behind the Grade 11–12 and Provincial reading pages.
// data/content.json also holds answer keys, so only the fields named here are copied out of it.
// Run after changing data/content.json, data/flashcards.json or data/quizzes.json:
//   node scripts/build-study-topics.cjs
const fs = require("fs");
const path = require("path");

const file = name => path.join(__dirname, "..", "data", name + ".json");
const read = name => JSON.parse(fs.readFileSync(file(name), "utf8"));
const { subjects } = read("content");
const cards = read("flashcards").subjects, quizzes = read("quizzes").subjects;

// The federal subjects repeat the 216 Level 7 lessons, so only their practice cards are listed.
const isReading = subject => /^(grade|pradesh)-/.test(subject.slug);
const toTopic = ({ code, title, summary, points, formula, exam }) => ({ code, title, summary, points, formula, exam });
const toSubject = ({ slug, name, level, description, topics }) => ({ slug, title: name, level, description, topics: topics.map(toTopic) });

const groupOf = ({ slug, level }) => slug.startsWith("grade-") ? level : slug.startsWith("pradesh-") ? "Provincial Loksewa" : "7th Level Loksewa";
const practice = [
  { slug: "structural-engineering", title: "Structural Engineering basics", group: "Start here" },
  ...subjects.filter(({ slug }) => cards[slug]?.length && quizzes[slug]?.length).map(subject => ({ slug: subject.slug, title: subject.name, group: groupOf(subject) }))
];

const reading = subjects.filter(isReading).map(toSubject);
fs.writeFileSync(file("study-topics"), JSON.stringify({ subjects: reading, practice }, null, 1) + "\n");
console.log(`${reading.length} subjects, ${reading.reduce((sum, subject) => sum + subject.topics.length, 0)} lessons, ${practice.length} practice subjects`);
