import { service } from "../../../lib/server/instance.js";
import { json, tokenOf } from "../../../lib/server/http.js";

export async function GET(request) {
  const user = await service.me(tokenOf(request));
  return user ? json({ user }) : json({ error: "Sign in required." }, 401);
}
