// Small HTTP helpers shared by every API module.
export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store", "x-content-type-options": "nosniff",
    "referrer-policy": "same-origin", ...extra
  }});
}

export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function bodyJson(request) {
  const text = await request.text();
  if (text.length > 100000) throw new Error("Request is too large.");
  try { return JSON.parse(text); } catch { throw new Error("Invalid JSON request."); }
}
