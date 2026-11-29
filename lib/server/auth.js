import { scryptSync, randomBytes, timingSafeEqual, createHmac } from "node:crypto";

export function hashPassword(password) {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}
const DUMMY = hashPassword(randomBytes(8).toString("hex"));
export function verifyPassword(password, stored) {
  try {
    const [alg, saltHex, keyHex] = String(stored || DUMMY).split("$");
    if (alg !== "scrypt") return false;
    const key = scryptSync(String(password), Buffer.from(saltHex, "hex"), 64);
    const want = Buffer.from(keyHex, "hex");
    return want.length === key.length && timingSafeEqual(key, want);
  } catch (e) { return false; }
}

const b64 = (b) => Buffer.from(b).toString("base64url");
export function signSession(payload, secret, ttlSeconds = 8 * 3600, now = Date.now()) {
  const body = b64(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds * 1000 }));
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function verifySession(token, secret, now = Date.now()) {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const want = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > now ? p : null;
  } catch (e) { return null; }
}

// Simple in-memory login throttle: 5 failures lock that Employee ID for 60 seconds.
export function createThrottle(max = 5, lockMs = 60000) {
  const m = new Map();
  return {
    blocked(id, now = Date.now()) { const e = m.get(id); return !!e && e.n >= max && now - e.t < lockMs; },
    fail(id, now = Date.now()) { const e = m.get(id); m.set(id, { n: (e && now - e.t < lockMs ? e.n : 0) + 1, t: now }); },
    ok(id) { m.delete(id); },
  };
}
