import { service } from "../../../../lib/server/instance.js";
import { json, tokenOf, writeGuard } from "../../../../lib/server/http.js";

export async function POST(request, ctx) {
  const bad = writeGuard(request);
  if (bad) return json({ error: bad }, 403);
  const { id } = await ctx.params;
  let body = {};
  try { body = await request.json(); } catch (e) { return json({ error: "Invalid request." }, 400); }
  const r = await service.act(tokenOf(request), decodeURIComponent(id), body.action, body.args);
  return r.ok
    ? json({ state: r.state, stage: r.stage, warnings: r.warnings, event: r.event, storage: r.storage })
    : json({ error: r.error }, r.status);
}
