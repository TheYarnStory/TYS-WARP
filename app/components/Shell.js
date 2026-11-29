"use client";
import { CHANGELOG } from "../changelog";
import { useDemo, MODE } from "../demo-store";

// Screens each role may open (deny by default). The server enforces the same on every call.
export const ROLE_SCREENS = {
  staff: ["/staff"],
  stockroom: ["/stockroom", "/lifecycle"],
  picker: ["/picker"],
  packing: ["/packing"],
  admin: ["/home", "/staff", "/stockroom", "/picker", "/packing", "/lifecycle", "/orders", "/admin"],
};
export const LANDING = { staff: "/staff", stockroom: "/stockroom", picker: "/picker", packing: "/packing", admin: "/home" };

const NAV = [
  ["/home", "Home"],
  ["/staff", "Staff"],
  ["/stockroom", "Stock room"],
  ["/picker", "Picker"],
  ["/packing", "Packing"],
  ["/lifecycle", "Life cycle"],
  ["/orders", "Orders"],
  ["/admin", "Admin"],
];

export default function Shell({ title, active, children }) {
  const d = useDemo();
  const server = MODE === "server";
  const allowed = server && d.user ? ROLE_SCREENS[d.user.role] || [] : null;
  const nav = allowed ? NAV.filter(([h]) => allowed.includes(h)) : NAV;
  let body = children;
  if (server && d.ready && !d.user) body = <div className="warn">Sign in required. <a href="/">Go to sign in</a>{d.error ? " (" + d.error + ")" : ""}</div>;
  else if (server && !d.ready) body = <p className="muted">Loading...</p>;
  else if (server && d.user && !allowed.includes(active)) body = <div className="warn">This screen is not available for your role ({d.user.role}).</div>;
  return (
    <div className="shell">
      <header className="top">
        <div className="tl">
          <img src="/the-yarn-story-logo.png" alt="The Yarn Story" />
          <b>TYS-WARP</b>
        </div>
        {server ? (
          <span className="demo">LOCAL TEST MODE. Server memory with made-up orders. Nothing is saved; it resets when the server restarts.{d.user ? ` Signed in: ${d.user.employeeId} (${d.user.role})` : ""}</span>
        ) : (
          <span className="demo">Design preview. Demo data. Taps stay in this browser only.</span>
        )}
      </header>
      <div className="body">
        <nav>
          {nav.map(([h, l]) => (
            <a key={h} href={h} className={active === h ? "on" : ""}>{l}</a>
          ))}
          {!server && <button type="button" className="reset" onClick={d.reset}>Reset demo data</button>}
          {server ? (
            <button type="button" className="reset" onClick={async () => { await d.logout(); window.location.assign("/"); }}>Sign out</button>
          ) : (
            <a href="/" className="out">Sign out</a>
          )}
          <a href="/changelog" className="navver">Version {CHANGELOG[0].version}</a>
        </nav>
        <main className="content">
          <h1>{title}</h1>
          {server && d.error && d.user && <div className="warn">{d.error}</div>}
          {body}
        </main>
      </div>
    </div>
  );
}
