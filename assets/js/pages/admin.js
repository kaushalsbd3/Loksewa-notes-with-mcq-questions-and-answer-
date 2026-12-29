// Administrator sign-in and the table of recent MCQ results.
import { $, el, formatDate, toast } from "../lib/dom.js";
import { api } from "../lib/api.js";
import { renderGoogleButton } from "../lib/google.js";

function row(attempt) {
  const values = [attempt.studentName, attempt.studentEmail, attempt.questionSet === "all" ? "All sets" : "Set " + attempt.questionSet,
    `${attempt.correct} / ${attempt.total} (${Number(attempt.percentage).toFixed(1)}%)`, `${attempt.attempted} / ${attempt.total}`, formatDate(attempt.submittedAt)];
  return el("tr", {}, values.map(value => el("td", {}, value)));
}
const wideRow = text => el("tr", {}, el("td", { colspan: 6, class: "muted" }, text));

async function load() {
  const refresh = $("#refresh"), status = $("#status");
  refresh.disabled = true;
  status.textContent = "Refreshing private results…";
  try {
    const [summary, { attempts }] = await Promise.all([api("/api/admin/summary"), api("/api/admin/attempts")]);
    $("#students").textContent = summary.studentCount;
    $("#attempts").textContent = summary.attemptCount;
    $("#average").textContent = Number(summary.averagePercentage || 0).toFixed(1) + "%";
    $("#rows").replaceChildren(...attempts.length ? attempts.map(row) : [wideRow("No student attempts have been submitted yet.")]);
    status.textContent = `Showing the ${attempts.length} most recent attempts.`;
  } catch (error) {
    status.textContent = error.message;
    $("#rows").replaceChildren(wideRow("Private data could not be loaded."));
  } finally { refresh.disabled = false; }
}

function showApp() {
  $("#admin-login").hidden = true;
  $("#admin-app").hidden = false;
  load();
}

async function showLogin() {
  const status = $("#login-status");
  $("#admin-app").hidden = true;
  $("#admin-login").hidden = false;
  const fail = error => { status.className = "message bad"; status.textContent = error.message; };
  try {
    await renderGoogleButton($("#admin-google-button"), {
      onStart: () => { status.className = "message"; status.textContent = "Verifying your Google account…"; },
      onResult: data => data.role === "admin" ? showApp() : fail(new Error("This Google account is not authorised as the EducationHub administrator.")),
      onError: fail
    });
  } catch (error) { fail(error); }
}

$("#refresh").addEventListener("click", load);
$("#admin-logout").addEventListener("click", async () => {
  try { await api("/api/admin/logout", { body: {} }); showLogin(); } catch (error) { toast(error.message); }
});
api("/api/admin/me").then(showApp, showLogin);
