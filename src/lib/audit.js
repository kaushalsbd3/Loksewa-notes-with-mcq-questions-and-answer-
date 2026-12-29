// Records account activity for the administrator.
export async function audit(env, studentId, eventType, detail = null) {
  await env.DB.prepare("INSERT INTO audit_events (actor_student_id,event_type,detail_json) VALUES (?,?,?)")
    .bind(studentId || null, eventType, detail ? JSON.stringify(detail) : null).run();
}
