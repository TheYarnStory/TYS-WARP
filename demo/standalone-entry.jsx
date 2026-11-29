// Packaging only: renders the real app screens from ../app inside one HTML file.
// Navigation is in memory (no server needed). Does not change any app source.
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "../app/home/page.js";
import Staff from "../app/staff/page.js";
import Stock from "../app/stockroom/page.js";
import Picker from "../app/picker/page.js";
import Packing from "../app/packing/page.js";
import Lifecycle from "../app/lifecycle/page.js";
import Admin from "../app/admin/page.js";
import Orders from "../app/orders/page.js";
import History from "../app/changelog/page.js";
import Login from "../app/page.js";
import { CHANGELOG } from "../app/changelog.js";
import logo from "../public/the-yarn-story-logo.png";

const ROUTES = { "/home": Home, "/staff": Staff, "/stockroom": Stock, "/picker": Picker, "/packing": Packing, "/lifecycle": Lifecycle, "/admin": Admin, "/orders": Orders, "/changelog": History, "/login": Login };

function Entry({ go }) {
  return (
    <main style={{ maxWidth: 640, margin: "8vh auto", padding: 24, fontFamily: "system-ui, sans-serif", color: "#2b2118" }}>
      <img src={logo} alt="The Yarn Story" style={{ height: 56 }} />
      <h1 style={{ fontFamily: "Georgia, serif" }}>TYS-WARP design demo</h1>
      <p><b>This is a demo, not the real sign-in.</b> No Employee ID or password is asked here and nothing is checked.</p>
      <ul>
        <li>All orders are made-up demo orders (#D-1001 to #D-1005).</li>
        <li>Taps are kept only in this browser on this computer. Nothing is shared with other people or saved to the Sheet.</li>
        <li>No Shopify, Sheet or Shiprocket connection exists in this demo.</li>
      </ul>
      <button className="gbtn" style={{ maxWidth: 260 }} onClick={() => go("/home")}>Open the demo screens</button>
      <p style={{ marginTop: 18 }}><a href="/login">See the planned sign-in page design</a> (Employee ID and password, not connected)</p>
      <small>Version {CHANGELOG[0].version}</small>
    </main>
  );
}

function App() {
  const [route, setRoute] = useState(() => sessionStorage.getItem("tys-demo-route") || "/");
  const go = (r, hash) => {
    sessionStorage.setItem("tys-demo-route", r);
    window.location.hash = hash || "";
    setRoute(r);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href.startsWith("/")) return;
      e.preventDefault();
      const [path, hash] = href.split("#");
      go(path || "/", hash || "");
    };
    document.addEventListener("click", onClick);
    const fix = () => document.querySelectorAll('img[src^="/"]').forEach((i) => (i.src = logo));
    const mo = new MutationObserver(fix);
    mo.observe(document.body, { childList: true, subtree: true });
    fix();
    return () => { document.removeEventListener("click", onClick); mo.disconnect(); };
  });
  const Page = ROUTES[route];
  return Page ? <Page /> : <Entry go={go} />;
}

createRoot(document.getElementById("root")).render(<App />);
