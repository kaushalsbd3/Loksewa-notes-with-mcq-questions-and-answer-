// PDF validation and delivery. Files live in the FILES key-value store.
import { json } from "./http.js";

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export async function readPdf(file) {
  if (!file || typeof file === "string" || !file.size) return { error: "Choose a PDF file." };
  if (file.size > MAX_PDF_BYTES) return { error: "The PDF must be 10 MB or smaller." };
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return { error: "Only PDF files can be uploaded." };
  return { bytes, name: String(file.name || "file.pdf").replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "").slice(-100) || "file.pdf" };
}

export async function sendPdf(env, key, name) {
  const bytes = key ? await env.FILES.get(key, "arrayBuffer") : null;
  if (!bytes) return json({ error: "File not found." }, 404);
  return new Response(bytes, { headers: {
    "content-type": "application/pdf",
    "content-disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(name),
    "cache-control": "no-store", "x-content-type-options": "nosniff"
  }});
}
