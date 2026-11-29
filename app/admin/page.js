import Shell from "../components/Shell";

export default function Admin() {
  return (
    <Shell title="Admin" active="/admin">
      <div className="card">
        <h2>Shopify connection</h2>
        <p className="muted">Admin only. The access key is entered once, stored on the server and never shown again or sent to the browser.</p>
        <label>Store address</label>
        <input placeholder="your-store.myshopify.com" disabled />
        <label>Access key</label>
        <input type="password" placeholder="Stored securely, not shown" disabled />
        <div className="warn">Not connected. This screen is a design preview.</div>
        <button type="button" disabled>Save connection</button>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Find orders</h2>
        <div className="filters">
          {["Order number", "Date", "AWB", "Customer name", "State", "City"].map((f) => (
            <label key={f}>{f}<input disabled /></label>
          ))}
        </div>
      </div>
    </Shell>
  );
}
