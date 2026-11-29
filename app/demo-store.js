"use client";
import { useEffect, useState } from "react";
import { ORDERS } from "./demo-data";

// "server": local test mode, state lives in the Node server (memory fixtures, not saved).
// "demo": browser-only state (the one-file demo). Chosen at build time.
export const MODE = process.env.NEXT_PUBLIC_TYS_MODE === "demo" ? "demo" : "server";

// Demo-only state. Kept in this browser (localStorage), never sent anywhere.
const KEY = "tys-warp-demo-v1";
const startGot = (o) =>
  o.stage === "ready_pack"
    ? Object.fromEntries(o.items.map((i) => [i.sku, i.qty]))
    : o.stage === "picking"
    ? { [o.items[0].sku]: 1 }
    : {};
const fresh = () =>
  Object.fromEntries(
    ORDERS.map((o) => [o.id, { base: ["ready_pack", "picking"].includes(o.stage) ? "card_received" : o.stage, embDone: false, embHanded: false, embReturned: false, got: startGot(o), short: {}, packed: false }])
  );
const listeners = new Set();
let state = null;

function load() {
  if (state) return state;
  try {
    state = JSON.parse(localStorage.getItem(KEY)) || fresh();
  } catch (e) {
    state = fresh();
  }
  return state;
}
function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
  listeners.forEach((f) => f());
}

export { lineDone, stageOf } from "../lib/rules.js";

const HIDDEN = { base: "hidden", embDone: false, embHanded: false, embReturned: false, got: {}, short: {}, packed: false };

// ---- server mode (local test) ----
let srv = { ready: false, user: null, states: {}, error: "", storage: null };
async function api(path, body) {
  const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  let j = {};
  try { j = await r.json(); } catch (e) {}
  return { status: r.status, j };
}
async function refresh() {
  try {
    const { status, j } = await api("/api/orders");
    if (status === 401) srv = { ...srv, ready: true, user: null, states: {} };
    else srv = { ...srv, ready: true, user: j.user, states: Object.fromEntries(j.orders.map((o) => [o.id, o.state])), storage: j.storage, error: "" };
  } catch (e) {
    srv = { ...srv, ready: true, user: null, error: "Server not reachable." };
  }
  listeners.forEach((f) => f());
}

export function useDemo() {
  const [, tick] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    listeners.add(f);
    if (MODE === "demo") {
      load();
      setReady(true);
      const onStorage = (e) => { if (e.key === KEY) { state = null; f(); } };
      window.addEventListener("storage", onStorage);
      return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
    }
    refresh().then(() => setReady(true));
    return () => listeners.delete(f);
  }, []);

  if (MODE === "server") {
    const act = async (id, action, args) => {
      const { status, j } = await api("/api/orders/" + encodeURIComponent(id), { action, args });
      if (status === 401) { srv = { ...srv, user: null, states: {} }; listeners.forEach((f) => f()); return; }
      srv = { ...srv, error: status === 200 ? "" : j.error || "Refused." };
      await refresh();
      if (status !== 200) { srv = { ...srv, error: j.error || "Refused." }; listeners.forEach((f) => f()); }
    };
    const states = srv.states;
    return {
      mode: "server", ready, user: srv.user, error: srv.error, storage: srv.storage,
      orders: ORDERS.filter((o) => states[o.id]),
      s: new Proxy(states, { get: (t, k) => t[k] || HIDDEN }),
      cardMade: (id) => act(id, "cardMade"),
      cardReceived: (id) => act(id, "cardReceived"),
      embDone: (id) => act(id, "embDone"),
      embHanded: (id) => act(id, "embHanded"),
      embReturned: (id) => act(id, "embReturned"),
      setGot: (id, sku, v) => act(id, "setGot", { sku, value: v }),
      flagShort: (id, sku, on) => act(id, "flagShort", { sku, on }),
      packed: (id) => act(id, "packed"),
      reset: () => {},
      logout: async () => { await api("/api/logout", {}); srv = { ...srv, user: null, states: {} }; listeners.forEach((f) => f()); },
    };
  }

  const s = ready ? load() : fresh();
  const upd = (id, patch) => save({ ...load(), [id]: { ...load()[id], ...patch } });
  return {
    mode: "demo",
    ready,
    user: null,
    error: "",
    orders: ORDERS,
    s,
    cardMade: (id) => upd(id, { base: "card_made" }),
    cardReceived: (id) => upd(id, { base: "card_received" }),
    embDone: (id) => upd(id, { embDone: true }),
    embHanded: (id) => upd(id, { embHanded: true }),
    embReturned: (id) => upd(id, { embReturned: true }),
    setGot: (id, sku, v, qty) => {
      const n = Math.max(0, Math.min(qty, v));
      const cur = load()[id];
      upd(id, { got: { ...cur.got, [sku]: n }, short: n >= qty ? { ...cur.short, [sku]: false } : cur.short });
    },
    flagShort: (id, sku, on) => upd(id, { short: { ...load()[id].short, [sku]: on } }),
    packed: (id) => upd(id, { packed: true }),
    reset: () => save(fresh()),
    logout: () => {},
  };
}
