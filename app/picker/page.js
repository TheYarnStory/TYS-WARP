"use client";
import { useState } from "react";
import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";

const LIST = ORDERS.filter((o) => ["card_received", "picking"].includes(o.stage));

export default function Picker() {
  const [sel, setSel] = useState(LIST[0].id);
  const [done, setDone] = useState({});
  const [short, setShort] = useState({});
  const o = LIST.find((x) => x.id === sel);
  const all = o.items.every((i) => done[o.id + i.sku]);
  return (
    <Shell title="Picker" active="/picker">
      <div className="split">
        <aside className="list">
          {LIST.map((x) => (
            <div key={x.id} className={"qrow" + (x.id === sel ? " sel" : "")} onClick={() => setSel(x.id)}>
              <b>{x.id}</b> <span className="muted">{x.items.length} lines</span>
            </div>
          ))}
        </aside>
        <section className="det">
          <h2>{o.id}</h2>
          {o.items.map((i) => {
            const k = o.id + i.sku;
            return (
              <div key={k} className="pickrow">
                <span><b>{i.qty} x</b> {i.name}<br /><small>{i.sku}</small></span>
                <span className="acts">
                  <button type="button" className={done[k] ? "" : "alt"} onClick={() => setDone({ ...done, [k]: !done[k] })}>{done[k] ? "Picked" : "Tap when picked"}</button>
                  <button type="button" className={short[k] ? "warnb" : "alt"} onClick={() => setShort({ ...short, [k]: !short[k] })}>{short[k] ? "Short" : "Flag short"}</button>
                </span>
              </div>
            );
          })}
          <div className={all ? "okbox" : "warn"}>{all ? "All pieces picked. Ready to hand to packing." : "Packing stays blocked until every line is picked."}</div>
        </section>
      </div>
    </Shell>
  );
}
