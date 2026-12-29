// Student and administrator sessions. Only token hashes are stored in D1.
import { json } from "./http.js";
import { randomToken, sha256 } from "./crypto.js";

const COOKIE = "__Host-eh_session";
const ADMIN_COOKIE = "__Host-eh_admin";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

function cookieValue(request, name) {
  const cookies = (request.headers.get("Cookie") || "").split(";").map(item => item.trim());
  return cookies.find(item => item.startsWith(name + "="))?.slice(name.length + 1) || null;
}
export const studentToken = request => cookieValue(request, COOKIE);
export const adminToken = request => cookieValue(request, ADMIN_COOKIE);
export function sessionCookie(token) {
  return COOKIE + "=" + token + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict";
}
export function clearCookie() { return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"; }

export async function getStudent(request, env) {
  const token = studentToken(request);
  if (!token) return null;
  const hash = await sha256(token);
  return await env.DB.prepare("SELECT s.id,s.email,s.display_name FROM sessions x JOIN students s ON s.id=x.student_id WHERE x.id_hash=? AND x.expires_at>? AND s.status='active'")
    .bind(hash, new Date().toISOString()).first();
}
export async function makeSession(studentId, env) {
  const token = randomToken();
  const hash = await sha256(token);
  const expiry = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id_hash,student_id,expires_at) VALUES (?,?,?)").bind(hash, studentId, expiry).run();
  return token;
}

export function adminSessionCookie(token) { return ADMIN_COOKIE + "=" + token + "; Path=/; Max-Age=" + ADMIN_SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict"; }
export function clearAdminSessionCookie() { return ADMIN_COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"; }

export async function getAdminSession(request, env) {
  const token = adminToken(request);
  if (!token) return null;
  return await env.DB.prepare("SELECT id_hash FROM admin_sessions WHERE id_hash=? AND expires_at>?").bind(await sha256(token),new Date().toISOString()).first();
}
export async function requireAdmin(request, env) {
  const session = await getAdminSession(request,env);
  if (!session) return { response: json({ error: "Administrator sign in required." }, 401) };
  return { email: String(env.ADMIN_EMAIL || "").toLowerCase() };
}
