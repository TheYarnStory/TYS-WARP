import { randomBytes } from "node:crypto";
import { createMemoryAdapter } from "./adapter-memory.js";
import { createService } from "./service.js";
import { hashPassword } from "./auth.js";

// One service per server process. Fixtures only: users exist only when
// TYS_FIXTURE_PASSWORD is set in the environment (never committed). Without it nobody can sign in.
const g = globalThis;
// Fail closed: in production the memory fixtures run only when local test mode is asked for explicitly.
export const LOCAL_TEST = process.env.TYS_LOCAL_TEST_MODE === "1" || process.env.NODE_ENV !== "production";
const closed = { ok: false, status: 503, error: "Server is not configured for use. No storage is connected." };
if (!g.__tysService && !LOCAL_TEST) {
  g.__tysService = {
    login: async () => closed, logout: async () => ({ ok: true }), me: async () => null,
    listOrders: async () => closed, act: async () => closed, session: () => null,
  };
}
if (!g.__tysService) {
  const fx = process.env.TYS_FIXTURE_PASSWORD;
  const users = fx
    ? [["E-STAFF", "Demo Staff", "staff"], ["E-STOCK", "Demo Stock Room", "stockroom"], ["E-PICK", "Demo Picker", "picker"], ["E-PACK", "Demo Packing", "packing"], ["E-ADMIN", "Demo Admin", "admin"]]
        .map(([employeeId, name, role]) => ({ employeeId, name, role, passwordHash: hashPassword(fx), active: true }))
    : [];
  const secret = process.env.TYS_SESSION_SECRET || randomBytes(32).toString("hex"); // random per process: sessions end on restart
  g.__tysService = createService({ adapter: createMemoryAdapter({ users }), secret });
}
export const service = g.__tysService;
export const COOKIE = "tys_session";
export const cookieOpts = () => ({ httpOnly: true, sameSite: "strict", path: "/", secure: process.env.TYS_COOKIE_SECURE === "1", maxAge: 8 * 3600 });
