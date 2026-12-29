// Who is signed in. One request per page, shared by every view.
import { api } from "./lib/api.js";

let student = null;
let ready = null;
const listeners = new Set();

export const currentStudent = () => student;

export function setStudent(value) {
  student = value || null;
  listeners.forEach(listener => listener(student));
}

export function loadSession() {
  ready ??= api("/api/me").then(data => setStudent(data.student), () => setStudent(null));
  return ready.then(() => student);
}

// Calls back now and whenever the student signs in or out.
export function onSession(listener) {
  listeners.add(listener);
  loadSession().then(() => listener(student));
}

export async function signOut() {
  await api("/api/logout", { body: {} });
  setStudent(null);
}
