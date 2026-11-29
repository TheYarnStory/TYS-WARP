import test from "node:test";
import assert from "node:assert/strict";
import { createService } from "../lib/server/service.js";
import { createMemoryAdapter } from "../lib/server/adapter-memory.js";
import { hashPassword, signSession, verifySession } from "../lib/server/auth.js";
import { ORDERS } from "../app/demo-data.js";

const PW = "test-only-" + Math.random().toString(36).slice(2);
const mk = (extra = {}) => {
  const users = [
    { employeeId: "T-STAFF", name: "S", role: "staff", passwordHash: hashPassword(PW) },
    { employeeId: "T-STOCK", name: "K", role: "stockroom", passwordHash: hashPassword(PW) },
    { employeeId: "T-PICK", name: "P", role: "picker", passwordHash: hashPassword(PW) },
    { employeeId: "T-PACK", name: "A", role: "packing", passwordHash: hashPassword(PW) },
    { employeeId: "T-GONE", name: "G", role: "staff", passwordHash: hashPassword(PW), active: false },
  ];
  const adapter = createMemoryAdapter({ users });
  return { adapter, svc: createService({ adapter, secret: "x".repeat(32), ...extra }) };
};
const tok = async (svc, id) => (await svc.login(id, PW)).token;

test("login: good, wrong password, unknown id, deactivated look alike", async () => {
  const { svc } = mk();
  assert.equal((await svc.login("t-staff", PW)).ok, true); // id case-insensitive
  const bad = await svc.login("T-STAFF", "nope");
  const unk = await svc.login("T-NOBODY", PW);
  const gone = await svc.login("T-GONE", PW);
  for (const r of [bad, unk, gone]) { assert.equal(r.status, 401); assert.equal(r.error, bad.error); }
});
test("login throttle locks after 5 failures, then good password still refused", async () => {
  const { svc } = mk();
  for (let i = 0; i < 5; i++) await svc.login("T-STAFF", "wrong");
  assert.equal((await svc.login("T-STAFF", PW)).status, 429);
});
test("no users configured means nobody can sign in", async () => {
  const svc = createService({ adapter: createMemoryAdapter({ users: [] }), secret: "y".repeat(32) });
  assert.equal((await svc.login("E-ADMIN", "anything")).ok, false);
});
test("session: tampered, expired, wrong secret rejected", () => {
  const t = signSession({ employeeId: "A", role: "staff" }, "s".repeat(32));
  assert.ok(verifySession(t, "s".repeat(32)));
  assert.equal(verifySession(t + "x", "s".repeat(32)), null);
  assert.equal(verifySession(t, "z".repeat(32)), null);
  assert.equal(verifySession(signSession({}, "s".repeat(32), 1, 0), "s".repeat(32), 5000), null);
  const [b, s] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ employeeId: "A", role: "admin", exp: Date.now() + 1e6 })).toString("base64url") + "." + s;
  assert.equal(verifySession(forged, "s".repeat(32)), null);
});
test("secret must be long enough", () => assert.throws(() => createService({ adapter: createMemoryAdapter(), secret: "short" })));
test("unauthenticated requests refused", async () => {
  const { svc } = mk();
  assert.equal((await svc.listOrders("")).status, 401);
  assert.equal((await svc.act("", "#D-1001", "cardMade")).status, 401);
});
test("deactivated user's existing session stops working", async () => {
  const { svc, adapter } = mk();
  const t = await tok(svc, "T-STAFF");
  assert.equal((await svc.act(t, "#D-1001", "cardMade")).ok, true);
  const u = await adapter.getUser("T-STAFF"); u.active = false;
  assert.equal((await svc.act(t, "#D-1001", "undoCardMade")).status, 401);
});
test("role enforcement on the server", async () => {
  const { svc } = mk();
  const staff = await tok(svc, "T-STAFF"), stock = await tok(svc, "T-STOCK"), pick = await tok(svc, "T-PICK"), pack = await tok(svc, "T-PACK");
  assert.equal((await svc.act(stock, "#D-1001", "cardMade")).status, 403);
  assert.equal((await svc.act(pick, "#D-1001", "cardMade")).status, 403);
  assert.equal((await svc.act(staff, "#D-1004", "setGot", { sku: "DEMO-STL-07", value: 2 })).status, 403);
  assert.equal((await svc.act(staff, "#D-1005", "packed")).status, 403);
  assert.equal((await svc.act(pack, "#D-1005", "packed")).ok, true);
});
test("workflow: card made, received, picked, packed; server enforces gates", async () => {
  const { svc } = mk();
  const staff = await tok(svc, "T-STAFF"), stock = await tok(svc, "T-STOCK"), pick = await tok(svc, "T-PICK"), pack = await tok(svc, "T-PACK");
  assert.equal((await svc.act(staff, "#D-1001", "cardMade")).stage, "card_made");
  assert.equal((await svc.act(staff, "#D-1001", "cardMade")).status, 409); // twice
  assert.equal((await svc.act(pick, "#D-1001", "setGot", { sku: "DEMO-STL-01", value: 1 })).status, 404); // picker cannot even see it yet
  assert.equal((await svc.act(stock, "#D-1001", "cardReceived")).stage, "card_received");
  assert.equal((await svc.act(pack, "#D-1001", "packed")).status, 404); // packing cannot see it yet
  assert.equal((await svc.act(pick, "#D-1001", "setGot", { sku: "DEMO-STL-01", value: 1 })).stage, "picking");
  assert.equal((await svc.act(pick, "#D-1001", "setGot", { sku: "DEMO-MUF-02", value: 1 })).stage, "picking");
  assert.equal((await svc.act(pack, "#D-1001", "packed")).status, 409); // 1 of 2 missing
  assert.equal((await svc.act(pick, "#D-1001", "flagShort", { sku: "DEMO-MUF-02", on: true })).ok, true);
  assert.equal((await svc.act(pack, "#D-1001", "packed")).status, 409); // flag does not unblock
  const last = await svc.act(pick, "#D-1001", "setGot", { sku: "DEMO-MUF-02", value: 2 });
  assert.equal(last.stage, "ready_pack"); assert.equal(last.state.short["DEMO-MUF-02"], false);
  assert.equal((await svc.act(pack, "#D-1001", "packed")).stage, "packed");
  assert.equal((await svc.act(pick, "#D-1001", "setGot", { sku: "DEMO-MUF-02", value: 0 })).status, 404); // packed order out of picker view
});
test("input validation: bad counts, unknown line/order/action", async () => {
  const { svc } = mk();
  const pick = await tok(svc, "T-PICK");
  for (const v of [-1, 3, 1.5, "1", null, NaN]) assert.equal((await svc.act(pick, "#D-1004", "setGot", { sku: "DEMO-STL-07", value: v })).status, 409, String(v));
  assert.equal((await svc.act(pick, "#D-1004", "setGot", { sku: "NOPE", value: 1 })).status, 409);
  assert.equal((await svc.act(pick, "#NOPE", "setGot", { sku: "X", value: 1 })).status, 404);
  assert.equal((await svc.act(pick, "#D-1004", "dropTables")).status, 403);
});
test("embroidery: records separate, packing warns but is not blocked (provisional)", async () => {
  const { svc } = mk();
  const staff = await tok(svc, "T-STAFF"), stock = await tok(svc, "T-STOCK"), pick = await tok(svc, "T-PICK"), pack = await tok(svc, "T-PACK");
  assert.equal((await svc.act(stock, "#D-1002", "embReturned")).status, 409); // back before given
  assert.equal((await svc.act(staff, "#D-1001", "embDone")).status, 409); // not embroidery order
  const d = await svc.act(staff, "#D-1002", "embDone");
  assert.equal(d.state.embDone, true); assert.equal(d.state.embHanded, false); assert.equal(d.state.embReturned, false);
  assert.equal((await svc.act(stock, "#D-1002", "cardReceived")).ok, true);
  assert.equal((await svc.act(pick, "#D-1002", "setGot", { sku: "DEMO-PSQ-03", value: 1 })).stage, "ready_pack");
  const p = await svc.act(pack, "#D-1002", "packed");
  assert.equal(p.ok, true); assert.match(p.warnings[0], /rule pending/);
});
test("undo card made only before the stock room receives it", async () => {
  const { svc } = mk();
  const staff = await tok(svc, "T-STAFF"), stock = await tok(svc, "T-STOCK");
  assert.equal((await svc.act(staff, "#D-1002", "undoCardMade")).stage, "card_pending");
  await svc.act(staff, "#D-1002", "cardMade"); await svc.act(stock, "#D-1002", "cardReceived");
  assert.equal((await svc.act(staff, "#D-1002", "undoCardMade")).status, 404); // staff no longer sees it
});
test("event log: employee ID and server time from the real caller, client cannot set them", async () => {
  const { svc, adapter } = mk();
  const staff = await tok(svc, "T-STAFF");
  await svc.act(staff, "#D-1001", "cardMade", { employeeId: "FORGED", at: "2000-01-01" });
  const [e] = await adapter.listEvents();
  assert.equal(e.employeeId, "T-STAFF"); assert.notEqual(e.at, "2000-01-01"); assert.ok(Date.now() - Date.parse(e.at) < 5000);
});
test("storage is reported as non-persistent test fixtures", async () => {
  const { svc } = mk();
  const r = await svc.listOrders(await tok(svc, "T-STOCK"));
  assert.equal(r.storage.persistent, false);
  assert.equal(r.orders.length, ORDERS.length);
});

test("reads are role filtered, deny by default", async () => {
  const { svc } = mk();
  const ids = async (id) => (await svc.listOrders(await tok(svc, id))).orders.map((o) => o.id).sort();
  assert.deepEqual(await ids("T-STAFF"), ["#D-1001", "#D-1002"]);
  assert.deepEqual(await ids("T-PICK"), ["#D-1003", "#D-1004", "#D-1005"]);
  assert.deepEqual(await ids("T-PACK"), ["#D-1004", "#D-1005"]);
  assert.equal((await ids("T-STOCK")).length, 5);
});
test("unknown role sees nothing and can do nothing", async () => {
  const adapter = createMemoryAdapter({ users: [{ employeeId: "T-ODD", name: "O", role: "intern", passwordHash: hashPassword(PW) }] });
  const svc = createService({ adapter, secret: "q".repeat(32) });
  const t = (await svc.login("T-ODD", PW)).token;
  assert.deepEqual((await svc.listOrders(t)).orders, []);
  assert.equal((await svc.act(t, "#D-1001", "cardMade")).status, 403);
});
test("logout revokes the session on the server, a new login works", async () => {
  const { svc } = mk();
  const t = await tok(svc, "T-STAFF");
  assert.ok(await svc.me(t));
  await svc.logout(t);
  assert.equal(await svc.me(t), null);
  assert.equal((await svc.act(t, "#D-1001", "cardMade")).status, 401);
  await new Promise((r) => setTimeout(r, 5));
  assert.ok(await svc.me(await tok(svc, "T-STAFF")));
});
