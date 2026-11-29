"use client";
import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";
import { useDemo, stageOf } from "../demo-store";

export default function Staff() {
  const d = useDemo();
  const list = ORDERS.filter((o) => stageOf(o, d.s[o.id]) === "card_pending" || o.emb);
  return (
    <Shell title="Staff: cards and embroidery" active="/staff">
      <p className="muted">Demo only: taps are kept in this browser and are not saved to the Sheet. In the live app, one tap is planned to save automatically, with no Save button.</p>
      {list.length === 0 && <p className="muted">Nothing waiting.</p>}
      <table className="tbl">
        <thead><tr><th>Order</th><th>Pieces</th><th>Notes</th><th>Card</th><th>Embroidery</th></tr></thead>
        <tbody>
          {list.map((o) => {
            const s = d.s[o.id];
            const pending = stageOf(o, s) === "card_pending";
            return (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
                <td>{o.emb ? <span className="badge">Embroidery order</span> : <span className="muted">None</span>}</td>
                <td><button type="button" disabled={!pending} onClick={() => d.cardMade(o.id)}>{pending ? "CARD MADE" : "Card made"}</button></td>
                <td>{o.emb ? <button type="button" className="alt" disabled={s.embDone} onClick={() => d.embDone(o.id)}>{s.embDone ? "EMB done" : "EMB DONE"}</button> : <span className="muted">Not needed</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted" style={{ marginTop: 12 }}>In the live app each tap is planned to record who tapped and when. Times will come only from real taps, never filled in by hand.</p>
    </Shell>
  );
}
