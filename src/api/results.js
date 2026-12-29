// Read-only summaries of student results for the administrator.
import { json } from "../lib/http.js";
import { requireAdmin } from "../lib/session.js";

export async function handleResults(request, env, url) {
  const path = url.pathname;
  if (path === "/api/admin/summary" && request.method === "GET") {
    const admin = await requireAdmin(request,env);
    if (admin.response) return admin.response;
    const [students,attempts,average] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM students").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM quiz_attempts").first(),
      env.DB.prepare("SELECT AVG(percentage) AS average FROM quiz_attempts").first()
    ]);
    return json({studentCount:students?.total || 0,attemptCount:attempts?.total || 0,averagePercentage:average?.average || 0});
  }
  if (path === "/api/admin/attempts" && request.method === "GET") {
    const admin = await requireAdmin(request,env);
    if (admin.response) return admin.response;
    const result = await env.DB.prepare("SELECT a.id,a.question_set AS questionSet,a.question_count AS total,a.attempted_count AS attempted,a.correct_count AS correct,a.wrong_count AS wrong,a.unanswered_count AS unanswered,a.percentage,a.submitted_at AS submittedAt,s.display_name AS studentName,s.email AS studentEmail FROM quiz_attempts a JOIN students s ON s.id=a.student_id ORDER BY a.submitted_at DESC LIMIT 500").all();
    return json({attempts:result.results || []});
  }
  return null;
}
