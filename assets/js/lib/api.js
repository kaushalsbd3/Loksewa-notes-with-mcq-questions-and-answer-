// JSON requests to the EducationHub API. Throws an Error with a readable message.
export async function api(path, { body, ...options } = {}) {
  const isForm = body instanceof FormData;
  const init = { credentials: "same-origin", cache: "no-store", ...options };
  if (body !== undefined) {
    init.method ??= "POST";
    init.body = isForm ? body : JSON.stringify(body);
    if (!isForm) init.headers = { "content-type": "application/json" };
  }
  let response;
  try { response = await fetch(path, init); }
  catch { throw new Error("Could not reach EducationHub. Check your connection and try again."); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || "The request could not be completed."), { status: response.status });
  return data;
}
