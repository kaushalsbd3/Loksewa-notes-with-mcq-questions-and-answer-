// Notices, extra quiz questions, explanations and marks downloads.
import { json, sameOrigin } from "../lib/http.js";
import { requireAdmin } from "../lib/session.js";

function csv(name, rows) {
  const cell = v => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  return new Response("\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n"), { headers: {
    "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=" + name, "cache-control": "no-store" } });
}

export async function handleAdminTools(request, env, url) {
  const path = url.pathname, method = request.method;
  if (path === "/api/notices" && method === "GET") {
    const r = await env.DB.prepare("SELECT id,message,created_at AS createdAt FROM notices ORDER BY id DESC LIMIT 20").all();
    return json({ notices: r.results });
  }
  if (method !== "GET" && !sameOrigin(request)) return json({ error: "Cross-origin request rejected." }, 403);
  const admin = await requireAdmin(request, env);
  if (admin.response) return admin.response;
  const d = method === "POST" ? await request.json().catch(() => ({})) : {};

  if (path === "/api/admin/notices" && method === "POST") {
    const message = String(d.message || "").trim().slice(0, 1000);
    if (!message) return json({ error: "Write the notice first." }, 400);
    await env.DB.prepare("INSERT INTO notices (message,created_at) VALUES (?,?)").bind(message, new Date().toISOString()).run();
    return json({ ok: true }, 201);
  }
  if (path === "/api/admin/notices/delete" && method === "POST") {
    await env.DB.prepare("DELETE FROM notices WHERE id=?").bind(Number(d.id)).run();
    return json({ ok: true });
  }
  if (path === "/api/admin/questions" && method === "POST") {
    const set = Number(d.set), text = String(d.text || "").trim();
    const options = Array.isArray(d.options) ? d.options.map(o => String(o).trim()) : [];
    const answer = String(d.answer || "").toLowerCase();
    if (![1,2,3,4].includes(set) || !text || options.length !== 4 || options.some(o => !o) || !/^[a-d]$/.test(answer)) return json({ error: "Fill in the set, question, four options and the answer." }, 400);
    const next = await env.DB.prepare("SELECT COALESCE(MAX(question_no),0)+1 AS n FROM quiz_questions WHERE set_no=?").bind(set).first();
    await env.DB.prepare("INSERT INTO quiz_questions (set_no,question_no,question_text,option_a,option_b,option_c,option_d,correct_answer,source_file) VALUES (?,?,?,?,?,?,?,?,'admin')")
      .bind(set, next.n, text, ...options, answer).run();
    return json({ ok: true, number: next.n }, 201);
  }
  if (path === "/api/admin/explanations" && method === "POST") {
    const set = Number(d.set), number = Number(d.number), text = String(d.explanation || "").trim().slice(0, 2000);
    const q = await env.DB.prepare("SELECT question_text FROM quiz_questions WHERE set_no=? AND question_no=?").bind(set, number).first();
    if (!q) return json({ error: "No question with that set and number." }, 404);
    if (text) await env.DB.prepare("INSERT OR REPLACE INTO question_explanations (set_no,question_no,explanation) VALUES (?,?,?)").bind(set, number, text).run();
    else await env.DB.prepare("DELETE FROM question_explanations WHERE set_no=? AND question_no=?").bind(set, number).run();
    return json({ ok: true, question: q.question_text });
  }
  if (path === "/api/admin/marks.csv" && method === "GET") {
    const r = await env.DB.prepare("SELECT a.class,p.roll,a.title,a.due_at,s.submitted_at,s.marks,s.feedback FROM assignments a JOIN student_pins p ON p.class=a.class LEFT JOIN submissions s ON s.id=(SELECT MAX(id) FROM submissions WHERE assignment_id=a.id AND roll=p.roll) ORDER BY a.class,a.due_at,p.roll").all();
    return csv("assignment-marks.csv", [["Class","Roll","Assignment","Due (UTC)","Submitted (UTC)","Marks","Feedback"], ...r.results.map(x => [x.class,x.roll,x.title,x.due_at,x.submitted_at || "not submitted",x.marks,x.feedback])]);
  }
  if (path === "/api/admin/all-marks.csv" && method === "GET") {
    const [assignmentRows, quizRows] = await Promise.all([
      env.DB.prepare("SELECT a.class,p.roll,a.title,s.submitted_at AS submittedAt,s.marks,s.feedback FROM assignments a JOIN student_pins p ON p.class=a.class LEFT JOIN submissions s ON s.id=(SELECT MAX(id) FROM submissions WHERE assignment_id=a.id AND roll=p.roll) ORDER BY a.class,a.due_at,p.roll").all(),
      env.DB.prepare("SELECT st.display_name,st.email,a.question_set,a.correct_count,a.wrong_count,a.question_count,a.percentage,a.submitted_at FROM quiz_attempts a JOIN students st ON st.id=a.student_id ORDER BY a.submitted_at DESC").all()
    ]);
    const combined = [["Type","Class","Roll","Student name","Email","Assessment","Submitted (UTC)","Marks / %","Correct","Wrong","Total questions","Feedback"]];
    for (const x of assignmentRows.results || []) combined.push(["Assignment",x.class,x.roll,"","",x.title,x.submittedAt || "not submitted",x.marks ?? "", "", "", "",x.feedback || ""]);
    for (const x of quizRows.results || []) combined.push(["Loksewa MCQ","","",x.display_name,x.email,x.question_set === "all" ? "All question sets" : "Set " + x.question_set,x.submitted_at,x.percentage + "%",x.correct_count,x.wrong_count,x.question_count,""]);
    return csv("educationhub-all-student-marks.csv", combined);
  }
  if (path === "/api/admin/quiz.csv" && method === "GET") {
    const r = await env.DB.prepare("SELECT s.display_name,s.email,a.question_set,a.correct_count,a.wrong_count,a.question_count,a.percentage,a.submitted_at FROM quiz_attempts a JOIN students s ON s.id=a.student_id ORDER BY a.submitted_at DESC").all();
    return csv("quiz-results.csv", [["Name","Email","Set","Correct","Wrong","Total","Percentage","Submitted (UTC)"], ...r.results.map(x => Object.values(x))]);
  }
  return json({ error: "API endpoint not found." }, 404);
}
