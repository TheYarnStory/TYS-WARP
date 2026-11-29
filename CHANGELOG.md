# Changelog

Version numbers follow MAJOR.MINOR.PATCH. 0.x means design and build in progress. 1.0.0 is the first version staff use for real work. MINOR goes up for each new screen or feature, PATCH for fixes. Every change is listed here and on the in-app Version history page.

## 0.11.1 - 2026-11-29 (design preview)
- Fail closed in production unless local test mode is set explicitly.
- Security headers.

## 0.11.0 - 2026-11-29 (design preview)
- Sign-in and all screens use the server in local test mode (made-up orders in server memory, not saved), role-limited screens and reads, server-side sign out.
- One-file demo keeps browser-only state, no sign-in.

## 0.10.0 - 2026-11-29 (design preview)
- Node.js server side: sign-in (hashed passwords, signed session cookie, lockout), role-checked actions, server-side workflow rules shared with the demo screens.
- Replaceable data adapter; only a memory test-fixtures adapter exists (not live saving, no Sheet or Supabase).
- Screens not yet wired to the server.

## 0.9.0 - 2026-11-29 (design preview)
- Picker shows the full order incl. gift/order note and per-line personalisation text.
- Embroidery: separate given-out and back records in the stock room, apart from staff EMB DONE; packing warns but does not block (rule pending).
- Orders screen with working filters on demo data.

## 0.8.1 - 2026-11-29 (design preview)
- Consolidation: one shared demo state across all screens, kept in this browser only; Reset demo data button.
- Shortage flag is only a note; packing stays blocked until every piece is picked.
- Staff screen says taps are demo only and not saved.

## 0.8.0 - 2026-11-29 (design preview)
- Picker: pick by piece count with a short-by amount.
- Staff screen: CARD MADE and EMB DONE buttons.
- Order life-cycle view; missing who/when stays "not recorded".

## 0.7.0 - 2026-11-29 (design preview)
- Desktop role screens on demo data: Home, Stock room, Picker, Packing, Admin.
- Packing is blocked until every line is picked.
- Admin Shopify setup mock: the key is never shown, nothing is connected.

## 0.6.0 - 2026-11-29 (design preview)
- Login page with The Yarn Story logo: Employee ID and password.
- Version number shown in the app, with change history.
- Sign-in is not connected yet. No data in this version.

## 0.5.0 - 2026-11-28 (design document)
- Role screens design volume: staff, stock room, picker, packing, admin.
