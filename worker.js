import { handleFeatures } from "./features.js";
import { handleAssignments } from "./assignments.js";
// Keep the deployed Worker and its static EducationHub assets in sync.
const COOKIE = "__Host-eh_session";
const ADMIN_COOKIE = "__Host-eh_admin";
const ADMIN_SESSION_SECONDS = 8 * 60 * 60;
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();
const ADMIN_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>EducationHub · Administrator Portal</title>
<style>
:root{color-scheme:light;--ink:#14264d;--muted:#64748b;--blue:#2458c6;--blue-dark:#19469f;--line:#e2e8f0;--bg:#f5f7fb;--surface:#fff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}*{box-sizing:border-box}body{margin:0;color:var(--ink);background:radial-gradient(circle at 12% 8%,rgba(36,88,198,.08),transparent 34%),var(--bg);min-height:100vh}.wrap{width:min(1180px,calc(100% - 32px));margin:34px auto}.top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:25px}.eyebrow{color:var(--blue);font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin:0 0 7px}h1{font-size:clamp(26px,4vw,36px);letter-spacing:-.04em;margin:0}p{color:var(--muted);line-height:1.6}.actions{display:flex;gap:9px;flex-wrap:wrap;align-items:center}.btn{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:10px;background:var(--blue);color:#fff;font:inherit;font-size:13px;font-weight:750;padding:10px 16px;cursor:pointer;text-decoration:none;min-height:40px;transition:background .15s,transform .15s}.btn:hover{background:var(--blue-dark);transform:translateY(-1px)}.btn:disabled{opacity:.6;cursor:not-allowed;transform:none}.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}.btn.ghost:hover{background:#eef3ff;border-color:#bfd0f5;color:var(--blue)}.btn.muted-btn{background:#52637a}.btn.muted-btn:hover{background:#3d4d63}.login-shell{min-height:100vh;display:grid;place-items:center;padding:20px}.login-card{width:min(440px,100%);padding:34px 30px;background:#fff;border:1px solid var(--line);border-radius:22px;box-shadow:0 20px 55px rgba(20,38,77,.1);text-align:center}.login-mark{width:52px;height:52px;margin:0 auto 16px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#2458c6,#14264d);color:#fff;font-weight:900;font-size:16px;letter-spacing:-.03em;box-shadow:0 10px 24px rgba(36,88,198,.24)}.auth-pill{display:inline-flex;align-items:center;gap:6px;margin:0 auto 12px;padding:5px 12px;border-radius:99px;background:#edf3ff;color:var(--blue);font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}.google-box{margin:22px auto 12px;padding:18px;border:1px solid var(--line);border-radius:14px;background:#f8faff;display:grid;place-items:center;min-height:80px}.login-back{display:inline-block;margin-top:16px;color:var(--blue);font-size:13px;font-weight:750;text-decoration:none}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:24px}.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:0 6px 22px rgba(20,38,77,.04)}.card span{color:var(--muted);font-size:13px}.card strong{display:block;font-size:30px;margin-top:5px;letter-spacing:-.03em;color:#14264d}.table-card{overflow:hidden;padding:0}.table-head{padding:20px;border-bottom:1px solid var(--line)}.table-head h2{margin:0;font-size:19px}.table-scroll{overflow:auto}table{border-collapse:collapse;width:100%;min-width:760px}th,td{text-align:left;padding:13px 16px;border-bottom:1px solid #edf0f5;font-size:13px}th{color:var(--muted);background:#fafbfe;font-weight:750}td.score{font-weight:800;color:var(--blue);white-space:nowrap}.status{padding:12px 16px;color:var(--muted);font-size:13px;margin:0}.error{color:#a3342b}.empty{text-align:center;padding:28px;color:var(--muted)}@media(max-width:650px){.top{align-items:flex-start;flex-direction:column}.stats{grid-template-columns:1fr}.card{padding:16px}.login-card{padding:26px 20px}}
</style></head><body>
<div class="login-shell" id="admin-login" style="display:none"><section class="login-card" aria-labelledby="admin-login-title">
<div class="login-mark" aria-hidden="true">EH</div>
<span class="auth-pill">Google Sign-In Only</span>
<h1 id="admin-login-title" style="font-size:28px;margin-bottom:8px">Administrator sign in</h1>
<p style="margin:0;font-size:14px">Sign in with your authorized Google account to manage assignments and review student MCQ results.</p>
<div class="google-box"><div id="admin-google-button" aria-label="Continue with Google"></div></div>
<p id="login-status" class="status" role="alert" style="padding:4px 0 0">Only the authorized EducationHub administrator Google account can access this portal.</p>
<a class="login-back" href="/">← Back to EducationHub</a>
</section></div>
<main class="wrap" id="admin-app" style="display:none">
<header class="top"><div><p class="eyebrow">EducationHub · Administrator only</p><h1>Student MCQ results</h1><p style="margin:6px 0 0">Private overview of student accounts and submitted test attempts.</p></div><div class="actions"><a class="btn ghost" href="/">Home</a><a class="btn ghost" href="/manage-assignments">Manage assignments</a><button class="btn" id="refresh">Refresh data</button><button class="btn muted-btn" id="admin-logout">Sign out</button></div></header>
<section class="stats"><article class="card"><span>Registered students</span><strong id="students">—</strong></article><article class="card"><span>Submitted attempts</span><strong id="attempts">—</strong></article><article class="card"><span>Average score</span><strong id="average">—</strong></article></section>
<section class="card table-card"><div class="table-head"><h2>Recent test attempts</h2></div><div class="table-scroll"><table><thead><tr><th>Student</th><th>Email</th><th>Test</th><th>Marks</th><th>Attempted</th><th>Submitted</th></tr></thead><tbody id="rows"><tr><td colspan="6" class="empty">Loading results…</td></tr></tbody></table></div><p class="status" id="status" aria-live="polite">Loading private data…</p></section>
</main><script src="https://accounts.google.com/gsi/client" async defer></script><script>
const statusEl=document.getElementById("status");
async function load(){
 const button=document.getElementById("refresh");button.disabled=true;statusEl.textContent="Refreshing private results…";statusEl.className="status";
 try{
  const [summaryResponse,attemptResponse]=await Promise.all([fetch("/api/admin/summary",{cache:"no-store",credentials:"same-origin"}),fetch("/api/admin/attempts",{cache:"no-store",credentials:"same-origin"})]);
  if(!summaryResponse.ok||!attemptResponse.ok)throw new Error("Administrator access is required. Please sign in with the Google account authorized as the EducationHub administrator.");
  const [summary,attempts]=await Promise.all([summaryResponse.json(),attemptResponse.json()]);
  document.getElementById("students").textContent=summary.studentCount;
  document.getElementById("attempts").textContent=summary.attemptCount;
  document.getElementById("average").textContent=Number(summary.averagePercentage||0).toFixed(1)+"%";
  const body=document.getElementById("rows");body.replaceChildren();
  if(!attempts.attempts.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.className="empty";td.textContent="No student attempts have been submitted yet.";tr.append(td);body.append(tr);}
  attempts.attempts.forEach(a=>{const tr=document.createElement("tr");const values=[a.studentName,a.studentEmail,a.questionSet==="all"?"All sets":"Set "+a.questionSet,a.correct+" / "+a.total+" ("+Number(a.percentage).toFixed(1)+"%)",a.attempted+" / "+a.total,new Date(a.submittedAt).toLocaleString()];values.forEach((value,i)=>{const td=document.createElement("td");td.textContent=value;if(i===3)td.className="score";tr.append(td);});body.append(tr);});
  statusEl.textContent="Showing "+attempts.attempts.length+" most recent attempts. Google-only sign-in is active; no passwords are stored or displayed.";
 }catch(error){statusEl.textContent=error.message;statusEl.className="status error";document.getElementById("rows").innerHTML='<tr><td colspan="6" class="empty">Private data could not be loaded.</td></tr>';}
 finally{button.disabled=false;}
}
document.getElementById("refresh").addEventListener("click",load);
async function checkAuth(){try{const r=await fetch("/api/admin/me",{cache:"no-store",credentials:"same-origin"});if(r.ok){document.getElementById("admin-app").style.display="block";load();}else{document.getElementById("admin-login").style.display="grid";}}catch{document.getElementById("admin-login").style.display="grid";}}
async function initAdminGoogle(){
 const status=document.getElementById("login-status"),host=document.getElementById("admin-google-button");
 try{
  const config=await (await fetch("/api/auth/google/config",{cache:"no-store"})).json();
  if(!config.clientId){status.textContent="Google sign-in is not configured yet. The administrator must add the Google OAuth Client ID in Cloudflare.";status.className="status error";return;}
  let tries=0;
  const wait=()=>{if(!window.google?.accounts?.id){if(++tries>40){status.textContent="Google Sign-In could not load. Check your connection or allow accounts.google.com and refresh.";status.className="status error";return;}setTimeout(wait,150);return;}
   window.google.accounts.id.initialize({client_id:config.clientId,callback:async response=>{
    host.setAttribute("aria-busy","true");status.textContent="Verifying Google account…";status.className="status";
    try{const r=await fetch("/api/auth/google",{method:"POST",headers:{"content-type":"application/json"},credentials:"same-origin",body:JSON.stringify({credential:response.credential})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Google sign-in failed.");if(d.role!=="admin")throw new Error("This Google account is not authorized as the EducationHub administrator.");document.getElementById("admin-login").style.display="none";document.getElementById("admin-app").style.display="block";load();}
    catch(error){status.textContent=error.message;status.className="status error";}finally{host.removeAttribute("aria-busy");}
   },auto_select:false,cancel_on_tap_outside:true});
   window.google.accounts.id.renderButton(host,{theme:"filled_blue",size:"large",shape:"pill",text:"continue_with",width:290,logo_alignment:"left"});
  };wait();
 }catch(error){status.textContent="Google sign-in is temporarily unavailable. Please try again.";status.className="status error";}
}
document.getElementById("admin-logout").addEventListener("click",async()=>{await fetch("/api/admin/logout",{method:"POST",credentials:"same-origin"});document.getElementById("admin-app").style.display="none";document.getElementById("admin-login").style.display="grid";});initAdminGoogle();checkAuth();
</script></body></html>`;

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
    if (!clientId) return json({error:"Google sign-in is not configured yet. Please contact the EducationHub administrator."},503);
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
    const adminEmail = String(env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!adminEmail) return json({error:"Google administrator email is not configured. Please contact the site administrator."},503);
    if (email === adminEmail) {
      const token = randomToken(), hash = await sha256(token);
      const expiry = new Date(Date.now() + ADMIN_SESSION_SECONDS * 1000).toISOString();
      await env.DB.prepare("INSERT INTO admin_sessions (id_hash,expires_at) VALUES (?,?)").bind(hash,expiry).run();
      return json({ok:true,role:"admin",admin:{email}},200,{"set-cookie":adminSessionCookie(token)});
    }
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
  if ((path === "/api/register" || path === "/api/login") && request.method === "POST") {
    return json({error:"Password sign-in is disabled. Continue with Google."},410);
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
    return json({error:"Password sign-in is disabled. Continue with Google."},410);
  }
  if (path === "/api/admin/me" && request.method === "GET") {
    const session = await getAdminSession(request,env);
    return json({authenticated:!!session,email:session ? String(env.ADMIN_EMAIL || "").toLowerCase() : null},session ? 200 : 401);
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
    // Serve files from the deployed static assets; raw GitHub URLs return 404 for a private repository.
    const asset = (assetPath, method = request.method) => env.ASSETS.fetch(new Request(new URL(assetPath, url.origin), { method }));
    if (path === "/" || path === "/index.html") {
      // Serve the EducationHub homepage from the current deployment.
      const page = await asset("/");
      if (!page.ok) return new Response("EducationHub homepage is temporarily unavailable.", { status: 503, headers: { "cache-control": "no-store" } });
      const headers = new Headers(page.headers);
      headers.set("content-type", "text/html; charset=utf-8");
      headers.set("cache-control", "no-store");
      headers.set("x-content-type-options", "nosniff");
      return new Response(page.body, { status: page.status, headers });
    }
    if (path === "/level7-civil.html" || path === "/level7-civil" || path === "/level7-civil/") {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { "allow": "GET, HEAD" } });
      const page = await asset("/level7-civil");
      if (!page.ok) return new Response("Level 7 study page is temporarily unavailable.", { status: 503, headers: { "cache-control": "no-store" } });
      return new Response(page.body, { status: page.status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    }
    if (path === "/level7-topics.json.gz") {
      if (request.method !== "GET") return new Response("Method not allowed", { status: 405, headers: { "allow": "GET" } });
      const partNames = ["part01.txt","part02.txt","part03.txt","part04.txt","part05.txt","part06.txt","part07.txt","part08.txt","part08b.txt","part09.txt","part10.txt","part11.txt","part13.txt"];
      const responses = await Promise.all(partNames.map(name => asset("/level7-data-v2/" + name, "GET")));
      if (responses.some(response => !response.ok)) return new Response("Curriculum data is temporarily unavailable.", { status: 503, headers: { "cache-control": "no-store" } });
      const encoded = (await Promise.all(responses.map(response => response.text()))).join("");
      if (encoded.length !== 48620) return new Response("Curriculum data failed its integrity check.", { status: 502, headers: { "cache-control": "no-store" } });
      const binary = atob(encoded);
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      return new Response(bytes, { headers: { "content-type": "application/gzip", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });
    }
    if (path === "/admin" || path === "/admin/") { return new Response(ADMIN_HTML,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-robots-tag":"noindex, nofollow"}}); }
    const pageAliases = { "/assignments": "/assignments", "/assignments/": "/assignments", "/manage-assignments": "/manage-assignments", "/manage-assignments/": "/manage-assignments" };
    if (pageAliases[path]) {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", {status:405,headers:{"allow":"GET, HEAD"}});
      const page = await asset(pageAliases[path]);
      if (!page.ok) return new Response("This page is temporarily unavailable.", {status:503,headers:{"cache-control":"no-store"}});
      const headers = new Headers(page.headers);
      headers.set("content-type", "text/html; charset=utf-8");
      headers.set("cache-control", "no-store");
      headers.set("x-content-type-options", "nosniff");
      headers.set("referrer-policy", "same-origin");
      if (path.startsWith("/manage-assignments")) headers.set("x-robots-tag", "noindex, nofollow");
      return new Response(page.body, {status:page.status,statusText:page.statusText,headers});
    }
    if (path === "/pdfs/school/applied-mechanics-first-terminal.pdf") {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", {status:405,headers:{"allow":"GET, HEAD"}});
      const pdf = await asset("/pdfs/school/applied-mechanics-first-terminal.pdf");
      if (!pdf.ok) return new Response("PDF not found.", {status:404});
      return new Response(pdf.body, {status:pdf.status,headers:{"content-type":"application/pdf","content-disposition":"inline","cache-control":"public, max-age=300","x-content-type-options":"nosniff"}});
    }
    // Isolated redesign preview: only the redesign branch exposes these paths.
    if (path === "/redesign" || path === "/redesign/") path = "/redesign/index.html";
    if (path.startsWith("/redesign/")) {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { "allow": "GET, HEAD" } });
      const page = await asset(path, request.method);
      if (!page.ok) return new Response("Redesign resource not found.", { status: 404, headers: { "cache-control": "no-store" } });
      const headers = new Headers(page.headers);
      if (path.endsWith(".html")) headers.set("cache-control", "no-store");
      else headers.set("cache-control", "public, max-age=300");
      headers.set("x-content-type-options", "nosniff");
      headers.set("referrer-policy", "same-origin");
      return new Response(page.body, { status: page.status, statusText: page.statusText, headers });
    }
    const blockedExact = ["/worker.js","/wrangler.toml","/features.js","/features.sql","/assignments.js","/assignments.sql","/README.md","/.gitignore","/.assetsignore"];
    const blockedPrefix = ["/data/","/scripts/","/.git/","/.github/"];
    if (blockedExact.includes(path) || blockedPrefix.some(prefix => path.startsWith(prefix))) return new Response("Not found",{status:404,headers:{"cache-control":"no-store"}});
    if (path.startsWith("/api/")) {
      try { return await handleApi(request,env); }
      catch (error) { return json({error:"The request could not be completed. Please try again."},500); }
    }
    return new Response("Not found",{status:404});
  }
};