const COOKIE = "__Host-eh_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store", "x-content-type-options": "nosniff",
    "referrer-policy": "same-origin", ...extra
  }});
}
function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function sha256(value) {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: unb64url(salt), iterations: 310000, hash: "SHA-256" }, key, 256);
  return b64url(new Uint8Array(bits));
}
function randomToken() { return b64url(crypto.getRandomValues(new Uint8Array(32))); }
function cookieValue(request) {
  const cookies = (request.headers.get("Cookie") || "").split(";");
  const item = cookies.map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return item ? item.slice(COOKIE.length + 1) : null;
}
function sessionCookie(token) {
  return COOKIE + "=" + token + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict";
}
function clearCookie() { return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"; }
function isEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
async function bodyJson(request) {
  const text = await request.text();
  if (text.length > 100000) throw new Error("Request is too large.");
  try { return JSON.parse(text); } catch { throw new Error("Invalid JSON request."); }
}
async function getStudent(request, env) {
  const token = cookieValue(request);
  if (!token) return null;
  const hash = await sha256(token);
  return await env.DB.prepare("SELECT s.id,s.email,s.display_name FROM sessions x JOIN students s ON s.id=x.student_id WHERE x.id_hash=? AND x.expires_at>? AND s.status='active'")
    .bind(hash, new Date().toISOString()).first();
}
async function makeSession(studentId, env) {
  const token = randomToken();
  const hash = await sha256(token);
  const expiry = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id_hash,student_id,expires_at) VALUES (?,?,?)").bind(hash, studentId, expiry).run();
  return token;
}
async function audit(env, studentId, eventType, detail = null) {
  await env.DB.prepare("INSERT INTO audit_events (actor_student_id,event_type,detail_json) VALUES (?,?,?)")
    .bind(studentId || null, eventType, detail ? JSON.stringify(detail) : null).run();
}
function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}
async function accessIdentity(request, env) {
  const team = (env.ACCESS_TEAM_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const audience = env.ACCESS_AUD || "";
  if (!team || !audience) return { ok: false, unavailable: true };
  const jwt = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!jwt) return { ok: false };
  const parts = jwt.split(".");
  if (parts.length !== 3) return { ok: false };
  try {
    const header = JSON.parse(new TextDecoder().decode(unb64url(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(unb64url(parts[1])));
    if (header.alg !== "RS256" || !header.kid) return { ok: false };
    const response = await fetch("https://" + team + "/cdn-cgi/access/certs");
    if (!response.ok) return { ok: false };
    const jwks = await response.json();
    const jwk = (jwks.keys || []).find(key => key.kid === header.kid);
    if (!jwk) return { ok: false };
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const verified = await crypto.subtle.verify({ name: "RSASSA-PKCS1-v1_5" }, publicKey, unb64url(parts[2]), encoder.encode(parts[0] + "." + parts[1]));
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const now = Math.floor(Date.now() / 1000);
    if (!verified || claims.iss !== "https://" + team || !aud.includes(audience) || !claims.exp || claims.exp <= now || (claims.nbf && claims.nbf > now)) return { ok: false };
    return { ok: true, email: String(claims.email || "").toLowerCase() };
  } catch { return { ok: false }; }
}
async function requireAdmin(request, env) {
  const identity = await accessIdentity(request, env);
  if (identity.unavailable) return { response: json({ error: "Administrator access is not configured yet." }, 503) };
  if (!identity.ok || identity.email !== String(env.ADMIN_EMAIL || "").toLowerCase()) return { response: json({ error: "Administrator access required." }, 403) };
  return { email: identity.email };
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === "/api/health" && request.method === "GET") return json({ ok: true, service: "EducationHub MCQ API", database: "connected" });
  if (path === "/api/me" && request.method === "GET") {
    const student = await getStudent(request, env);
    return json({ authenticated: !!student, student: student ? { id: student.id, email: student.email, displayName: student.display_name } : null });
  }
  if (path === "/api/register" && request.method === "POST") {
    if (!sameOrigin(request)) return json({ error: "Cross-origin request rejected." }, 403);
    const data = await bodyJson(request);
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");
    if (name.length < 2 || name.length > 80) return json({ error: "Enter a name between 2 and 80 characters." }, 400);
    if (!isEmail(email)) return json({ error: "Enter a valid email address." }, 400);
    if (email === String(env.ADMIN_EMAIL || "").toLowerCase()) return json({ error: "This email is reserved for the EducationHub administrator." }, 403);
    if (password.length < 10 || password.length > 128) return json({ error: "Password must contain 10 to 128 characters." }, 400);
    const exists = await env.DB.prepare("SELECT id FROM students WHERE email=?").bind(email).first();
    if (exists) return json({ error: "An account with this email already exists. Please sign in." }, 409);
    const salt = randomToken();
    const hash = await passwordHash(password, salt);
    const id = crypto.randomUUID();
    try {
      await env.DB.prepare("INSERT INTO students (id,email,display_name,password_hash,password_salt) VALUES (?,?,?,?,?)").bind(id,email,name,hash,salt).run();
    } catch { return json({ error: "Could not create the account. Please try again." }, 409); }
    await audit(env,id,"student.registered");
    const token = await makeSession(id,env);
    return json({ ok:true, student:{id,email,displayName:name} },201,{"set-cookie":sessionCookie(token)});
  }
  if (path === "/api/login" && request.method === "POST") {
    if (!sameOrigin(request)) return json({ error:"Cross-origin request rejected." },403);
    const data = await bodyJson(request);
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");
    if (!isEmail(email) || !password) return json({error:"Enter your email and password."},400);
    const student = await env.DB.prepare("SELECT id,email,display_name,password_hash,password_salt,status FROM students WHERE email=?").bind(email).first();
    if (!student || student.status !== "active") return json({error:"Email or password is incorrect."},401);
    const hash = await passwordHash(password,student.password_salt);
    if (hash !== student.password_hash) {
      await audit(env,student.id,"student.login_failed");
      return json({error:"Email or password is incorrect."},401);
    }
    await env.DB.prepare("UPDATE students SET last_login_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(student.id).run();
    await audit(env,student.id,"student.login");
    const token = await makeSession(student.id,env);
    return json({ok:true,student:{id:student.id,email:student.email,displayName:student.display_name}},200,{"set-cookie":sessionCookie(token)});
  }
  if (path === "/api/logout" && request.method === "POST") {
    if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
    const token = cookieValue(request);
    if (token) {
      const hash = await sha256(token);
      const session = await env.DB.prepare("SELECT student_id FROM sessions WHERE id_hash=?").bind(hash).first();
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash=?").bind(hash).run();
      if (session) await audit(env,session.student_id,"student.logout");
    }
    return json({ok:true},200,{"set-cookie":clearCookie()});
  }
  if (path === "/api/quiz/questions" && request.method === "GET") {
    const student = await getStudent(request,env);
    if (!student) return json({error:"Please sign in to access the question bank."},401);
    const set = url.searchParams.get("set") || "all";
    let result;
    const fields = "SELECT set_no AS set,question_no AS number,question_text AS text,option_a AS optionA,option_b AS optionB,option_c AS optionC,option_d AS optionD FROM quiz_questions";
    if (set === "all") result = await env.DB.prepare(fields + " ORDER BY set_no,question_no").all();
    else if (/^[1-4]$/.test(set)) result = await env.DB.prepare(fields + " WHERE set_no=? ORDER BY question_no").bind(Number(set)).all();
    else return json({error:"Invalid question set."},400);
    const questions = (result.results || []).map(q => ({set:q.set,number:q.number,text:q.text,options:[q.optionA,q.optionB,q.optionC,q.optionD]}));
    return json({questions});
  }
  if (path === "/api/quiz/submit" && request.method === "POST") {
    if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
    const student = await getStudent(request,env);
    if (!student) return json({error:"Your session has expired. Please sign in again."},401);
    const data = await bodyJson(request);
    const set = data.set === "all" ? "all" : String(data.set);
    if (set !== "all" && !/^[1-4]$/.test(set)) return json({error:"Invalid question set."},400);
    if (!Array.isArray(data.answers) || data.answers.length > 355) return json({error:"Invalid answer submission."},400);
    const rows = set === "all"
      ? await env.DB.prepare("SELECT set_no,question_no,correct_answer FROM quiz_questions ORDER BY set_no,question_no").all()
      : await env.DB.prepare("SELECT set_no,question_no,correct_answer FROM quiz_questions WHERE set_no=? ORDER BY question_no").bind(Number(set)).all();
    const questions = rows.results || [];
    if (!questions.length) return json({error:"No questions are available for this set."},500);
    const expected = new Set(questions.map(q => q.set_no + ":" + q.question_no));
    const submitted = new Map();
    for (const item of data.answers) {
      const key = Number(item.set) + ":" + Number(item.number);
      const choice = item.choice == null || item.choice === "" ? null : String(item.choice).toLowerCase();
      if (!expected.has(key) || submitted.has(key) || (choice !== null && !/^[a-d]$/.test(choice))) return json({error:"The submitted answers do not match this test."},400);
      submitted.set(key,choice);
    }
    const review = questions.map(q => {
      const key = q.set_no + ":" + q.question_no;
      const selected = submitted.get(key) || null;
      return {set:q.set_no,number:q.question_no,selected,correctAnswer:q.correct_answer,isCorrect:selected === q.correct_answer};
    });
    const correct = review.filter(item => item.isCorrect).length;
    const attempted = review.filter(item => item.selected !== null).length;
    const wrong = attempted - correct;
    const unanswered = questions.length - attempted;
    const percentage = Number((correct / questions.length * 100).toFixed(2));
    const duration = Number.isInteger(data.durationSeconds) ? Math.max(0,Math.min(86400,data.durationSeconds)) : null;
    const attemptId = crypto.randomUUID();
    const statements = [env.DB.prepare("INSERT INTO quiz_attempts (id,student_id,question_set,question_count,attempted_count,correct_count,wrong_count,unanswered_count,percentage,duration_seconds) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(attemptId,student.id,set,questions.length,attempted,correct,wrong,unanswered,percentage,duration)];
    for (const item of review) statements.push(env.DB.prepare("INSERT INTO quiz_attempt_answers (attempt_id,question_set,question_number,selected_answer,correct_answer,is_correct) VALUES (?,?,?,?,?,?)").bind(attemptId,item.set,item.number,item.selected,item.correctAnswer,item.isCorrect ? 1 : 0));
    statements.push(env.DB.prepare("INSERT INTO audit_events (actor_student_id,event_type,detail_json) VALUES (?,?,?)").bind(student.id,"quiz.submitted",JSON.stringify({attemptId,set,questionCount:questions.length,correct,percentage})));
    await env.DB.batch(statements);
    return json({ok:true,attempt:{id:attemptId,set,total:questions.length,attempted,correct,wrong,unanswered,percentage,durationSeconds:duration},review},201);
  }
  if (path === "/api/my-attempts" && request.method === "GET") {
    const student = await getStudent(request,env);
    if (!student) return json({error:"Please sign in to view your results."},401);
    const result = await env.DB.prepare("SELECT id,question_set AS questionSet,question_count AS total,attempted_count AS attempted,correct_count AS correct,wrong_count AS wrong,unanswered_count AS unanswered,percentage,submitted_at AS submittedAt,duration_seconds AS durationSeconds FROM quiz_attempts WHERE student_id=? ORDER BY submitted_at DESC LIMIT 50").bind(student.id).all();
    return json({attempts:result.results || []});
  }
  if (path === "/api/admin/attempts" && request.method === "GET") {
    const admin = await requireAdmin(request,env);
    if (admin.response) return admin.response;
    const result = await env.DB.prepare("SELECT a.id,a.question_set AS questionSet,a.question_count AS total,a.attempted_count AS attempted,a.correct_count AS correct,a.wrong_count AS wrong,a.unanswered_count AS unanswered,a.percentage,a.submitted_at AS submittedAt,s.display_name AS studentName,s.email AS studentEmail FROM quiz_attempts a JOIN students s ON s.id=a.student_id ORDER BY a.submitted_at DESC LIMIT 500").all();
    return json({attempts:result.results || []});
  }
  return json({error:"API endpoint not found."},404);
}
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    let path = url.pathname;
    try { path = decodeURIComponent(path); } catch {}
    if (path === "/data/mcq-bank.json") return new Response("Not found",{status:404,headers:{"cache-control":"no-store"}});
    if (path.startsWith("/api/")) {
      try { return await handleApi(request,env); }
      catch (error) { return json({error:"The request could not be completed. Please try again."},500); }
    }
    return new Response("Not found",{status:404});
  }
};