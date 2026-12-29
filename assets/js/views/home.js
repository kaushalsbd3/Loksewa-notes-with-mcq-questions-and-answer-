// Home: shows the notice board when there is something on it.
import { $, el, formatDate } from "../lib/dom.js";
import { api } from "../lib/api.js";

export async function init() {
  const { notices } = await api("/api/notices").catch(() => ({ notices: [] }));
  if (!notices?.length) return;
  $("#home-notice-list").replaceChildren(...notices.slice(0, 3).map(notice =>
    el("article", { class: "card" }, el("p", { class: "pre" }, notice.message), el("span", { class: "small muted" }, formatDate(notice.createdAt)))));
  $("#home-notices").hidden = false;
}
