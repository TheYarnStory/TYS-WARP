"use client";
import { useState } from "react";
import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";
import { useDemo, stageOf, lineDone } from "../demo-store";

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

export default function Picker() {
  const d = useDemo();
  const LIST = ORDERS.filter((o) => ["card_received", "picking", "ready_pack"].includes(stageOf(o, d.s[o.id])));
  const [pick, setPick] = useState(null);
  const o = LIST.find((x) => x.id === pick) || LIST[0];
  return (
    <Shell title="Picker" active="/picker">
      {!o ? (
        <p className="muted">No orders to pick. Orders appear here after the stock room marks the card received.</p>
      ) : (
        <div className="split">
          <aside className="list">
            {LIST.map((x) => (
              <div key={x.id} className={"qrow" + (x.id === o.id ? " sel" : "")} onClick={() => setPick(x.id)}>
                <b>{x.id}</b> <span className="muted">{plural(x.items.length, "line")}</span>
              </div>
            ))}
          </aside>
          <section className="det">
            <h2>{o.id}</h2>
            <p className="muted">{o.customer} · {o.city}, {o.state}</p>
            {o.giftNote && <div className="warn"><b>Gift / order note:</b> {o.giftNote}</div>}
            {o.emb && <div className="warn"><b>Embroidery order.</b> Status: {d.s[o.id].embReturned ? "back in stock room" : d.s[o.id].embHanded ? "given out, not back yet" : "not yet given out"}.</div>}
            <h3 className="sub">Pieces removed from rack</h3>
            {o.items.map((i) => {
              const s = d.s[o.id];
              const c = s.got[i.sku] || 0;
              const flagged = !!s.short[i.sku];
              return (
                <div key={i.sku} className="pickrow">
                  <span>{i.name}<br /><small>{i.sku} · ordered {i.qty}</small>{i.note && <><br /><small className="pnote">Personalisation: {i.note}</small></>}</span>
                  <span className="acts">
                    <button type="button" className="alt step" onClick={() => d.setGot(o.id, i.sku, c - 1, i.qty)} aria-label="One less">-</button>
                    <b className="pq">{c} of {i.qty}</b>
                    <button type="button" className="alt step" onClick={() => d.setGot(o.id, i.sku, c + 1, i.qty)} aria-label="One more">+</button>
                    {flagged && c < i.qty ? (
                      <>
                        <span className="chip c-red">Short {i.qty - c}</span>
                        <button type="button" className="alt" onClick={() => d.flagShort(o.id, i.sku, false)}>Unflag</button>
                      </>
                    ) : (
                      <button type="button" className="alt" disabled={c >= i.qty} onClick={() => d.flagShort(o.id, i.sku, true)}>Flag short</button>
                    )}
                  </span>
                </div>
              );
            })}
            {(() => {
              const s = d.s[o.id];
              const left = o.items.reduce((a, i) => a + (lineDone(s, i) ? 0 : i.qty - (s.got[i.sku] || 0)), 0);
              return left === 0 ? (
                <div className="okbox">Every piece is picked. Ready to hand to packing.</div>
              ) : (
                <div className="warn">{plural(left, "piece")} still to pick. Packing stays blocked until every piece is picked. A shortage flag is only a note for the stock room.</div>
              );
            })()}
          </section>
        </div>
      )}
    </Shell>
  );
}
