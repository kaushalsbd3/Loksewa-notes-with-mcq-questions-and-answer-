// Assignments (with a PIN) and homework (open to the class).
import { $, $$, confirmDialog, el, formatDate, icon, toast } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { setupTabs } from "../lib/tabs.js";
import "../site.js";

const CLASS_SIZES = { 11: 10, 12: 5 };
const MAX_BYTES = 10 * 1024 * 1024;
const DAY = 86400000;

const classField = $("#class"), rollField = $("#roll"), pinField = $("#pin");
const list = $("#assignment-list");

function say(text, type = "") {
  const box = $("#status");
  box.className = "message " + type;
  box.textContent = text;
}

/* Notices */
async function showNotices() {
  const { notices } = await api("/api/notices");
  $("#notices").replaceChildren(...notices.map(notice => el("article", { class: "message warn" }, el("strong", {}, "Notice"), el("p", { class: "pre" }, notice.message), el("p", { class: "small" }, formatDate(notice.createdAt)))));
}

/* Assignments */
function fillRolls() {
  rollField.replaceChildren(...Array.from({ length: CLASS_SIZES[classField.value] }, (_, i) => new Option(i + 1, i + 1)));
}
function forget() {
  list.replaceChildren();
  pinField.value = "";
  say("");
}

function statusChip({ closed, dueAt, submission }) {
  if (submission?.marks) return el("span", { class: "chip ok" }, "Marked");
  if (submission) return el("span", { class: "chip ok" }, "Submitted");
  if (closed) return el("span", { class: "chip bad" }, "Closed");
  return Date.parse(dueAt) - Date.now() < DAY ? el("span", { class: "chip warn" }, "Due soon") : el("span", { class: "chip" }, "Open");
}

function uploadForm(assignment, who) {
  const label = el("strong", {}, "Choose a PDF or drop it here");
  const input = el("input", { type: "file", accept: "application/pdf", "aria-label": `PDF for ${assignment.title}` });
  const zone = el("div", { class: "drop" }, icon("upload"), label, el("span", { class: "small muted" }, "PDF, up to 10 MB"), input);
  const error = el("p", { class: "message bad", role: "alert" });
  const button = el("button", { type: "submit", class: "button", disabled: true }, assignment.submission ? "Upload a new version" : "Submit assignment");
  input.addEventListener("change", () => {
    const file = input.files[0];
    label.textContent = file ? file.name : "Choose a PDF or drop it here";
    error.textContent = file?.size > MAX_BYTES ? "The PDF must be 10 MB or smaller." : "";
    button.disabled = !file || file.size > MAX_BYTES;
  });
  // The file input covers the zone, so dropping works without extra code.
  for (const type of ["dragenter", "dragover"]) zone.addEventListener(type, () => zone.classList.add("is-over"));
  for (const type of ["dragleave", "drop"]) zone.addEventListener(type, () => zone.classList.remove("is-over"));

  return el("form", { class: "list", onsubmit: async event => {
    event.preventDefault();
    if (!await confirmDialog({ title: "Submit this file?", text: `${input.files[0].name} will be uploaded for Class ${who.class}, Roll ${who.roll}.`, confirm: "Submit" })) return;
    button.disabled = true;
    button.textContent = "Uploading…";
    const body = new FormData();
    body.append("id", assignment.id);
    body.append("roll", who.roll);
    body.append("pin", who.pin);
    body.append("file", input.files[0]);
    try {
      await api("/api/assignments/submit", { body });
      toast("Your assignment has been submitted.");
      await loadAssignments(who);
    } catch (failure) {
      error.textContent = failure.message;
      button.disabled = false;
      button.textContent = "Try again";
    }
  } }, zone, error, el("div", { class: "actions" }, button));
}

function assignmentCard(assignment, who) {
  const { submission } = assignment;
  return el("article", { class: "task" },
    el("div", { class: "task-head" }, el("div", {}, el("h2", { style: "font-size:1.35rem" }, assignment.title), el("p", { class: "muted" }, (assignment.closed ? "Was due " : "Due ") + formatDate(assignment.dueAt))), statusChip(assignment)),
    assignment.instructions && el("p", { class: "pre" }, assignment.instructions),
    assignment.questionName && el("div", { class: "actions" }, el("a", { class: "button quiet small", href: "/api/assignments/question?id=" + encodeURIComponent(assignment.id) }, "Download " + assignment.questionName)),
    el("p", { class: "muted" }, submission ? `Submitted: ${submission.fileName} · ${formatDate(submission.submittedAt)}` : "Not submitted yet."),
    (submission?.marks || submission?.feedback) && el("div", { class: "marks" }, el("strong", {}, "Marks: " + (submission.marks || "–")), submission.feedback && el("p", { class: "pre" }, "Feedback: " + submission.feedback)),
    !assignment.closed && uploadForm(assignment, who));
}

async function loadAssignments(who) {
  const { assignments } = await api("/api/assignments/mine", { body: who });
  // The person may have switched student while this was loading.
  if (classField.value !== who.class || rollField.value !== who.roll) return;
  say(`Showing work for Class ${who.class}, Roll ${who.roll}.`, "ok");
  list.replaceChildren(...assignments.length ? assignments.map(item => assignmentCard(item, who))
    : [el("div", { class: "empty" }, el("h2", {}, "Assignments coming soon"), el("p", {}, "Your teacher has not published any for this class yet."))]);
}

classField.addEventListener("change", () => { fillRolls(); forget(); });
rollField.addEventListener("change", forget);
$("#pin-toggle").addEventListener("click", event => {
  const show = pinField.type === "password";
  pinField.type = show ? "text" : "password";
  event.currentTarget.textContent = show ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-label", show ? "Hide PIN" : "Show PIN");
  event.currentTarget.setAttribute("aria-pressed", String(show));
});
$("#pin-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!/^\d{6}$/.test(pinField.value)) { list.replaceChildren(); say("Enter your 6-digit PIN.", "bad"); pinField.focus(); return; }
  const button = $('[type="submit"]', event.currentTarget);
  button.disabled = true;
  list.replaceChildren(el("div", { class: "skeleton" }));
  say("");
  try { await loadAssignments({ class: classField.value, roll: rollField.value, pin: pinField.value }); }
  catch (error) { list.replaceChildren(); say(error.message, "bad"); }
  finally { button.disabled = false; }
});

/* Homework */
function homeworkCard(item) {
  const past = Date.now() > Date.parse(item.dueAt);
  return el("article", { class: "task" },
    el("div", { class: "task-head" }, el("div", {}, el("span", { class: "muted" }, item.subject), el("h2", { style: "font-size:1.35rem" }, item.title)), el("span", { class: past ? "chip bad" : "chip" }, (past ? "Was due " : "Due ") + formatDate(item.dueAt))),
    item.details && el("p", { class: "pre" }, item.details),
    item.fileName && el("div", { class: "actions" }, el("a", { class: "button quiet small", href: "/api/homework/file?id=" + encodeURIComponent(item.id) }, "Download worksheet")));
}

let homeworkClass = "11";
async function loadHomework() {
  const requested = homeworkClass, host = $("#homework-list");
  host.replaceChildren(el("div", { class: "skeleton" }));
  let content;
  try {
    const { homework } = await api("/api/homework?class=" + requested);
    content = homework.length ? homework.map(homeworkCard) : [el("div", { class: "empty" }, el("h2", {}, "Homework coming soon"), el("p", {}, `Nothing has been set for Class ${requested} yet.`))];
  } catch (error) { content = [el("p", { class: "message bad" }, error.message)]; }
  if (requested === homeworkClass) host.replaceChildren(...content);
}
for (const button of $$("[data-class]")) button.addEventListener("click", () => {
  homeworkClass = button.dataset.class;
  $$("[data-class]").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  loadHomework();
});

/* Start */
let homeworkLoaded = false;
const selectTab = setupTabs($("#class-tabs"), tab => {
  if (tab.id !== "tab-homework" || homeworkLoaded) return;
  homeworkLoaded = true;
  loadHomework();
});
const openFromHash = () => { if (location.hash === "#homework") selectTab($("#tab-homework")); };
window.addEventListener("hashchange", openFromHash);
fillRolls();
openFromHash();
showNotices().catch(() => { /* Notices are optional; the class work still loads. */ });
