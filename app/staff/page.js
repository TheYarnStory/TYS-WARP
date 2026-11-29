import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";

export default function Staff() {
  const list = ORDERS.filter((o) => o.stage === "card_pending" || o.emb);
  return (
    <Shell title="Staff: cards and embroidery" active="/staff">
      <p className="muted">One tap saves. There is no Save button.</p>
      <table className="tbl">
        <thead><tr><th>Order</th><th>Pieces</th><th>Notes</th><th>Card</th><th>Embroidery</th></tr></thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.id}>
              <td><b>{o.id}</b></td>
              <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
              <td>{o.emb ? <span className="badge">Embroidery order</span> : <span className="muted">None</span>}</td>
              <td><button type="button" disabled={o.stage !== "card_pending"}>{o.stage === "card_pending" ? "CARD MADE" : "Card made"}</button></td>
              <td>{o.emb ? <button type="button" className="alt">EMB DONE</button> : <span className="muted">Not needed</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted" style={{ marginTop: 12 }}>Each tap will record who tapped and when. Times are only recorded from real taps, never filled in by hand.</p>
    </Shell>
  );
}
