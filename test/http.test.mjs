// HTTP checks against a running server: TEST_BASE=http://localhost:3111 TYS_TEST_PASSWORD=... node --test test/http.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
const B = process.env.TEST_BASE, PW = process.env.TYS_TEST_PASSWORD;
const J = { "content-type": "application/json" };
const post = (p, body, h = {}) => fetch(B + p, { method: "POST", headers: { ...J, ...h }, body: JSON.stringify(body), redirect: "manual" });
const login = async (id) => { const r = await post("/api/login", { employeeId: id, password: PW }); return { r, cookie: (r.headers.get("set-cookie") || "").split(";")[0] }; };

test("anonymous gets 401", async () => {
  assert.equal((await fetch(B + "/api/me")).status, 401);
  assert.equal((await fetch(B + "/api/orders")).status, 401);
  assert.equal((await post("/api/orders/%23D-1001", { action: "cardMade" })).status, 401);
});
test("wrong password 401, same message as unknown id", async () => {
  const a = await post("/api/login", { employeeId: "E-STAFF", password: "wrong" });
  const b = await post("/api/login", { employeeId: "E-NOBODY", password: "wrong" });
  assert.equal(a.status, 401); assert.deepEqual(await a.json(), await b.json());
});
test("login sets HttpOnly SameSite=Strict cookie and never returns the hash or password", async () => {
  const { r } = await login("E-STAFF");
  assert.equal(r.status, 200);
  const sc = r.headers.get("set-cookie");
  assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/);
  const t = JSON.stringify(await r.json());
  assert.ok(!/hash|scrypt|password/i.test(t));
});
test("cross-site origin and non-JSON writes refused", async () => {
  const { cookie } = await login("E-STAFF");
  assert.equal((await post("/api/orders/%23D-1001", { action: "cardMade" }, { cookie, origin: "https://evil.example" })).status, 403);
  const r = await fetch(B + "/api/orders/%23D-1001", { method: "POST", headers: { cookie, "content-type": "text/plain" }, body: "{}" });
  assert.equal(r.status, 403);
});
test("role and gate enforcement over HTTP, event time and id from server", async () => {
  const staff = (await login("E-STAFF")).cookie, pick = (await login("E-PICK")).cookie, pack = (await login("E-PACK")).cookie;
  assert.equal((await post("/api/orders/%23D-1004", { action: "packed" }, { cookie: staff })).status, 403);
  assert.equal((await post("/api/orders/%23D-1004", { action: "packed" }, { cookie: pack })).status, 409);
  const r = await post("/api/orders/%23D-1004", { action: "setGot", args: { sku: "DEMO-STL-07", value: 2 } }, { cookie: pick });
  const j = await r.json(); assert.equal(j.stage, "ready_pack"); assert.equal(j.storage.persistent, false);
  assert.equal(j.event.employeeId, "E-PICK");
  assert.equal((await post("/api/orders/%23D-1004", { action: "packed" }, { cookie: pack })).status, 200);
  const list = await (await fetch(B + "/api/orders", { headers: { cookie: pack } })).json();
  assert.equal(list.orders.find((o) => o.id === "#D-1004").stage, "packed");
  const sl = await (await fetch(B + "/api/orders", { headers: { cookie: staff } })).json();
  assert.ok(!sl.orders.some((o) => o.id === "#D-1004"), "staff must not read packing orders");
  assert.equal(list.storage.kind, "memory-test-fixtures");
});
test("tampered cookie refused", async () => {
  const { cookie } = await login("E-STAFF");
  assert.equal((await fetch(B + "/api/me", { headers: { cookie: cookie + "x" } })).status, 401);
});

test("logout kills the cookie server side", async () => {
  const { cookie } = await login("E-STOCK");
  assert.equal((await fetch(B + "/api/me", { headers: { cookie } })).status, 200);
  assert.equal((await post("/api/logout", {}, { cookie })).status, 200);
  assert.equal((await fetch(B + "/api/me", { headers: { cookie } })).status, 401);
});

test("security headers present", async () => {
  const r = await fetch(B + "/");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.equal(r.headers.get("x-frame-options"), "DENY");
});
