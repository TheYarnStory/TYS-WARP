"use client";
import { useState } from "react";
import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";

const LIST = ORDERS.filter((o) => ["card_received", "picking"].includes(o.stage));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

export default function Picker() {
  const [sel, setSel] = useState(LIST[0].id);
  const [got, setGot] = useState({}); // pieces picked per line
  const [short, setShort] = useState({});
  const o = LIST.find((x) => x.id === sel);
  const n = (i) => got[o.id + i.sku] || 0;
  const set = (i, v) => setGot({ ...got, [o.id + i.sku]: Math.max(0, Math.min(i.qty, v)) });
  const all = o.items.every((i) => n(i) === i.qty);
  const left = o.items.reduce((a, i) => a + (i.qty - n(i)), 0);
  return (
    <Shell title="Picker" active="/picker">
      <div className="split">
        <aside className="list">
          {LIST.map((x) => (
            <div key={x.id} className={"qrow" + (x.id === sel ? " sel" : "")} onClick={() => setSel(x.id)}>
              <b>{x.id}</b> <span className="muted">{plural(x.items.length, "line")}</span>
            </div>
          ))}
        </aside>
        <section className="det">
          <h2>{o.id}</h2>
          {o.items.map((i) => {
            const k = o.id + i.sku;
            const c = n(i);
            return (
              <div key={k} className="pickrow">
                <span>{i.name}<br /><small>{i.sku} · ordered {i.qty}</small></span>
                <span className="acts">
                  <button type="button" className="alt step" onClick={() => set(i, c - 1)} aria-label="One less">-</button>
                  <b className="pq">{c} of {i.qty}</b>
                  <button type="button" className="alt step" onClick={() => set(i, c + 1)} aria-label="One more">+</button>
                  <button type="button" className={short[k] ? "warnb" : "alt"} onClick={() => setShort({ ...short, [k]: !short[k] })}>
                    {short[k] ? `Short by ${i.qty - c}` : "Flag short"}
                  </button>
                </span>
              </div>
            );
          })}
          <div className={all ? "okbox" : "warn"}>
            {all ? "All pieces picked. Ready to hand to packing." : `${plural(left, "piece")} still to pick. Packing stays blocked until every piece is picked.`}
          </div>
        </section>
      </div>
    </Shell>
  );
}
