"use client";
import { useEffect, useState } from "react";
import Shell from "../components/Shell";
import { useDemo, stageOf } from "../demo-store";

const STEPS = [
  ["card_pending", "Order received"],
  ["card_made", "Card made"],
  ["card_received", "Card received in stock room"],
  ["picking", "Picking"],
  ["ready_pack", "Every piece picked"],
  ["packed", "Packed"],
];
const ORDER = STEPS.map((s) => s[0]);

export default function Lifecycle() {
  const d = useDemo();
  const [id, setId] = useState("");
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (d.orders.some((o) => o.id === h)) setId(h);
  }, []);
  const o = d.orders.find((x) => x.id === id) || d.orders[0];
  if (!o) return <Shell title="Order life cycle" active="/lifecycle"><p className="muted">No orders visible for your role.</p></Shell>;
  const st = stageOf(o, d.s[o.id]);
  const at = ORDER.indexOf(st);
  return (
    <Shell title="Order life cycle" active="/lifecycle">
      <label className="sel">Order <select value={o.id} onChange={(e) => { setId(e.target.value); window.location.hash = e.target.value; }}>
        {d.orders.map((x) => <option key={x.id}>{x.id}</option>)}
      </select></label>
      <ol className="steps">
        {STEPS.map(([k, l], i) => {
          const state = i < at ? "green" : i === at ? (st === "card_pending" ? "red" : st === "packed" ? "green" : "orange") : "grey";
          return (
            <li key={k} className={state}>
              <b>{l}</b>
              <span>{i <= at ? "By: not recorded in demo · Time: not recorded" : "Waiting"}</span>
            </li>
          );
        })}
      </ol>
      {o.emb && (
        <div className="warn"><b>Embroidery records (separate from the steps above):</b> given out by stock room: {d.s[o.id].embHanded ? "yes" : "no"} · back in stock room: {d.s[o.id].embReturned ? "yes" : "no"} · EMB DONE tapped by staff: {d.s[o.id].embDone ? "yes" : "no"}. Order of these steps is not a rule yet.</div>
      )}
      <p className="muted">In the live app each step is planned to show who tapped it and when, from the real tap. Missing records stay marked as not recorded.</p>
    </Shell>
  );
}
