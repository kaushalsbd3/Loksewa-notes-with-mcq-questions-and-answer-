// Google sign-in and sessions for students and the administrator.
import { bodyJson, json, sameOrigin } from "../lib/http.js";
import { passwordHash, randomToken, sha256 } from "../lib/crypto.js";
import { ADMIN_SESSION_SECONDS, adminSessionCookie, adminToken, clearAdminSessionCookie, clearCookie, getAdminSession, getStudent, makeSession, sessionCookie, studentToken } from "../lib/session.js";
import { audit } from "../lib/audit.js";

function isEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Returns a response, or null when the path belongs to another module.
export async function handleAuth(request, env, url) {
  const path = url.pathname;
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
    const token = studentToken(request);
    if (token) {
      const hash = await sha256(token);
      const session = await env.DB.prepare("SELECT student_id FROM sessions WHERE id_hash=?").bind(hash).first();
      await env.DB.prepare("DELETE FROM sessions WHERE id_hash=?").bind(hash).run();
      if (session) await audit(env,session.student_id,"student.logout");
    }
    return json({ok:true},200,{"set-cookie":clearCookie()});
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
    const token = adminToken(request);
    if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE id_hash=?").bind(await sha256(token)).run();
    return json({ok:true},200,{"set-cookie":clearAdminSessionCookie()});
  }
  return null;
}
