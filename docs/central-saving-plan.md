# Central saving and sign-in plan (DRAFT, not approved, nothing set up)

Status: proposal only. No account, service, deployment or spend exists or is implied. Needs the owner's approval before any step.

## What is saved (first step only)
Only CARD MADE, EMB DONE and their undos, as already agreed for the Sheet. Later: stock-room records (card received, given for embroidery, back from embroidery, pieces removed) once the owner confirms the rules.
Each saved tap records: order number, action, employee ID, server time. Times come only from real taps.

## Shape
Browser screen -> Node.js server (this app) -> Google Sheet (source of truth) through the approved Apps Script connection.
Staff never see the Sheet. The server holds the connection key; the browser never gets it. The Shopify key (admin screen) is also server-side only and is never written to this repository.

## Sign-in (to decide, no scheme committed)
Employee ID + password, checked on the server against the Staff list. Open choices, each with a limit:
- Passwords kept hashed on a server-side store: needs a place to run and keep them (hosting not approved).
- A Sheet tab is not an access-control boundary, so it can hold the Staff list but must not be the only guard.
Role routing (staff, stock room, picker, packing, admin) is enforced on the server, not only hidden in the page.

## Not decided
Where the Node.js server runs, who pays, backups, password reset flow, session length, what happens offline.

## Rules kept
Sheet is the source of truth. No Shopify writes. No customer data in this repository. Shiprocket is not used.
