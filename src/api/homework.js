// Homework is set for a whole class. Anyone can read it and nothing is submitted.
import { json, sameOrigin } from "../lib/http.js";
import { requireAdmin } from "../lib/session.js";
import { readPdf, sendPdf } from "../lib/pdf.js";
import { CLASS_SIZES } from "./assignments.js";

const missingTable = error => /no such table/i.test(String(error?.message));

async function listHomework(env, cls) {
  const fields = "SELECT id,class,subject,title,details,due_at AS dueAt,file_name AS fileName FROM homework";
  try {
    const query = cls
      ? env.DB.prepare(fields + " WHERE class=? ORDER BY due_at DESC LIMIT 50").bind(cls)
      : env.DB.prepare(fields + " ORDER BY due_at DESC LIMIT 100");
    return (await query.all()).results || [];
  } catch (error) {
    // Until db/homework.sql has been applied there is simply no homework to show.
    if (missingTable(error)) return [];
    throw error;
  }
}

async function createHomework(request, env) {
  const form = await request.formData();
  const text = (name, max) => String(form.get(name) || "").trim().slice(0, max);
  const cls = text("class", 2), subject = text("subject", 80), title = text("title", 120);
  const due = Date.parse(text("dueAt", 40));
  if (!CLASS_SIZES[cls] || !subject || !title || !due) return json({ error: "Enter the class, subject, title and due date." }, 400);
  const id = crypto.randomUUID();
  const file = form.get("file");
  let pdf = null;
  if (file && typeof file !== "string" && file.size) {
    pdf = await readPdf(file);
    if (pdf.error) return json({ error: pdf.error }, 400);
  }
  const key = pdf ? "homework/" + id : null;
  try {
    await env.DB.prepare("INSERT INTO homework (id,class,subject,title,details,due_at,file_key,file_name) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, cls, subject, title, text("details", 3000), new Date(due).toISOString(), key, pdf?.name || null).run();
  } catch (error) {
    if (missingTable(error)) return json({ error: "Homework is not set up yet. Apply db/homework.sql to the database first." }, 503);
    throw error;
  }
  if (pdf) {
    try { await env.FILES.put(key, pdf.bytes); }
    catch (error) {
      await env.DB.prepare("DELETE FROM homework WHERE id=?").bind(id).run();
      throw error;
    }
  }
  return json({ ok: true }, 201);
}

export async function handleHomework(request, env, url) {
  const path = url.pathname, method = request.method;
  if (path === "/api/homework" && method === "GET") {
    const cls = url.searchParams.get("class");
    if (cls && !CLASS_SIZES[cls]) return json({ error: "Unknown class." }, 400);
    return json({ homework: await listHomework(env, cls) });
  }
  if (path === "/api/homework/file" && method === "GET") {
    const row = await env.DB.prepare("SELECT file_key,file_name FROM homework WHERE id=?").bind(String(url.searchParams.get("id"))).first();
    return sendPdf(env, row?.file_key, row?.file_name);
  }

  if (path.startsWith("/api/admin/homework") && method === "POST") {
    if (!sameOrigin(request)) return json({ error: "Cross-origin request rejected." }, 403);
    const admin = await requireAdmin(request, env);
    if (admin.response) return admin.response;
    if (path === "/api/admin/homework") return createHomework(request, env);
    if (path === "/api/admin/homework/delete") {
      const id = String((await request.json().catch(() => ({}))).id);
      const row = await env.DB.prepare("SELECT file_key FROM homework WHERE id=?").bind(id).first();
      if (!row) return json({ error: "Homework not found." }, 404);
      await env.DB.prepare("DELETE FROM homework WHERE id=?").bind(id).run();
      if (row.file_key) await env.FILES.delete(row.file_key);
      return json({ ok: true });
    }
  }
  return json({ error: "API endpoint not found." }, 404);
}
