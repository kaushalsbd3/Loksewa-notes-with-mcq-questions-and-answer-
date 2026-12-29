// micro-resume.js
// PURPOSE: save last visited study page in localStorage only. No UI, no network calls.
// Loaded with defer so it never blocks rendering.
(function () {
  try {
    var p = location.pathname + location.hash;
    // Skip homepage, login, admin, and API paths
    if (!p || p === "/" || p.indexOf("login") !== -1 || p.indexOf("admin") !== -1 || p.indexOf("/api/") !== -1) return;
    localStorage.setItem("eh_last_visit", JSON.stringify({ path: p, time: Date.now() }));
  } catch (e) {
    // ignore private-mode/storage errors
  }
})();
