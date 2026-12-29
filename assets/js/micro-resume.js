// Save last study path and lightweight lesson read markers locally. No UI framework or network.
(function () {
  "use strict";
  var KEY = "eh_read_lessons";

  function readState() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || "{}");
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch (e) { return {}; }
  }

  function lessonIdFromHash(hash) {
    var parts;
    try { parts = decodeURIComponent((hash || location.hash).replace(/^#/, "")).split("/"); }
    catch (e) { return null; }
    if (parts.length < 3) return null;
    return "lesson-" + parts[parts.length - 1].replace(/\W/g, "-");
  }

  function syncReadMarkers() {
    var state = readState();
    var sections = Array.prototype.slice.call(document.querySelectorAll(".reader article > section[id^='lesson-']"));
    var toc = document.querySelectorAll(".reader-toc button");
    sections.forEach(function (section, index) {
      var done = state[section.id] === true;
      if (toc[index]) {
        toc[index].classList.toggle("is-read", done);
        toc[index].setAttribute("aria-label", toc[index].textContent.replace(/\s*✓$/, "") + (done ? " — read" : ""));
      }
    });

    document.querySelectorAll("a.result-link[href*='#/'], a.result-link[href*='#loksewa/'], a.result-link[href*='#grade-11-12/']").forEach(function (link) {
      var id = lessonIdFromHash(link.getAttribute("href").split("#")[1] || "");
      if (id) {
        link.classList.toggle("is-read", state[id] === true);
        link.dataset.ehLessonId = id;
      }
    });

    var activeId = lessonIdFromHash();
    var activeSection = activeId && document.getElementById(activeId);
    var header = document.querySelector(".reader-head");
    if (!header || !activeSection || !header.closest(".reader")) {
      var old = document.querySelector(".eh-read-toggle");
      if (old) old.remove();
      return;
    }

    var button = header.querySelector(".eh-read-toggle");
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "eh-read-toggle";
      button.addEventListener("click", function () {
        var id = button.dataset.ehLessonId;
        if (!id) return;
        var next = readState();
        if (next[id] === true) delete next[id];
        else next[id] = true;
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
        syncReadMarkers();
      });
      var title = header.querySelector("h1");
      if (title) title.insertAdjacentElement("afterend", button);
      else header.appendChild(button);
    }
    button.dataset.ehLessonId = activeId;
    var marked = state[activeId] === true;
    var label = marked ? "✓ Read" : "Mark as read";
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute("aria-pressed", marked ? "true" : "false");
  }

  try {
    var p = location.pathname + location.hash;
    if (p && p !== "/" && p.indexOf("login") === -1 && p.indexOf("admin") === -1 && p.indexOf("/api/") === -1) {
      localStorage.setItem("eh_last_visit", JSON.stringify({ path: p, time: Date.now() }));
    }
  } catch (e) {}

  syncReadMarkers();
  window.addEventListener("hashchange", syncReadMarkers);
  var observer = new MutationObserver(syncReadMarkers);
  observer.observe(document.body, { childList: true, subtree: true });
})();
