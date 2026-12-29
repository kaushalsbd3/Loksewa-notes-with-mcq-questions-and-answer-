// Public contact details. Fill these in to switch on the matching parts of the page.
// Anything left empty is shown as "Coming soon".
const CONTACT = {
  email: "",    // for example "name@example.com"; this also switches on the message form
  telegram: "", // username without the @
  linkedin: ""  // full profile address, starting with https://
};

(() => {
  "use strict";
  const links = {
    email: CONTACT.email && { href: "mailto:" + CONTACT.email, text: CONTACT.email },
    telegram: CONTACT.telegram && { href: "https://t.me/" + CONTACT.telegram, text: "@" + CONTACT.telegram },
    linkedin: CONTACT.linkedin && { href: CONTACT.linkedin, text: "View LinkedIn profile" }
  };
  for (const [name, link] of Object.entries(links)) {
    if (!link) continue;
    const anchor = Object.assign(document.createElement("a"), { href: link.href, textContent: link.text });
    document.querySelector('[data-contact="' + name + '"]').replaceChildren(anchor);
  }

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!CONTACT.email) {
    for (const field of form.elements) field.disabled = true;
    document.getElementById("form-note").textContent = "The message form is coming soon.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!CONTACT.email) return;
    const { name, email, subject, message } = Object.fromEntries(new FormData(form));
    const body = "Name: " + name + "\nEmail: " + email + "\n\n" + message;
    location.href = "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    // The form keeps its text, because the message is not sent until the visitor sends it.
    status.textContent = "Your email app should now be open. Press send there to deliver your message. If nothing opened, write to " + CONTACT.email + ".";
    status.hidden = false;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
