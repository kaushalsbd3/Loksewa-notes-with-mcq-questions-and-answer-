// A PDF button that knows whether its file has been uploaded.
// Extra parts named name-2.pdf, name-3.pdf and so on get their own buttons.
import { el } from "./dom.js";

const MAX_PARTS = 10;
const cache = new Map();

async function exists(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url, { method: "HEAD" }).then(response => response.ok));
    cache.get(url).catch(() => cache.delete(url));
  }
  return cache.get(url);
}

async function countParts(url) {
  if (!await exists(url)) return 0;
  let parts = 1;
  while (parts < MAX_PARTS && await exists(url.replace(".pdf", `-${parts + 1}.pdf`))) parts++;
  return parts;
}

export function pdfButton(url, name, label = "Open PDF") {
  const host = el("span", { class: "actions" }, el("span", { class: "small muted" }, "Checking…"));
  const link = (href, text) => el("a", { class: "button small", href, target: "_blank", rel: "noopener", "aria-label": `${text}: ${name}` }, text);
  countParts(url).then(parts => {
    if (!parts) host.replaceChildren(el("span", { class: "chip soon" }, "Coming soon"));
    else if (parts === 1) host.replaceChildren(link(url, label));
    else host.replaceChildren(...Array.from({ length: parts }, (_, i) => link(i ? url.replace(".pdf", `-${i + 1}.pdf`) : url, `Part ${i + 1}`)));
  }).catch(() => host.replaceChildren(link(url, label))); // Offline or blocked: leave a normal link.
  return host;
}
