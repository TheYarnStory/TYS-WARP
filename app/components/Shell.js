"use client";
import { CHANGELOG } from "../changelog";
import { useDemo } from "../demo-store";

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
  return (
    <div className="shell">
      <header className="top">
        <div className="tl">
          <img src="/the-yarn-story-logo.png" alt="The Yarn Story" />
          <b>TYS-WARP</b>
        </div>
        <span className="demo">Design preview. Demo data. Taps stay in this browser only.</span>
      </header>
      <div className="body">
        <nav>
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className={active === h ? "on" : ""}>{l}</a>
          ))}
          <button type="button" className="reset" onClick={d.reset}>Reset demo data</button>
          <a href="/" className="out">Sign out</a>
          <a href="/changelog" className="navver">Version {CHANGELOG[0].version}</a>
        </nav>
        <main className="content">
          <h1>{title}</h1>
          {children}
        </main>
      </div>
    </div>
  );
}
