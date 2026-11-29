import Shell from "../components/Shell";
import { ORDERS } from "../demo-data";

export default function Packing() {
  return (
    <Shell title="Packing" active="/packing">
      <p className="muted">An order can be packed only after every line is picked.</p>
      <table className="tbl">
        <thead><tr><th>Order</th><th>Pieces</th><th>Picks</th><th>Action</th></tr></thead>
        <tbody>
          {ORDERS.filter((o) => ["picking", "ready_pack"].includes(o.stage)).map((o) => {
            const ready = o.stage === "ready_pack";
            return (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
                <td><span className={"chip " + (ready ? "c-green" : "c-orange")}>{ready ? "Complete" : "In progress"}</span></td>
                <td><button type="button" disabled={!ready}>{ready ? "Mark packed" : "Blocked: picks incomplete"}</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Shell>
  );
}
