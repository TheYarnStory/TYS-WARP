import { service } from "../../../lib/server/instance.js";
import { json, writeGuard, setCookie } from "../../../lib/server/http.js";

export async function POST(request) {
  const bad = writeGuard(request);
  if (bad) return json({ error: bad }, 403);
  let body = {};
  try { body = await request.json(); } catch (e) { return json({ error: "Invalid request." }, 400); }
  const r = await service.login(body.employeeId, body.password);
  if (!r.ok) return json({ error: r.error }, r.status);
  return json({ user: r.user }, 200, { "set-cookie": setCookie(r.token, process.env.TYS_COOKIE_SECURE === "1") });
}
