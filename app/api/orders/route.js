import { service } from "../../../lib/server/instance.js";
import { json, tokenOf } from "../../../lib/server/http.js";

export async function GET(request) {
  const r = await service.listOrders(tokenOf(request));
  return r.ok ? json({ orders: r.orders, user: r.user, storage: r.storage }) : json({ error: r.error }, r.status);
}
