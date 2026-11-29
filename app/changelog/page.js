import { CHANGELOG } from "../changelog";

export const metadata = { title: "Version history | TYS-WARP" };

export default function History() {
  return (
    <main className="hist">
      <a className="back" href="/">Back to sign in</a>
      <h1>Version history</h1>
      {CHANGELOG.map((v) => (
        <section key={v.version} className="ver">
          <h2>
            v{v.version} <small>{v.date} · {v.status}</small>
          </h2>
          <ul>
            {v.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
