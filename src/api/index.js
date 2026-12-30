// Sends each /api/ request to the module that owns it.
import { json } from "../lib/http.js";
import { handleAuth } from "./auth.js";
import { handleQuiz } from "./quiz.js";
import { handleResults } from "./results.js";
import { handleAssignments } from "./assignments.js";
import { handleHomework } from "./homework.js";
import { handleAdminTools } from "./admin-tools.js";

const ADMIN_TOOLS = /^\/api\/admin\/(notices|questions|explanations|all-marks\.csv|marks\.csv|quiz\.csv)/;

async function health(env) {
  const [check, bank] = await Promise.all([
    env.DB.prepare("SELECT 1 AS ok").first(),
    env.DB.prepare("SELECT COUNT(*) AS total FROM quiz_questions").first()
  ]);
  return json({ ok: !!check?.ok, service: "EducationHub MCQ API", database: !!check?.ok, questionCount: bank?.total || 0 });
}

export async function handleApi(request, env, url) {
  const path = url.pathname;
  if (path === "/api/health" && request.method === "GET") return health(env);
  if (path === "/api/old-is-gold.json") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }
    const assetUrl = new URL("/assets/js/data/old-is-gold.json", url.origin);
    const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method }));
    if (!asset.ok) return json({ error: "Old is Gold question data is temporarily unavailable." }, 503);
    const headers = new Headers(asset.headers);
    headers.set("content-type", "application/json; charset=utf-8");
    headers.set("cache-control", "public, max-age=300, stale-while-revalidate=3600");
    headers.set("x-content-type-options", "nosniff");
    return new Response(request.method === "HEAD" ? null : asset.body, { status: 200, headers });
  }
  if (path.startsWith("/api/assignments") || path.startsWith("/api/admin/assignments")) return handleAssignments(request, env, url);
  if (path.startsWith("/api/homework") || path.startsWith("/api/admin/homework")) return handleHomework(request, env, url);
  if (path === "/api/notices" || ADMIN_TOOLS.test(path)) return handleAdminTools(request, env, url);
  for (const handler of [handleAuth, handleQuiz, handleResults]) {
    const response = await handler(request, env, url);
    if (response) return response;
  }
  return json({ error: "API endpoint not found." }, 404);
}
