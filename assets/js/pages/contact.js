// Contact page: opens the visitor's email app with the message filled in. Nothing is stored by this site.
import "../site.js";
import { $ } from "../lib/dom.js";

const ADDRESS = "Kaushalsbd3@gmail.com";

$("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#contact-name").value.trim();
  const subject = $("#contact-subject").value.trim();
  const message = $("#contact-message").value.trim();
  location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent("EducationHub: " + subject)}&body=${encodeURIComponent(message + "\n\n" + name)}`;
  $("#contact-status").textContent = "Your email app should open with the message ready to send. If it does not, email " + ADDRESS + " directly.";
});
