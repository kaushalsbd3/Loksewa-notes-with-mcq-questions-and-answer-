// Save last study path in localStorage. No UI, no network.
(function () {
  try {
    var p = location.pathname + location.hash;
    if (!p || p === "/" || p.indexOf("login") !== -1 || p.indexOf("admin") !== -1 || p.indexOf("/api/") !== -1) return;
    localStorage.setItem("eh_last_visit", JSON.stringify({ path: p, time: Date.now() }));
  } catch (e) {}
})();
