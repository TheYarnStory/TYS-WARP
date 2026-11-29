import { signSession, verifySession, verifyPassword, createThrottle } from "./auth.js";
import { applyAction, canDo, canSee, stageOf } from "../rules.js";

export function createService({ adapter, secret, throttle = createThrottle() }) {
  if (!secret || secret.length < 16) throw new Error("A session secret of at least 16 characters is required.");
  const revokedBefore = new Map(); // employeeId -> time; sessions issued before it are dead
  const session = (token) => {
    const p = verifySession(token, secret);
    if (!p) return null;
    const r = revokedBefore.get(p.employeeId);
    return r && p.iat <= r ? null : p;
  };
  async function logout(token) {
    const p = verifySession(token, secret);
    if (p) revokedBefore.set(p.employeeId, Date.now()); // signs this user out everywhere
    return { ok: true };
  }

  async function login(employeeId, password) {
    const id = String(employeeId || "").trim().toUpperCase();
    if (!id || typeof password !== "string") return { ok: false, status: 400, error: "Enter your Employee ID and password." };
    if (throttle.blocked(id)) return { ok: false, status: 429, error: "Too many attempts. Wait a minute and try again." };
    const u = await adapter.getUser(id);
    const good = verifyPassword(password, u && u.passwordHash) && !!u && u.active !== false;
    if (!good) { throttle.fail(id); return { ok: false, status: 401, error: "Employee ID or password is not right." }; }
    throttle.ok(id);
    const token = signSession({ employeeId: u.employeeId, role: u.role }, secret);
    return { ok: true, token, user: { employeeId: u.employeeId, name: u.name, role: u.role } };
  }

  async function me(token) {
    const p = session(token);
    if (!p) return null;
    const u = await adapter.getUser(p.employeeId);
    if (!u || u.active === false) return null; // deactivated staff lose access immediately
    return { employeeId: u.employeeId, name: u.name, role: u.role };
  }

  async function listOrders(token) {
    const user = await me(token);
    if (!user) return { ok: false, status: 401, error: "Sign in required." };
    const orders = await adapter.listOrders();
    const out = [];
    for (const o of orders) {
      const state = await adapter.getState(o.id);
      const stage = stageOf(o, state);
      if (canSee(user.role, stage)) out.push({ ...o, state, stage });
    }
    return { ok: true, orders: out, user, storage: { kind: adapter.kind, persistent: adapter.persistent } };
  }

  async function act(token, orderId, action, args) {
    const user = await me(token);
    if (!user) return { ok: false, status: 401, error: "Sign in required." };
    if (!canDo(user.role, action)) return { ok: false, status: 403, error: "Your role cannot do this." };
    const order = await adapter.getOrder(orderId);
    if (!order) return { ok: false, status: 404, error: "Order not found." };
    const cur = await adapter.getState(orderId);
    if (!canSee(user.role, stageOf(order, cur))) return { ok: false, status: 404, error: "Order not found." };
    const r = applyAction(order, cur, action, args || {});
    if (!r.ok) return { ok: false, status: 409, error: r.error };
    const event = await adapter.saveState(orderId, r.state, { orderId, action, args: args || {}, employeeId: user.employeeId, role: user.role });
    return { ok: true, state: r.state, stage: stageOf(order, r.state), warnings: r.warnings, event, storage: { kind: adapter.kind, persistent: adapter.persistent } };
  }
  return { login, logout, me, listOrders, act, session };
}
