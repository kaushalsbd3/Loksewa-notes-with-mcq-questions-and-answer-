// A deck of flip cards.
import { el } from "../lib/dom.js";

export function mountFlashcards(host, cards) {
  let index = 0;
  const front = el("strong"), back = el("strong"), count = el("span", { class: "muted", "aria-live": "polite" });
  const faces = [
    el("span", { class: "flashcard-face" }, front, el("small", {}, "Select the card to see the answer")),
    el("span", { class: "flashcard-face back" }, back, el("small", {}, "Select the card to see the question"))
  ];
  const card = el("button", { type: "button", class: "flashcard", "aria-pressed": "false", onclick: () => flip(card.getAttribute("aria-pressed") !== "true") },
    el("span", { class: "flashcard-inner" }, faces));
  const previous = el("button", { type: "button", class: "button quiet small", onclick: () => go(index - 1) }, "Previous");
  const next = el("button", { type: "button", class: "button quiet small", onclick: () => go(index + 1) }, "Next");

  function flip(showBack) {
    card.setAttribute("aria-pressed", String(showBack));
    faces[0].setAttribute("aria-hidden", String(showBack));
    faces[1].setAttribute("aria-hidden", String(!showBack));
  }
  function go(target) {
    index = target;
    front.textContent = cards[index].question;
    back.textContent = cards[index].answer;
    count.textContent = `${index + 1} of ${cards.length}`;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    flip(false);
  }
  host.replaceChildren(card, el("div", { class: "deck-nav" }, previous, count, next));
  go(0);
}
