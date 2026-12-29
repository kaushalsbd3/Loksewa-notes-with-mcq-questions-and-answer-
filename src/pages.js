// Serves the HTML pages and the Level 7 lesson data from the deployed static assets.
const CARD_RIBBON_STYLE = `<style id="educationhub-card-ribbons">
.card, .path, .row-card, .set-choice, .result-link { position: relative; }
.card::before, .path::before, .row-card::before, .set-choice::before, .result-link::before {
  content: ""; position: absolute; top: 0; right: 0; left: 0; height: 4px;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--card-ribbon, #35d9ff);
  box-shadow: 0 0 8px color-mix(in srgb, var(--card-ribbon, #35d9ff) 82%, transparent), 0 0 17px color-mix(in srgb, var(--card-ribbon, #35d9ff) 42%, transparent);
  pointer-events: none; z-index: 1;
}
.grid > .card:nth-child(6n + 1), .paths > .path:nth-child(6n + 1), .list > .row-card:nth-child(6n + 1), .list > .result-link:nth-child(6n + 1), .set-grid > .set-choice:nth-child(6n + 1) { --card-ribbon: #35d9ff; }
.grid > .card:nth-child(6n + 2), .paths > .path:nth-child(6n + 2), .list > .row-card:nth-child(6n + 2), .list > .result-link:nth-child(6n + 2), .set-grid > .set-choice:nth-child(6n + 2) { --card-ribbon: #ff9b5e; }
.grid > .card:nth-child(6n + 3), .paths > .path:nth-child(6n + 3), .list > .row-card:nth-child(6n + 3), .list > .result-link:nth-child(6n + 3), .set-grid > .set-choice:nth-child(6n + 3) { --card-ribbon: #ffd166; }
.grid > .card:nth-child(6n + 4), .paths > .path:nth-child(6n + 4), .list > .row-card:nth-child(6n + 4), .list > .result-link:nth-child(6n + 4), .set-grid > .set-choice:nth-child(6n + 4) { --card-ribbon: #b59aff; }
.grid > .card:nth-child(6n + 5), .paths > .path:nth-child(6n + 5), .list > .row-card:nth-child(6n + 5), .list > .result-link:nth-child(6n + 5), .set-grid > .set-choice:nth-child(6n + 5) { --card-ribbon: #43dfb2; }
.grid > .card:nth-child(6n + 6), .paths > .path:nth-child(6n + 6), .list > .row-card:nth-child(6n + 6), .list > .result-link:nth-child(6n + 6), .set-grid > .set-choice:nth-child(6n + 6) { --card-ribbon: #ff86b8; }
@media (prefers-reduced-motion: reduce) { .card::before, .path::before, .row-card::before, .set-choice::before, .result-link::before { box-shadow: none; } }
</style>`;

const PAGES = {
  "/": "/", "/index.html": "/",
  "/assignments": "/assignments", "/assignments/": "/assignments",
  "/manage-assignments": "/manage-assignments", "/manage-assignments/": "/manage-assignments",
  "/admin": "/admin", "/admin/": "/admin"
};
// Pages that no longer exist, so old links and search results still lead somewhere useful.
const MOVED = {
  "/level7-civil": "/#loksewa", "/redesign/about": "/#about", "/redesign/contact": "/#about",
  "/redesign/mcqs": "/#practice", "/redesign/dashboard": "/#account"
};
// The draft opened a subject with "?slug=". Federal subjects are now part of the Level 7 lessons.
function movedSubject(slug) {
  if (/^grade-1[12]-[a-z0-9-]+$/.test(slug)) return "/#grade-11-12/" + slug;
  if (/^pradesh-[a-z0-9-]+$/.test(slug)) return "/#loksewa/" + slug;
  return /^(federal|loksewa-resource)-/.test(slug) ? "/#loksewa" : "/#grade-11-12";
}
const PRIVATE_PAGES = new Set(["/admin", "/manage-assignments"]);

// The lesson file is gzip data stored as base64 text, split into these parts.
const LESSON_PARTS = ["01", "02", "03", "04", "05", "06", "07", "08", "08b", "09", "10", "11", "13"];
const LESSON_BASE64_LENGTH = 48620;

const isRead = request => request.method === "GET" || request.method === "HEAD";
const fetchAsset = (env, url, path, method = "GET") => env.ASSETS.fetch(new Request(new URL(path, url.origin), { method }));
const unavailable = message => new Response(message, { status: 503, headers: { "cache-control": "no-store" } });
const notAllowed = allow => new Response("Method not allowed", { status: 405, headers: { allow } });

async function servePage(request, env, url, assetPath) {
  if (!isRead(request)) return notAllowed("GET, HEAD");
  const page = await fetchAsset(env, url, assetPath, request.method);
  if (!page.ok) return unavailable("This page is temporarily unavailable.");
  const headers = new Headers(page.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "no-store");
  let body = page.body;
  if (request.method === "GET") {
    const html = await page.text();
    const closeHead = html.toLowerCase().lastIndexOf("</head>");
    body = closeHead >= 0
      ? html.slice(0, closeHead) + CARD_RIBBON_STYLE + html.slice(closeHead)
      : CARD_RIBBON_STYLE + html;
    headers.delete("content-length");
    headers.delete("content-encoding");
  }
  headers.set("x-content-type-options", "nosniff");
  // Google sign-in needs the page origin, so do not tighten this further.
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  if (PRIVATE_PAGES.has(assetPath)) headers.set("x-robots-tag", "noindex, nofollow");
  return new Response(body, { status: page.status, headers });
}

async function serveLessons(request, env, url) {
  if (request.method !== "GET") return notAllowed("GET");
  const parts = await Promise.all(LESSON_PARTS.map(part => fetchAsset(env, url, "/level7-data-v2/part" + part + ".txt")));
  if (parts.some(part => !part.ok)) return unavailable("Curriculum data is temporarily unavailable.");
  const encoded = (await Promise.all(parts.map(part => part.text()))).join("");
  if (encoded.length !== LESSON_BASE64_LENGTH) return new Response("Curriculum data failed its integrity check.", { status: 502, headers: { "cache-control": "no-store" } });
  const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
  return new Response(bytes, { headers: { "content-type": "application/gzip", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });
}

export async function handlePage(request, env, url) {
  if (PAGES[url.pathname]) return servePage(request, env, url, PAGES[url.pathname]);
  if (url.pathname === "/level7-topics.json.gz") return serveLessons(request, env, url);
  const oldPath = url.pathname.replace(/\.html$|\/$/, "");
  const target = oldPath === "/redesign/subject" ? movedSubject(url.searchParams.get("slug") || "") : MOVED[oldPath] ?? (/^\/redesign(\/|$)/.test(oldPath) ? "/" : null);
  if (target) return new Response(null, { status: 301, headers: { location: target } });
  return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
}
