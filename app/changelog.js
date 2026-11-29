// Single source for the visible change history. Keep in step with CHANGELOG.md and package.json.
export const CHANGELOG = [
  {
    version: "0.11.1",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Production start now fails closed: without explicit local test mode, sign-in and data calls are refused (no storage is connected).",
      "Security headers added (no sniffing, no framing, no referrer, no camera/microphone/location).",
    ],
  },
  {
    version: "0.11.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Sign-in page now signs in against the server (local test mode) and opens the screen for your role.",
      "All screens read and write through the server in local test mode: staff see only their own screens and orders; sign out ends the session on the server.",
      "Local test mode is labelled on every screen: made-up orders, held in server memory, not saved.",
      "The one-file demo keeps browser-only state and has no sign-in.",
    ],
  },
  {
    version: "0.10.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Server side added (Node.js): Employee ID and password sign-in with hashed passwords, signed session cookie, login lockout, and role checks on every action.",
      "Workflow rules now run on the server and are shared with the demo screens: packing blocked until every piece is picked; embroidery only warns (rule pending).",
      "Data goes through a replaceable adapter. Only a test-fixtures memory adapter exists: it is not live saving and nothing is stored. No Sheet or Supabase connection.",
      "Screens are not yet wired to the server; the demo screens still use browser-only demo state.",
    ],
  },
  {
    version: "0.9.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Picker shows the full order: customer, city, gift or order note and per-line personalisation text.",
      "Embroidery orders: separate stock-room records for given out and back, kept apart from the staff EMB DONE tap. Packing shows a warning, not a block (rule not decided).",
      "New Orders screen with working filters on demo data: order number, date, AWB, customer, state, city.",
      "Picker heading now says pieces removed from rack.",
    ],
  },
  {
    version: "0.8.1",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Consolidation: one shared demo state, so staff, stock room, picker, packing and life-cycle screens agree.",
      "Demo state is kept in this browser only and survives refresh. Reset demo data button added.",
      "A shortage flag is only a note; packing stays blocked until every piece is picked.",
      "Staff screen text now says taps are demo only and not saved.",
    ],
  },
  {
    version: "0.8.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Picker: pick by piece count (for example 2 of 3) with short-by amount, not only whole lines.",
      "Staff screen: CARD MADE and EMB DONE one-tap buttons.",
      "Order life-cycle view from any stock-room card, with who and when shown as not recorded when missing.",
    ],
  },
  {
    version: "0.7.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Desktop role screens on demo data: Home, Stock room (card-made queue), Picker, Packing, Admin.",
      "Packing is blocked until every line is picked.",
      "Admin Shopify setup screen mock: key is never shown, nothing connected.",
    ],
  },
  {
    version: "0.6.0",
    date: "2026-11-29",
    status: "Design preview",
    changes: [
      "Login page with The Yarn Story logo: Employee ID and password.",
      "Version number shown in the app, with this change history.",
      "Sign-in is not connected yet. No data in this version.",
    ],
  },
  {
    version: "0.5.0",
    date: "2026-11-28",
    status: "Design document",
    changes: ["Role screens design volume: staff, stock room, picker, packing, admin."],
  },
];
