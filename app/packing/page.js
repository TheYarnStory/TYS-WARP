"use client";
import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";
import { useDemo, stageOf } from "../demo-store";

export default function Packing() {
  const d = useDemo();
  const rows = ORDERS.filter((o) => ["picking", "ready_pack", "packed"].includes(stageOf(o, d.s[o.id])));
  return (
    <Shell title="Packing" active="/packing">
      <p className="muted">An order can be packed only after every piece is picked. A shortage blocks packing until the missing piece is picked.</p>
      {rows.length === 0 && <p className="muted">Nothing in picking or ready yet.</p>}
      <table className="tbl">
        <thead><tr><th>Order</th><th>Pieces</th><th>Picks</th><th>Notes</th><th>Action</th></tr></thead>
        <tbody>
          {rows.map((o) => {
            const st = stageOf(o, d.s[o.id]);
            const s = d.s[o.id];
            return (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
                <td><span className={"chip " + (st === "picking" ? "c-orange" : "c-green")}>{st === "picking" ? "In progress" : "Complete"}</span></td>
                <td>
                  {o.giftNote && <span className="badge">Gift note</span>}{" "}
                  {o.emb && !s.embReturned && <span className="badge bad">Embroidery not marked back (not enforced, rule pending)</span>}
                </td>
                <td>
                  {st === "packed" ? <span className="chip c-green">Packed</span> : (
                    <button type="button" disabled={st !== "ready_pack"} onClick={() => d.packed(o.id)}>
                      {st === "ready_pack" ? "Mark packed" : "Blocked: picks incomplete"}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Shell>
  );
}
