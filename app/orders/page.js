"use client";
import { useState } from "react";
import Shell from "../components/Shell";
import { ORDERS, STAGES } from "../demo-data";
import { useDemo, stageOf } from "../demo-store";

const FIELDS = [["id", "Order number"], ["date", "Date (YYYY-MM-DD)"], ["awb", "AWB"], ["customer", "Customer name"], ["state", "State"], ["city", "City"]];
const norm = (v) => String(v || "").toLowerCase().replace(/[#\s]/g, "");

export default function Orders() {
  const d = useDemo();
  const [f, setF] = useState({});
  const rows = ORDERS.filter((o) => FIELDS.every(([k]) => !f[k] || norm(o[k]).includes(norm(f[k]))));
  return (
    <Shell title="Orders" active="/orders">
      <p className="muted">Demo data only. Each box narrows the list; all boxes must match. Matching ignores capitals, spaces and the # sign.</p>
      <div className="filters">
        {FIELDS.map(([k, l]) => (
          <label key={k}>{l}<input aria-label={l} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
        ))}
      </div>
      <button type="button" className="alt" onClick={() => setF({})}>Clear filters</button>
      <table className="tbl">
        <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>City</th><th>State</th><th>AWB</th><th>Stage</th></tr></thead>
        <tbody>
          {rows.map((o) => {
            const st = stageOf(o, d.s[o.id]);
            return (
              <tr key={o.id}>
                <td><a className="olink" href={"/lifecycle#" + encodeURIComponent(o.id)}><b>{o.id}</b></a></td>
                <td>{o.date}</td><td>{o.customer}</td><td>{o.city}</td><td>{o.state}</td>
                <td>{o.awb || <span className="muted">none</span>}</td>
                <td>{st === "packed" ? "Packed" : (STAGES[st] || {}).label || st}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="muted">No orders match.</p>}
    </Shell>
  );
}
