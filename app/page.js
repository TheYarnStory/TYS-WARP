export default function Login() {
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
        <small>The Yarn Story operations</small>
      </section>
      <section className="panel">
        <div className="box">
          <h1>Sign in</h1>
          <p className="sub">Use your company Google account.</p>
          <button className="gbtn" type="button" disabled>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/>
              <path fill="#34A853" d="M12 23c3 0 5.4-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.8 0-5.2-1.9-6-4.5H2.4v2.800A11 11 0 0 0 12 23z"/>
              <path fill="#FBBC05" d="M6 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.400a11 11 0 0 0 0 9.800z"/>
              <path fill="#EA4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.400 7.100L6 9.900c.8-2.600 3.200-4.500 6-4.500z"/>
            </svg>
            Sign in with Google
          </button>
          <div className="note">Design preview. Sign-in is not connected yet.</div>
          <p className="help">Only people on the approved staff list can enter. After sign-in you see only the screen for your role.</p>
          <div className="roles">
            <b>Screens by role:</b> staff, stock room, picker, packing, admin.
          </div>
        </div>
      </section>
    </main>
  );
}
