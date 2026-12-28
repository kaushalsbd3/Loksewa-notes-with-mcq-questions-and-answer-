import { handleFeatures } from "./features.js";
import { handleAssignments } from "./assignments.js";
// Keep the deployed Worker and its static EducationHub assets in sync.
const COOKIE = "__Host-eh_session";
const ADMIN_COOKIE = "__Host-eh_admin";
const ADMIN_SESSION_SECONDS = 8 * 60 * 60;
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();
const ADMIN_HTML = "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>EducationHub · Private Results</title>\n<style>\n:root{font-family:Inter,system-ui,-apple-system,\"Segoe UI\",sans-serif;color:#172b4d;background:#f5f7fb}*{box-sizing:border-box}body{margin:0}.wrap{width:min(1180px,calc(100% - 32px));margin:34px auto}.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:25px}.eyebrow{color:#3157d5;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin:0 0 7px}h1{font-size:clamp(26px,4vw,36px);letter-spacing:-.04em;margin:0}p{color:#64748b}.btn{border:0;border-radius:10px;background:#3157d5;color:white;font-weight:750;padding:11px 16px;cursor:pointer}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:24px}.card{background:white;border:1px solid #e2e8f0;border-radius:15px;padding:19px;box-shadow:0 6px 22px #14264d0a}.card span{color:#64748b;font-size:13px}.card strong{display:block;font-size:29px;margin-top:5px}.table-card{overflow:hidden;padding:0}.table-head{padding:20px;border-bottom:1px solid #e2e8f0}.table-head h2{margin:0;font-size:19px}.table-scroll{overflow:auto}table{border-collapse:collapse;width:100%;min-width:760px}th,td{text-align:left;padding:13px 16px;border-bottom:1px solid #edf0f5;font-size:13px}th{color:#64748b;background:#fafbfe;font-weight:750}td.score{font-weight:800;color:#2455c7;white-space:nowrap}.status{padding:12px 16px;color:#64748b;font-size:13px}.error{color:#a3342b}.empty{text-align:center;padding:28px;color:#64748b}@media(max-width:650px){.top{align-items:flex-start;flex-direction:column}.stats{grid-template-columns:1fr}.card{padding:15px}}\n</style></head><body><section id=\"admin-login\" style=\"display:none;max-width:430px;margin:9vh auto;padding:28px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 12px 40px #14264d12\"><p class=\"eyebrow\">EducationHub · Secure administrator login</p><h1 style=\"font-size:28px\">Administrator sign in</h1><p>Sign in to view submitted student MCQ marks and test history.</p><form id=\"admin-login-form\"><label style=\"display:block;margin:14px 0 6px;font-size:13px;font-weight:700\">Username</label><input id=\"admin-username\" name=\"username\" autocomplete=\"username\" value=\"admin\" required style=\"width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px\"><label style=\"display:block;margin:14px 0 6px;font-size:13px;font-weight:700\">Password</label><input id=\"admin-password\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required style=\"width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px\"><button class=\"btn\" type=\"submit\" style=\"width:100%;margin-top:18px\">Sign in</button><p id=\"login-status\" class=\"status\" role=\"alert\"></p></form></section><main class=\"wrap\" id=\"admin-app\" style=\"display:none\">\n<header class=\"top\"><div><p class=\"eyebrow\">EducationHub · Administrator only</p><h1>Student MCQ results</h1><p>Private overview of student accounts and submitted test attempts.</p></div><div style=\"display:flex;gap:9px;flex-wrap:wrap\"><a href=\"/manage-assignments\" style=\"align-self:center\">Assignments</a><button class=\"btn\" id=\"refresh\">Refresh data</button><button class=\"btn\" id=\"admin-logout\" style=\"background:#64748b\">Sign out</button></div></header>\n<section class=\"stats\"><article class=\"card\"><span>Registered students</span><strong id=\"students\">—</strong></article><article class=\"card\"><span>Submitted attempts</span><strong id=\"attempts\">—</strong></article><article class=\"card\"><span>Average score</span><strong id=\"average\">—</strong></article></section>\n<section class=\"card table-card\"><div class=\"table-head\"><h2>Recent test attempts</h2></div><div class=\"table-scroll\"><table><thead><tr><th>Student</th><th>Email</th><th>Test</th><th>Marks</th><th>Attempted</th><th>Submitted</th></tr></thead><tbody id=\"rows\"><tr><td colspan=\"6\" class=\"empty\">Loading results…</td></tr></tbody></table></div><p class=\"status\" id=\"status\" aria-live=\"polite\">Loading private data…</p></section>\n</main><script>\nconst statusEl=document.getElementById(\"status\");\nasync function load(){\n const button=document.getElementById(\"refresh\");button.disabled=true;statusEl.textContent=\"Refreshing private results…\";statusEl.className=\"status\";\n try{\n  const [summaryResponse,attemptResponse]=await Promise.all([fetch(\"/api/admin/summary\",{cache:\"no-store\",credentials:\"same-origin\"}),fetch(\"/api/admin/attempts\",{cache:\"no-store\",credentials:\"same-origin\"})]);\n  if(!summaryResponse.ok||!attemptResponse.ok)throw new Error(\"Administrator access is required. Please sign in with your EducationHub administrator username and password.\");\n  const [summary,attempts]=await Promise.all([summaryResponse.json(),attemptResponse.json()]);\n  document.getElementById(\"students\").textContent=summary.studentCount;\n  document.getElementById(\"attempts\").textContent=summary.attemptCount;\n  document.getElementById(\"average\").textContent=Number(summary.averagePercentage||0).toFixed(1)+\"%\";\n  const body=document.getElementById(\"rows\");body.replaceChildren();\n  if(!attempts.attempts.length){const tr=document.createElement(\"tr\"),td=document.createElement(\"td\");td.colSpan=6;td.className=\"empty\";td.textContent=\"No student attempts have been submitted yet.\";tr.append(td);body.append(tr);}\n  attempts.attempts.forEach(a=>{const tr=document.createElement(\"tr\");const values=[a.studentName,a.studentEmail,a.questionSet===\"all\"?\"All sets\":\"Set \"+a.questionSet,a.correct+\" / \"+a.total+\" (\"+Number(a.percentage).toFixed(1)+\"%)\",a.attempted+\" / \"+a.total,new Date(a.submittedAt).toLocaleString()];values.forEach((value,i)=>{const td=document.createElement(\"td\");td.textContent=value;if(i===3)td.className=\"score\";tr.append(td);});body.append(tr);});\n  statusEl.textContent=\"Showing \"+attempts.attempts.length+\" most recent attempts. Student passwords are never displayed.\";\n }catch(error){statusEl.textContent=error.message;statusEl.className=\"status error\";document.getElementById(\"rows\").innerHTML='<tr><td colspan=\"6\" class=\"empty\">Private data could not be loaded.</td></tr>';}\n finally{button.disabled=false;}\n}\ndocument.getElementById(\"refresh\").addEventListener(\"click\",load);\nasync function checkAuth(){try{const r=await fetch(\"/api/admin/me\",{cache:\"no-store\",credentials:\"same-origin\"});if(r.ok){document.getElementById(\"admin-app\").style.display=\"block\";load();}else{document.getElementById(\"admin-login\").style.display=\"block\";}}catch{document.getElementById(\"admin-login\").style.display=\"block\";}}\ndocument.getElementById(\"admin-login-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const status=document.getElementById(\"login-status\");const button=e.currentTarget.querySelector(\"button\");button.disabled=true;status.textContent=\"Checking credentials…\";try{const r=await fetch(\"/api/admin/login\",{method:\"POST\",headers:{\"content-type\":\"application/json\"},credentials:\"same-origin\",body:JSON.stringify({username:document.getElementById(\"admin-username\").value,password:document.getElementById(\"admin-password\").value})});const d=await r.json();if(!r.ok)throw new Error(d.error||\"Sign in failed.\");document.getElementById(\"admin-login\").style.display=\"none\";document.getElementById(\"admin-app\").style.display=\"block\";document.getElementById(\"admin-password\").value=\"\";load();}catch(err){status.textContent=err.message;status.className=\"status error\";}finally{button.disabled=false;}});\ndocument.getElementById(\"admin-logout\").addEventListener(\"click\",async()=>{await fetch(\"/api/admin/logout\",{method:\"POST\",credentials:\"same-origin\"});document.getElementById(\"admin-app\").style.display=\"none\";document.getElementById(\"admin-login\").style.display=\"block\";});checkAuth();\n</script></body></html>";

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
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: unb64url(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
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
function adminSessionCookie(token) { return ADMIN_COOKIE + "=" + token + "; Path=/; Max-Age=" + ADMIN_SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict"; }
function clearAdminSessionCookie() { return ADMIN_COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"; }
async function getAdminSession(request, env) {
  const token = (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith(ADMIN_COOKIE + "="))?.slice(ADMIN_COOKIE.length + 1);
  if (!token) return null;
  return await env.DB.prepare("SELECT id_hash FROM admin_sessions WHERE id_hash=? AND expires_at>?").bind(await sha256(token),new Date().toISOString()).first();
}
async function requireAdmin(request, env) {
  const session = await getAdminSession(request,env);
  if (!session) return { response: json({ error: "Administrator sign in required." }, 401) };
  return { email: String(env.ADMIN_EMAIL || "").toLowerCase() };
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === "/api/health" && request.method === "GET") { const check = await env.DB.prepare("SELECT 1 AS ok").first(); const bank = await env.DB.prepare("SELECT COUNT(*) AS total FROM quiz_questions").first(); return json({ ok: !!check?.ok, service: "EducationHub MCQ API", database: !!check?.ok, questionCount: bank?.total || 0 }); }
  if (path === "/api/me" && request.method === "GET") {
    const student = await getStudent(request, env);
    return json({ authenticated: !!student, student: student ? { id: student.id, email: student.email, displayName: student.display_name } : null });
  }
  if (path === "/api/auth/google/config" && request.method === "GET") {
    return json({ clientId: String(env.GOOGLE_CLIENT_ID || "") });
  }
  if (path === "/api/auth/google" && request.method === "POST") {
    if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
    const clientId = String(env.GOOGLE_CLIENT_ID || "");
    if (!clientId) return json({error:"Google sign-in is not configured yet. Please use email and password for now."},503);
    const data = await bodyJson(request);
    const credential = String(data.credential || "");
    if (!credential || credential.length > 10000) return json({error:"Google sign-in could not be verified. Please try again."},400);
    let claims;
    try {
      const response = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(credential));
      if (!response.ok) return json({error:"Google sign-in token is invalid or expired. Please try again."},401);
      claims = await response.json();
    } catch {
      return json({error:"Google sign-in could not be verified right now. Please try again."},503);
    }
    const expiry = Number(claims.exp || 0);
    const issuer = claims.iss === "accounts.google.com" || claims.iss === "https://accounts.google.com";
    const email = String(claims.email || "").trim().toLowerCase();
    if (claims.aud !== clientId || !issuer || !expiry || expiry <= Math.floor(Date.now()/1000) || String(claims.email_verified) !== "true" || !isEmail(email) || !claims.sub) {
      return json({error:"Google account verification failed. Use a verified Google account and try again."},401);
    }
    if (email === String(env.ADMIN_EMAIL || "").toLowerCase()) return json({error:"This email is reserved for the EducationHub administrator."},403);
    let student = await env.DB.prepare("SELECT id,email,display_name,status FROM students WHERE email=?").bind(email).first();
    if (student && student.status !== "active") return json({error:"This student account is not active. Please contact EducationHub."},403);
    if (!student) {
      const id = crypto.randomUUID();
      const name = String(claims.name || claims.given_name || email.split("@")[0]).trim().slice(0,80) || "Student";
      const salt = randomToken();
      const hash = await passwordHash(randomToken(), salt);
      try {
        await env.DB.prepare("INSERT INTO students (id,email,display_name,password_hash,password_salt) VALUES (?,?,?,?,?)").bind(id,email,name,hash,salt).run();
      } catch {
        student = await env.DB.prepare("SELECT id,email,display_name,status FROM students WHERE email=?").bind(email).first();
        if (!student || student.status !== "active") return json({error:"Could not create your student account. Please try again."},409);
      }
      if (!student) {
        student = {id,email,display_name:name,status:"active"};
        await audit(env,id,"student.registered",{provider:"google"});
      }
    }
    await env.DB.prepare("UPDATE students SET last_login_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(student.id).run();
    await audit(env,student.id,"student.login",{provider:"google"});
    const token = await makeSession(student.id,env);
    return json({ok:true,student:{id:student.id,email:student.email,displayName:student.display_name}},200,{"set-cookie":sessionCookie(token)});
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
    // Limits: 5 tries per address and email, 30 per address, in 15 minutes.
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const pairKey = await sha256("student|" + ip + "|" + email);
    const ipKey = await sha256("student-ip|" + ip);
    const countSql = "SELECT COUNT(*) AS total FROM admin_login_attempts WHERE ip_hash=? AND attempted_at>datetime('now','-15 minutes')";
    const [pair, byIp] = await Promise.all([env.DB.prepare(countSql).bind(pairKey).first(), env.DB.prepare(countSql).bind(ipKey).first()]);
    if ((pair?.total || 0) >= 5 || (byIp?.total || 0) >= 30) return json({error:"Too many sign-in attempts. Please wait 15 minutes and try again."},429);
    const recordFailure = () => env.DB.batch([pairKey, ipKey].map(key => env.DB.prepare("INSERT INTO admin_login_attempts (ip_hash) VALUES (?)").bind(key)));
    const student = await env.DB.prepare("SELECT id,email,display_name,password_hash,password_salt,status FROM students WHERE email=?").bind(email).first();
    if (!student || student.status !== "active") {
      await recordFailure();
      return json({error:"Email or password is incorrect."},401);
    }
    const hash = await passwordHash(password,student.password_salt);
    if (hash !== student.password_hash) {
      await recordFailure();
      await audit(env,student.id,"student.login_failed");
      return json({error:"Email or password is incorrect."},401);
    }
    await env.DB.prepare("DELETE FROM admin_login_attempts WHERE ip_hash=?").bind(pairKey).run();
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
    const fields = "SELECT set_no AS [set],question_no AS number,question_text AS text,option_a AS optionA,option_b AS optionB,option_c AS optionC,option_d AS optionD FROM quiz_questions";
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
    if (!Array.isArray(data.answers) || data.answers.length > 2000) return json({error:"Invalid answer submission."},400);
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
    const notes = await env.DB.prepare("SELECT set_no,question_no,explanation FROM question_explanations").all();
    const explanations = new Map((notes.results || []).map(n => [n.set_no + ":" + n.question_no, n.explanation]));
    const review = questions.map(q => {
      const key = q.set_no + ":" + q.question_no;
      const selected = submitted.get(key) || null;
      return {set:q.set_no,number:q.question_no,selected,correctAnswer:q.correct_answer,isCorrect:selected === q.correct_answer,explanation:explanations.get(key) || null};
    });
    const correct = review.filter(item => item.isCorrect).length;
    const attempted = review.filter(item => item.selected !== null).length;
    const wrong = attempted - correct;
    const unanswered = questions.length - attempted;
    // Negative marking takes off 20% of a mark for each wrong answer.
    const negative = data.negative === true;
    const score = negative ? Math.max(0, Number((correct - wrong * 0.2).toFixed(2))) : correct;
    const percentage = Number((score / questions.length * 100).toFixed(2));
    const duration = Number.isInteger(data.durationSeconds) ? Math.max(0,Math.min(86400,data.durationSeconds)) : null;
    const attemptId = crypto.randomUUID();
    const statements = [env.DB.prepare("INSERT INTO quiz_attempts (id,student_id,question_set,question_count,attempted_count,correct_count,wrong_count,unanswered_count,percentage,duration_seconds) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(attemptId,student.id,set,questions.length,attempted,correct,wrong,unanswered,percentage,duration)];
    for (const item of review) statements.push(env.DB.prepare("INSERT INTO quiz_attempt_answers (attempt_id,question_set,question_number,selected_answer,correct_answer,is_correct) VALUES (?,?,?,?,?,?)").bind(attemptId,item.set,item.number,item.selected,item.correctAnswer,item.isCorrect ? 1 : 0));
    statements.push(env.DB.prepare("INSERT INTO audit_events (actor_student_id,event_type,detail_json) VALUES (?,?,?)").bind(student.id,"quiz.submitted",JSON.stringify({attemptId,set,questionCount:questions.length,correct,percentage})));
    await env.DB.batch(statements);
    return json({ok:true,attempt:{id:attemptId,set,total:questions.length,attempted,correct,wrong,unanswered,percentage,durationSeconds:duration,score,negative},review},201);
  }
  if (path === "/api/my-attempts" && request.method === "GET") {
    const student = await getStudent(request,env);
    if (!student) return json({error:"Please sign in to view your results."},401);
    const result = await env.DB.prepare("SELECT id,question_set AS questionSet,question_count AS total,attempted_count AS attempted,correct_count AS correct,wrong_count AS wrong,unanswered_count AS unanswered,percentage,submitted_at AS submittedAt,duration_seconds AS durationSeconds FROM quiz_attempts WHERE student_id=? ORDER BY submitted_at DESC LIMIT 50").bind(student.id).all();
    return json({attempts:result.results || []});
  }
  if (path === "/api/admin/login" && request.method === "POST") {
    let stage = "request validation";
    try {
      if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
      const data = await bodyJson(request);
      const username = String(data.username || "");
      const password = String(data.password || "");
      stage = "rate-limit check";
      const ipHash = await sha256(request.headers.get("CF-Connecting-IP") || "unknown");
      const recent = await env.DB.prepare("SELECT COUNT(*) AS total FROM admin_login_attempts WHERE ip_hash=? AND attempted_at>datetime('now','-15 minutes')").bind(ipHash).first();
      if ((recent?.total || 0) >= 5) return json({error:"Too many sign-in attempts. Please wait 15 minutes and try again."},429);
      stage = "credential verification";
      const expected = String(env.ADMIN_PASSWORD || "");
      if (expected.length < 8) return json({error:"Administrator password is not set up. Add an ADMIN_PASSWORD secret of at least 8 characters in Cloudflare."},503);
      if (username !== "admin" || (await sha256(password)) !== (await sha256(expected))) {
        await env.DB.prepare("INSERT INTO admin_login_attempts (ip_hash) VALUES (?)").bind(ipHash).run();
        return json({error:"Username or password is incorrect."},401);
      }
      stage = "session creation";
      await env.DB.prepare("DELETE FROM admin_login_attempts WHERE ip_hash=?").bind(ipHash).run();
      const token = randomToken(), hash = await sha256(token);
      const expiry = new Date(Date.now() + ADMIN_SESSION_SECONDS * 1000).toISOString();
      await env.DB.prepare("INSERT INTO admin_sessions (id_hash,expires_at) VALUES (?,?)").bind(hash,expiry).run();
      return json({ok:true},200,{"set-cookie":adminSessionCookie(token)});
    } catch (error) {
      console.error("EducationHub administrator login failed at " + stage, error?.stack || error);
      return json({error:"Administrator sign-in service error at: " + stage + ". Please share this message with support."},500);
    }
  }
  if (path === "/api/admin/me" && request.method === "GET") {
    const session = await getAdminSession(request,env);
    return json({authenticated:!!session,username:session ? "admin" : null},session ? 200 : 401);
  }
  if (path === "/api/admin/logout" && request.method === "POST") {
    if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
    const token = (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith(ADMIN_COOKIE + "="))?.slice(ADMIN_COOKIE.length + 1);
    if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE id_hash=?").bind(await sha256(token)).run();
    return json({ok:true},200,{"set-cookie":clearAdminSessionCookie()});
  }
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
  if (path.startsWith("/api/assignments") || path.startsWith("/api/admin/assignments")) return handleAssignments(request, env, url, { json, sameOrigin, requireAdmin, sha256 });
  if (path === "/api/notices" || /^\/api\/admin\/(notices|questions|explanations|all-marks\.csv|marks\.csv|quiz\.csv)/.test(path)) return handleFeatures(request, env, url, { json, sameOrigin, requireAdmin });
  return json({error:"API endpoint not found."},404);
}
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    let path = url.pathname;
    try { path = decodeURIComponent(path); } catch {}
    if (path === "/" || path === "/index.html") {
      // index.html is the only copy of the page.
      const page = await env.ASSETS.fetch(new Request(new URL("/", url), { method: request.method }));
      const headers = new Headers(page.headers);
      headers.set("cache-control", "no-store");
      headers.set("x-content-type-options", "nosniff");
      return new Response(page.body, { status: page.status, headers });
    }
    if (path === "/admin" || path === "/admin/") { return new Response(ADMIN_HTML,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-robots-tag":"noindex, nofollow"}}); }
    const assetAliases = { "/assignments": "/assignments", "/assignments/": "/assignments", "/manage-assignments": "/manage-assignments", "/manage-assignments/": "/manage-assignments" };
    if (assetAliases[path]) {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", {status:405,headers:{"allow":"GET, HEAD"}});
      const assetUrl = new URL(assetAliases[path], url);
      const page = await env.ASSETS.fetch(new Request(assetUrl, request));
      const headers = new Headers(page.headers);
      headers.set("cache-control", "no-store");
      headers.set("x-content-type-options", "nosniff");
      headers.set("referrer-policy", "same-origin");
      if (path.startsWith("/manage-assignments")) headers.set("x-robots-tag", "noindex, nofollow");
      return new Response(page.body, {status:page.status,statusText:page.statusText,headers});
    }
    if (["/data/mcq-bank.json","/worker.js","/wrangler.toml","/README.md","/.gitignore"].includes(path) || path.startsWith("/.git/") || path.startsWith("/.github/")) return new Response("Not found",{status:404,headers:{"cache-control":"no-store"}});
    if (path.startsWith("/api/")) {
      try { return await handleApi(request,env); }
      catch (error) { return json({error:"The request could not be completed. Please try again."},500); }
    }
    return new Response("Not found",{status:404});
  }
};