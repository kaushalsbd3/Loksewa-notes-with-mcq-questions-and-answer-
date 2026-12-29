// EducationHub Worker: the API, plus the pages that need special headers.
import { handleApi } from "./api/index.js";
import { json } from "./lib/http.js";
import { handlePage } from "./pages.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return handlePage(request, env, url);
    try {
      return await handleApi(request, env, url);
    } catch (error) {
      console.error(url.pathname, error);
      return json({ error: "The request could not be completed. Please try again." }, 500);
    }
  }
};
