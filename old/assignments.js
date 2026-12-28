// Class assignments. Records live in D1, PDF files in the FILES key-value store.
export const CLASS_SIZES = { "11": 10, "12": 5 };
const MAX_BYTES = 10 * 1024 * 1024;

const validRoll = (cls, roll) => Number.isInteger(roll) && roll >= 1 && roll <= (CLASS_SIZES[cls] || 0);

async function readPdf(file) {
  if (!file || typeof file === "string" || !file.size) return { error: "Choose a PDF file." };
  if (file.size > MAX_BYTES) return { error: "The PDF must be 10 MB or smaller." };
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return { error: "Only PDF files can be uploaded." };
  return { bytes, name: String(file.name || "file.pdf").replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "").slice(-100) || "file.pdf" };
}

const newPin = () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);

// Returns null when the PIN is right, otherwise an error response. Wrong tries are limited.
async function checkPin(env, request, cls, roll, pin, { json, sha256 }) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const keys = [[await sha256("pin|" + ip + "|" + cls + "|" + roll), 5], [await sha256("pin-ip|" + ip), 60], [await sha256("pin-roll|" + cls + "|" + roll), 30]];
  for (const [key, limit] of keys) {
    const r = await env.DB.prepare("SELECT COUNT(*) AS total FROM admin_login_attempts WHERE ip_hash=? AND attempted_at>datetime('now','-15 minutes')").bind(key).first();
    if ((r?.total || 0) >= limit) return json({ error: "Too many wrong PINs. Please wait 15 minutes." }, 429);
  }
  const row = await env.DB.prepare("SELECT pin FROM student_pins WHERE class=? AND roll=?").bind(cls, roll).first();
  if (row && row.pin === String(pin || "")) return null;
  await env.DB.batch(keys.map(([key]) => env.DB.prepare("INSERT INTO admin_login_attempts (ip_hash) VALUES (?)").bind(key)));
  return json({ error: "Wrong PIN. Ask your teacher for your PIN." }, 401);
}

async function sendPdf(env, key, name, json) {
  const bytes = key ? await env.FILES.get(key, "arrayBuffer") : null;
  if (!bytes) return json({ error: "File not found." }, 404);
  return new Response(bytes, { headers: {
    "content-type": "application/pdf",
    "content-disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(name),
    "cache-control": "no-store", "x-content-type-options": "nosniff"
  }});
}

// helpers: json, sameOrigin, requireAdmin, sha256 come from worker.js
export async function handleAssignments(request, env, url, helpers) {
  const { json, sameOrigin, requireAdmin, sha256 } = helpers;
  const path = url.pathname, method = request.method;
  if (method !== "GET" && !sameOrigin(request)) return json({ error: "Cross-origin request rejected." }, 403);

  if (path === "/api/assignments/mine" && method === "POST") {
    const data = await request.json().catch(() => ({}));
    const cls = String(data.class), roll = Number(data.roll);
    if (!validRoll(cls, roll)) return json({ error: "Choose your class and roll number." }, 400);
    const wrong = await checkPin(env, request, cls, roll, data.pin, helpers);
    if (wrong) return wrong;
    const list = await env.DB.prepare("SELECT id,title,instructions,due_at AS dueAt,question_name AS questionName FROM assignments WHERE class=? ORDER BY due_at DESC").bind(cls).all();
    const mine = await env.DB.prepare("SELECT s.assignment_id AS assignmentId,s.file_name AS fileName,s.submitted_at AS submittedAt,s.marks,s.feedback FROM submissions s JOIN assignments a ON a.id=s.assignment_id WHERE a.class=? AND s.roll=? ORDER BY s.id").bind(cls, roll).all();
    const latest = new Map(mine.results.map(s => [s.assignmentId, s]));
    return json({ assignments: list.results.map(a => ({ ...a, closed: Date.now() > Date.parse(a.dueAt), submission: latest.get(a.id) || null })) });
  }

  if (path === "/api/assignments/question" && method === "GET") {
    const row = await env.DB.prepare("SELECT question_key,question_name FROM assignments WHERE id=?").bind(url.searchParams.get("id")).first();
    return sendPdf(env, row?.question_key, row?.question_name, json);
  }

  if (path === "/api/assignments/submit" && method === "POST") {
    if (Number(request.headers.get("content-length")) > MAX_BYTES + 100000) return json({ error: "The PDF must be 10 MB or smaller." }, 413);
    const limitKey = await sha256("upload|" + (request.headers.get("CF-Connecting-IP") || "unknown"));
    const recent = await env.DB.prepare("SELECT COUNT(*) AS total FROM admin_login_attempts WHERE ip_hash=? AND attempted_at>datetime('now','-15 minutes')").bind(limitKey).first();
    // A whole class may share one school connection, so this is generous.
    if ((recent?.total || 0) >= 60) return json({ error: "Too many uploads. Please wait 15 minutes." }, 429);
    const form = await request.formData();
    const assignment = await env.DB.prepare("SELECT id,class,due_at FROM assignments WHERE id=?").bind(String(form.get("id"))).first();
    const roll = Number(form.get("roll"));
    if (!assignment || !validRoll(assignment.class, roll)) return json({ error: "Assignment or roll number not found." }, 400);
    const wrong = await checkPin(env, request, assignment.class, roll, form.get("pin"), helpers);
    if (wrong) return wrong;
    if (Date.now() > Date.parse(assignment.due_at)) return json({ error: "The due date has passed." }, 403);
    const pdf = await readPdf(form.get("file"));
    if (pdf.error) return json({ error: pdf.error }, 400);
    const key = "submission/" + assignment.id + "/" + roll + "/" + crypto.randomUUID();
    await env.FILES.put(key, pdf.bytes);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO submissions (assignment_id,roll,file_key,file_name,submitted_at) VALUES (?,?,?,?,?)").bind(assignment.id, roll, key, pdf.name, new Date().toISOString()),
      env.DB.prepare("INSERT INTO admin_login_attempts (ip_hash) VALUES (?)").bind(limitKey)
    ]);
    return json({ ok: true }, 201);
  }

  if (path.startsWith("/api/admin/assignments")) {
    const admin = await requireAdmin(request, env);
    if (admin.response) return admin.response;

    if (path === "/api/admin/assignments" && method === "GET") {
      await env.DB.batch(Object.entries(CLASS_SIZES).flatMap(([c, n]) => Array.from({ length: n }, (_, i) =>
        env.DB.prepare("INSERT OR IGNORE INTO student_pins (class,roll,pin) VALUES (?,?,?)").bind(c, i + 1, newPin()))));
      const pins = await env.DB.prepare("SELECT class,roll,pin FROM student_pins ORDER BY class,roll").all();
      const list = await env.DB.prepare("SELECT id,class,title,instructions,due_at AS dueAt,question_name AS questionName FROM assignments ORDER BY due_at DESC").all();
      const subs = await env.DB.prepare("SELECT id,assignment_id AS assignmentId,roll,file_name AS fileName,submitted_at AS submittedAt,marks,feedback FROM submissions ORDER BY id").all();
      return json({ pins: pins.results, classSizes: CLASS_SIZES, assignments: list.results, submissions: subs.results });
    }
    if (path === "/api/admin/assignments" && method === "POST") {
      const form = await request.formData();
      const cls = String(form.get("class")), title = String(form.get("title") || "").trim();
      const due = Date.parse(String(form.get("dueAt")));
      if (!CLASS_SIZES[cls] || !title || title.length > 120 || !due) return json({ error: "Enter the class, title and due date." }, 400);
      const id = crypto.randomUUID();
      let key = null, name = null;
      const file = form.get("file");
      if (file && typeof file !== "string" && file.size) {
        const pdf = await readPdf(file);
        if (pdf.error) return json({ error: pdf.error }, 400);
        key = "question/" + id; name = pdf.name;
        await env.FILES.put(key, pdf.bytes);
      }
      await env.DB.prepare("INSERT INTO assignments (id,class,title,instructions,due_at,question_key,question_name) VALUES (?,?,?,?,?,?,?)")
        .bind(id, cls, title, String(form.get("instructions") || "").slice(0, 3000), new Date(due).toISOString(), key, name).run();
      return json({ ok: true }, 201);
    }
    if (path === "/api/admin/assignments/edit" && method === "POST") {
      const d = await request.json().catch(() => ({}));
      const title = String(d.title || "").trim(), due = Date.parse(String(d.dueAt));
      if (!title || title.length > 120 || !due) return json({ error: "Enter the title and due date." }, 400);
      await env.DB.prepare("UPDATE assignments SET title=?,instructions=?,due_at=? WHERE id=?").bind(title, String(d.instructions || "").slice(0, 3000), new Date(due).toISOString(), String(d.id)).run();
      return json({ ok: true });
    }
    if (path === "/api/admin/assignments/delete" && method === "POST") {
      const id = String((await request.json().catch(() => ({}))).id);
      const row = await env.DB.prepare("SELECT question_key FROM assignments WHERE id=?").bind(id).first();
      if (!row) return json({ error: "Assignment not found." }, 404);
      const files = await env.DB.prepare("SELECT file_key FROM submissions WHERE assignment_id=?").bind(id).all();
      await env.DB.batch([env.DB.prepare("DELETE FROM submissions WHERE assignment_id=?").bind(id), env.DB.prepare("DELETE FROM assignments WHERE id=?").bind(id)]);
      for (const key of [row.question_key, ...files.results.map(f => f.file_key)]) if (key) await env.FILES.delete(key);
      return json({ ok: true });
    }
    if (path === "/api/admin/assignments/pin" && method === "POST") {
      const d = await request.json().catch(() => ({}));
      if (!validRoll(String(d.class), Number(d.roll))) return json({ error: "Unknown student." }, 400);
      await env.DB.prepare("INSERT OR REPLACE INTO student_pins (class,roll,pin) VALUES (?,?,?)").bind(String(d.class), Number(d.roll), newPin()).run();
      return json({ ok: true });
    }
    if (path === "/api/admin/assignments/file" && method === "GET") {
      const row = await env.DB.prepare("SELECT s.file_key,s.file_name,s.roll,a.class FROM submissions s JOIN assignments a ON a.id=s.assignment_id WHERE s.id=?").bind(url.searchParams.get("id")).first();
      return sendPdf(env, row?.file_key, row ? "class" + row.class + "-roll" + row.roll + "-" + row.file_name : "", json);
    }
    if (path === "/api/admin/assignments/mark" && method === "POST") {
      const data = await request.json().catch(() => ({}));
      await env.DB.prepare("UPDATE submissions SET marks=?,feedback=? WHERE id=?")
        .bind(String(data.marks || "").slice(0, 20), String(data.feedback || "").slice(0, 1000), Number(data.id)).run();
      return json({ ok: true });
    }
  }
  return json({ error: "API endpoint not found." }, 404);
}
