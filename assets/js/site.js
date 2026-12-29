// Behaviour shared by every public page: menu, theme, account link and reveals.
import { $, $$, reveal } from "./lib/dom.js";
import { loadSession, onSession } from "./session.js";

const nav = $("#site-nav");
const menuToggle = $(".menu-toggle");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}
menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("click", event => { if (!event.target.closest(".site-header")) setMenu(false); });
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
  setMenu(false);
  menuToggle.focus();
});

$(".theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("eh-theme", root.dataset.theme); } catch { /* Private browsing: the theme lasts for this page only. */ }
});

// Marks the current page in the menu. Paths look like "/#notes" or "/assignments".
export function markCurrent(path) {
  for (const link of $$("a", nav)) {
    if (link.getAttribute("href") === path) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

onSession(student => { $("#account-link").textContent = student ? "Account" : "Sign in"; });
loadSession();
if (location.pathname !== "/") markCurrent(location.pathname.replace(/\.html$/, ""));
reveal();
