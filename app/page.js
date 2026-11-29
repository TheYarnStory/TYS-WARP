"use client";
import { useState } from "react";
import { CHANGELOG } from "./changelog";
import { MODE } from "./demo-store";
import { LANDING } from "./components/Shell";

export default function Login() {
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (MODE === "demo") {
      // One-file demo: no server exists, nothing is sent or stored.
      setMsg("Design preview. Sign-in is not connected in this demo file.");
      return;
    }
    const form = new FormData(e.target);
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ employeeId: form.get("eid"), password: form.get("pw") }) });
      const j = await r.json();
      if (!r.ok) { setMsg(j.error || "Could not sign in."); return; }
      window.location.assign(LANDING[j.user.role] || "/");
    } catch (err) {
      setMsg("Server not reachable.");
    }
  }

  return (
    <main className="login">
      <section className="brand">
        <div className="logo">
          <img src="/the-yarn-story-logo.png" alt="The Yarn Story" />
        </div>
        <div>
          <h2>TYS-WARP</h2>
          <p>One place for orders, cards, the stock room, picking and packing.</p>
        </div>
        <small>The Yarn Story operations · <a className="vlink" href="/changelog">Version {CHANGELOG[0].version}</a></small>
      </section>
      <section className="panel">
        <form className="box" onSubmit={submit} autoComplete="off">
          <h1>Sign in</h1>
          <p className="sub">Enter your Employee ID and password.</p>
          <label htmlFor="eid">Employee ID</label>
          <input id="eid" name="eid" type="text" inputMode="text" autoCapitalize="characters" required />
          <label htmlFor="pw">Password</label>
          <div className="pwrow">
            <input id="pw" name="pw" type={show ? "text" : "password"} required />
            <button type="button" className="eye" onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </button>
          </div>
          <button className="gbtn" type="submit">Sign in</button>
          {msg && <div className="note">{msg}</div>}
          <p className="help">Forgot your password? Ask the manager to reset it.</p>
          <div className="roles">
            After sign-in you see only the screen for your role: staff, stock room, picker, packing or admin.
          </div>
        </form>
      </section>
    </main>
  );
}
