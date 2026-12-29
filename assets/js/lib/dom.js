// Tiny DOM helpers. Text always goes in as text, never as HTML.
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (name === "class") node.className = value;
    else if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? "" : value);
  }
  node.append(...children.flat().filter(child => child != null && child !== false));
  return node;
}

export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "/assets/icons.svg#" + name);
  svg.append(use);
  return svg;
}

export const formatDate = value => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function toast(message) {
  $(".toast")?.remove();
  const box = el("div", { class: "toast", role: "status" }, message);
  document.body.append(box);
  setTimeout(() => box.remove(), 4500);
}

// Resolves true when the person confirms.
export function confirmDialog({ title, text, confirm, cancel = "Cancel", danger = false }) {
  return new Promise(resolve => {
    const dialog = el("dialog", { class: "dialog", "aria-label": title },
      el("h3", {}, title), el("p", {}, text),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "button quiet", onclick: () => dialog.close() }, cancel),
        el("button", { type: "button", class: "button" + (danger ? " danger" : ""), onclick: () => dialog.close("yes") }, confirm)));
    dialog.addEventListener("close", () => { dialog.remove(); resolve(dialog.returnValue === "yes"); });
    document.body.append(dialog);
    dialog.showModal();
  });
}

const observer = "IntersectionObserver" in window && new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
}, { rootMargin: "0px 0px -6% 0px" });

export function reveal(root = document) {
  for (const node of $$(".reveal:not(.is-visible)", root)) observer ? observer.observe(node) : node.classList.add("is-visible");
}
