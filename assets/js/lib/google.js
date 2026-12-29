// Loads Google Identity Services only on pages where someone may sign in.
import { api } from "./api.js";

let library = null;

function loadLibrary() {
  library ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => { library = null; script.remove(); reject(new Error("Google sign-in is temporarily unavailable. Please try again later.")); };
    document.head.append(script);
  });
  return library;
}

// onResult receives the server's reply; onError receives a readable Error.
export async function renderGoogleButton(host, { onStart, onResult, onError }) {
  const { clientId } = await api("/api/auth/google/config");
  if (!clientId) throw new Error("Google sign-in is not configured yet. Please contact the EducationHub administrator.");
  await loadLibrary();
  google.accounts.id.initialize({
    client_id: clientId, auto_select: false, cancel_on_tap_outside: true,
    callback: async ({ credential }) => {
      onStart?.();
      try { onResult(await api("/api/auth/google", { body: { credential } })); }
      catch (error) { onError(error); }
    }
  });
  const width = Math.round(Math.min(400, Math.max(220, host.clientWidth)));
  google.accounts.id.renderButton(host, { theme: "outline", size: "large", shape: "rectangular", text: "continue_with", width, logo_alignment: "left" });
}
