// Sign in, and the student's own page once they have.
import { $, el, formatDate, toast } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { completedCount } from "../lib/lessons.js";
import { renderGoogleButton } from "../lib/google.js";
import { currentStudent, onSession, setStudent, signOut } from "../session.js";

let buttonReady = false;

function say(text, type = "") {
  const box = $("#auth-message");
  box.className = "message " + type;
  box.textContent = text;
}

async function showSignIn() {
  if (buttonReady) return;
  buttonReady = true;
  try {
    await renderGoogleButton($("#google-button"), {
      onStart: () => say("Verifying your Google account…"),
      onResult: data => {
        if (data.role === "admin") { location.assign("/admin"); return; }
        say("");
        setStudent(data.student);
        toast("Signed in as " + data.student.displayName);
      },
      onError: error => say(error.message, "bad")
    });
  } catch (error) {
    buttonReady = false;
    say(error.message, "bad");
  }
}

const initials = name => String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
const percent = value => Number(value).toFixed(1) + "%";

function resultRow(attempt) {
  return el("div", { class: "result-row" },
    el("div", {}, el("strong", {}, attempt.questionSet === "all" ? "All question sets" : "Set " + attempt.questionSet), el("p", {}, `${formatDate(attempt.submittedAt)} · ${attempt.attempted} answered`)),
    el("div", { class: "meter", "aria-hidden": "true" }, el("span", { style: `width:${Math.max(0, Math.min(100, attempt.percentage))}%` })),
    el("b", {}, `${attempt.correct} / ${attempt.total} · ${percent(attempt.percentage)}`));
}

async function showResults(host) {
  try {
    const { attempts } = await api("/api/my-attempts");
    if (!attempts.length) {
      host.replaceChildren(el("div", { class: "empty" }, el("h3", {}, "No submitted tests yet"), el("p", {}, "Your results will appear here after your first test."), el("a", { class: "button", href: "/#practice" }, "Choose a set")));
      return;
    }
    const scores = attempts.map(attempt => Number(attempt.percentage));
    const stats = [[attempts.length, "Tests submitted"], [percent(Math.max(...scores)), "Best score"], [percent(scores.reduce((a, b) => a + b, 0) / scores.length), "Average score"], [completedCount(), "Lessons completed on this device"]];
    host.replaceChildren(el("div", { class: "stat-grid" }, stats.map(([value, label]) => el("div", {}, el("strong", {}, value), el("span", {}, label)))),
      el("h2", { style: "font-size:1.4rem;margin-top:30px" }, "My progress"), ...attempts.map(resultRow));
  } catch (error) { host.replaceChildren(el("p", { class: "message bad" }, error.message)); }
}

function showAccount(student) {
  const results = el("div", {}, el("div", { class: "skeleton" }));
  $("#signed-in").replaceChildren(
    el("div", { class: "account-head" }, el("span", { class: "avatar", "aria-hidden": "true" }, initials(student.displayName)),
      el("div", {}, el("h1", { style: "font-size:clamp(1.7rem,4vw,2.4rem)" }, student.displayName), el("p", { class: "muted" }, student.email)),
      el("div", { class: "actions" }, el("a", { class: "button", href: "/#practice" }, "Take a test"),
        el("button", { type: "button", class: "button quiet", onclick: async event => {
          const button = event.currentTarget;
          button.disabled = true;
          try { await signOut(); toast("You have safely signed out."); }
          catch (error) { button.disabled = false; toast(error.message); }
        } }, "Sign out"))),
    results);
  showResults(results);
}

function render(student) {
  $("#signed-out").hidden = !!student;
  $("#signed-in").hidden = !student;
  if (student) showAccount(student);
  else showSignIn();
}

export function init() { onSession(render); }

// Refresh the results each time the page is opened again.
export function show() { if (currentStudent()) render(currentStudent()); }
