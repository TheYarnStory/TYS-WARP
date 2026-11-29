"use client";
import { useEffect, useState } from "react";
import { ORDERS } from "./demo-data";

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
    ORDERS.map((o) => [o.id, { base: ["ready_pack", "picking"].includes(o.stage) ? "card_received" : o.stage, embDone: false, got: startGot(o), short: {}, resolved: {}, packed: false }])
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

export const lineKey = (i) => i.sku;
export function lineDone(s, i) {
  return (s.got[lineKey(i)] || 0) >= i.qty || !!s.resolved[lineKey(i)];
}
export function stageOf(o, s) {
  if (s.packed) return "packed";
  const done = o.items.every((i) => lineDone(s, i));
  if (["card_received", "picking", "ready_pack"].includes(s.base)) {
    if (done) return "ready_pack";
    if (o.items.some((i) => (s.got[lineKey(i)] || 0) > 0)) return "picking";
    return "card_received";
  }
  return s.base;
}

export function useDemo() {
  const [, tick] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    load();
    setReady(true);
    const f = () => tick((n) => n + 1);
    listeners.add(f);
    const onStorage = (e) => { if (e.key === KEY) { state = null; f(); } };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
  }, []);
  const s = ready ? load() : fresh();
  const upd = (id, patch) => save({ ...load(), [id]: { ...load()[id], ...patch } });
  return {
    ready,
    s,
    cardMade: (id) => upd(id, { base: "card_made" }),
    cardReceived: (id) => upd(id, { base: "card_received" }),
    embDone: (id) => upd(id, { embDone: true }),
    setGot: (id, sku, v, qty) => upd(id, { got: { ...load()[id].got, [sku]: Math.max(0, Math.min(qty, v)) } }),
    flagShort: (id, sku, on) => upd(id, { short: { ...load()[id].short, [sku]: on }, resolved: on ? load()[id].resolved : { ...load()[id].resolved, [sku]: false } }),
    resolve: (id, sku) => upd(id, { resolved: { ...load()[id].resolved, [sku]: true } }),
    packed: (id) => upd(id, { packed: true }),
    reset: () => save(fresh()),
  };
}
