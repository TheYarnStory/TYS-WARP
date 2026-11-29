import { json, writeGuard, clearCookie } from "../../../lib/server/http.js";

export async function POST(request) {
  const bad = writeGuard(request);
  if (bad) return json({ error: bad }, 403);
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}
