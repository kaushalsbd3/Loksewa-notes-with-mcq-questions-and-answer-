// Teacher tools: assignments, homework, PINs, notices, questions and explanations.
import { $, confirmDialog, el, formatDate, toast } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { SCHOOL_SUBJECTS } from "../data/library.js";

// Runs a request, reports the outcome, and returns the reply or null.
async function attempt(work, done) {
  try {
    const result = await work();
    if (done) toast(typeof done === "function" ? done(result) : done);
    return result;
  } catch (error) { toast(error.message); return null; }
}
const post = (path, body, done) => attempt(() => api(path, { body }), done);
const button = (label, onclick, kind = "quiet small") => el("button", { type: "button", class: "button " + kind, onclick }, label);
const field = (label, control) => el("label", { class: "field" }, el("span", { class: "label" }, label), control);

function localInputValue(iso) {
  const date = new Date(iso);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function onSubmit(selector, handler) {
  $(selector).addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget, submit = $("button", form);
    submit.disabled = true;
    try { if (await handler(new FormData(form))) form.reset(); }
    finally { submit.disabled = false; }
  });
}

/* Assignments */
function editor(assignment) {
  const title = el("input", { class: "input", maxlength: 120, value: assignment.title });
  const instructions = el("textarea", { class: "input", maxlength: 3000 }, assignment.instructions || "");
  const due = el("input", { class: "input", type: "datetime-local", value: localInputValue(assignment.dueAt) });
  return el("details", { class: "fold" }, el("summary", {}, "Edit or delete"), el("div", { class: "fold-body" }, field("Title", title), field("Instructions", instructions), field("Due date and time", due),
    el("div", { class: "actions" },
      button("Save changes", async () => {
        if (!due.value) return toast("Choose a due date.");
        if (await post("/api/admin/assignments/edit", { id: assignment.id, title: title.value, instructions: instructions.value, dueAt: new Date(due.value).toISOString() }, "Assignment updated.")) loadAssignments();
      }, "small"),
      button("Delete assignment", async () => {
        if (await confirmDialog({ title: "Delete this assignment?", text: "All its uploads and marks will also be deleted. This cannot be undone.", confirm: "Delete assignment", danger: true })
          && await post("/api/admin/assignments/delete", { id: assignment.id }, "Assignment deleted.")) loadAssignments();
      }, "danger small"))));
}

const fileLink = (submission, label) => el("a", { href: "/api/admin/assignments/file?id=" + submission.id }, label);

function studentLine(roll, uploads) {
  const latest = uploads.at(-1);
  if (!latest) return el("div", { class: "line inline" }, el("strong", {}, "Roll " + roll), el("span", { class: "chip warn" }, "Not submitted"));
  const marks = el("input", { class: "input", maxlength: 20, value: latest.marks || "" });
  const feedback = el("textarea", { class: "input", maxlength: 1000 }, latest.feedback || "");
  return el("div", { class: "line" }, el("div", { class: "actions" }, el("strong", {}, "Roll " + roll), el("span", { class: "muted small" }, formatDate(latest.submittedAt)), fileLink(latest, "Download PDF")),
    uploads.slice(0, -1).map(upload => el("div", { class: "small" }, fileLink(upload, "Earlier upload: " + formatDate(upload.submittedAt)))),
    field("Marks", marks), field("Feedback", feedback),
    el("div", {}, button("Save marks", () => post("/api/admin/assignments/mark", { id: latest.id, marks: marks.value, feedback: feedback.value }, `Marks saved for Roll ${roll}.`), "small")));
}

function assignmentFold(assignment, submissions, size) {
  const uploads = Map.groupBy(submissions.filter(item => item.assignmentId === assignment.id), item => item.roll);
  return el("details", { class: "fold" }, el("summary", {}, `Class ${assignment.class} · ${assignment.title} (${uploads.size} of ${size} submitted)`),
    el("div", { class: "fold-body" }, el("p", { class: "muted" }, "Due " + formatDate(assignment.dueAt)), editor(assignment),
      el("div", {}, Array.from({ length: size }, (_, i) => studentLine(i + 1, uploads.get(i + 1) || [])))));
}

function pinLine(student) {
  return el("div", { class: "line inline" }, el("span", {}, `Class ${student.class} · Roll ${student.roll} · PIN `, el("strong", {}, student.pin)), button("New PIN", async () => {
    if (await confirmDialog({ title: "Replace this PIN?", text: "The old PIN will stop working straight away.", confirm: "Replace PIN" })
      && await post("/api/admin/assignments/pin", { class: student.class, roll: student.roll }, "New PIN created.")) loadAssignments();
  }));
}

async function loadAssignments() {
  const data = await api("/api/admin/assignments");
  $("#assignment-list").replaceChildren(...data.assignments.length ? data.assignments.map(item => assignmentFold(item, data.submissions, data.classSizes[item.class])) : [el("p", { class: "muted" }, "No assignments yet.")]);
  $("#pins").replaceChildren(...data.pins.map(pinLine));
}

/* Homework */
async function loadHomework() {
  const { homework } = await api("/api/homework");
  $("#homework-list").replaceChildren(...homework.length ? homework.map(item => el("div", { class: "row-card" },
    el("div", {}, el("h3", {}, item.title), el("p", {}, `Class ${item.class} · ${item.subject} · Due ${formatDate(item.dueAt)}`)),
    button("Delete", async () => {
      if (await confirmDialog({ title: "Delete this homework?", text: "Students will no longer see it. This cannot be undone.", confirm: "Delete homework", danger: true })
        && await post("/api/admin/homework/delete", { id: item.id }, "Homework deleted.")) loadHomework();
    }, "danger small"))) : [el("p", { class: "muted" }, "No homework yet.")]);
}

function publish(path, message, reload) {
  return async form => {
    const due = new Date(form.get("due"));
    if (Number.isNaN(due.getTime())) { toast("Choose a valid due date and time."); return false; }
    form.set("dueAt", due.toISOString());
    const ok = await attempt(() => api(path, { body: form }), message);
    if (ok) await attempt(reload);
    return ok;
  };
}

/* Notices */
async function loadNotices() {
  const { notices } = await api("/api/notices");
  $("#notices").replaceChildren(...notices.map(notice => el("div", { class: "line inline" }, el("p", { class: "pre" }, notice.message), button("Delete", async () => {
    if (await confirmDialog({ title: "Delete this notice?", text: notice.message, confirm: "Delete notice", danger: true }) && await post("/api/admin/notices/delete", { id: notice.id }, "Notice deleted.")) loadNotices();
  }, "danger small"))));
}

onSubmit("#new-assignment", publish("/api/admin/assignments", "Assignment published.", loadAssignments));
onSubmit("#new-homework", publish("/api/admin/homework", "Homework published.", loadHomework));
onSubmit("#new-notice", async form => {
  const ok = await post("/api/admin/notices", { message: form.get("message") }, "Notice posted.");
  if (ok) await attempt(loadNotices);
  return ok;
});
onSubmit("#new-question", form => post("/api/admin/questions", { set: form.get("set"), text: form.get("text"), options: ["a", "b", "c", "d"].map(name => form.get(name)), answer: form.get("answer") },
  result => `Added as Set ${form.get("set")}, question ${result.number}.`));
onSubmit("#new-explanation", form => post("/api/admin/explanations", { set: form.get("set"), number: form.get("number"), explanation: form.get("explanation") }, result => "Saved for: " + result.question));

$("#subjects").replaceChildren(...Object.values(SCHOOL_SUBJECTS).flat().map(subject => new Option(subject.title)));
try {
  await loadAssignments();
  $("#status").textContent = "";
  $("#tools").hidden = false;
  await Promise.all([attempt(loadHomework), attempt(loadNotices)]);
} catch (error) {
  $("#status").className = "message bad";
  $("#status").replaceChildren(error.message + " ", el("a", { href: "/admin" }, "Go to administrator sign in"));
}
