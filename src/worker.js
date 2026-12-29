// EducationHub Worker: the API, plus the pages that need special headers.
import { handleApi } from "./api/index.js";
import { json } from "./lib/http.js";
import { handlePage } from "./pages.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/assets/")) {
      const asset = await env.ASSETS.fetch(request);
      if (!asset.ok) return asset;
      const headers = new Headers(asset.headers);
      headers.set("cache-control", url.searchParams.has("v")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=86400, stale-while-revalidate=604800");
      return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
    }
    if (!url.pathname.startsWith("/api/")) return handlePage(request, env, url);
    try {
      return await handleApi(request, env, url);
    } catch (error) {
      console.error(url.pathname, error);
      return json({ error: "The request could not be completed. Please try again." }, 500);
    }
  }
};
