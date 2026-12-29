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
  if (path.startsWith("/api/assignments") || path.startsWith("/api/admin/assignments")) return handleAssignments(request, env, url);
  if (path.startsWith("/api/homework") || path.startsWith("/api/admin/homework")) return handleHomework(request, env, url);
  if (path === "/api/notices" || ADMIN_TOOLS.test(path)) return handleAdminTools(request, env, url);
  for (const handler of [handleAuth, handleQuiz, handleResults]) {
    const response = await handler(request, env, url);
    if (response) return response;
  }
  return json({ error: "API endpoint not found." }, 404);
}
