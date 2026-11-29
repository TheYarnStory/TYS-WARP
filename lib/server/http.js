import { COOKIE } from "./instance.js";

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

export const tokenOf = (request) => {
  const c = request.headers.get("cookie") || "";
  const m = c.split(/;\s*/).find((x) => x.startsWith(COOKIE + "="));
  return m ? decodeURIComponent(m.slice(COOKIE.length + 1)) : "";
};

// Cross-site request guard for writes: JSON only, and Origin (if sent) must match Host.
export function writeGuard(request) {
  if (!(request.headers.get("content-type") || "").includes("application/json")) return "JSON required.";
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return "Cross-site request refused.";
  return null;
}

export const setCookie = (token, secure) =>
  `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${8 * 3600}${secure ? "; Secure" : ""}`;
export const clearCookie = () => `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;
