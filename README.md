# TYS-WARP

Operations web app for The Yarn Story (orders, card writing, stock room, picking, packing).

Version 0.11.1 (see CHANGELOG.md). Status: design stage. This repository holds code only. It must never contain customer records, order exports, API keys, passwords or staff email lists.

## Run the preview
```
npm install
npm run dev
```
Open http://localhost:3000. The login page is a design preview: sign-in is not connected yet.

## Planned structure
- One login page, then a separate screen per role (staff, stock room, picker, packing, admin).
- Google Sheets stays the source of truth; staff never see the Sheet.

## One-file demo
`npm i` then `npm run demo:html` builds `demo/TYS-WARP-demo.html`: the real screens on demo data in a single file that opens by double click. Demo only: no sign-in, no shared saving. The built file is not committed.

## Local test mode (Node.js server)
`TYS_LOCAL_TEST_MODE=1 TYS_FIXTURE_PASSWORD=<choose one> npm run build && TYS_LOCAL_TEST_MODE=1 TYS_FIXTURE_PASSWORD=<same> npm start`, then sign in as E-STAFF, E-STOCK, E-PICK, E-PACK or E-ADMIN. Orders are made-up and held in server memory: nothing is saved and nothing connects to Shopify, Google Sheets or any database. Not production ready. Tests: `npm test` (service) and `TEST_BASE=... TYS_TEST_PASSWORD=... node --test test/http.test.mjs` against a running server.
Without TYS_LOCAL_TEST_MODE=1 a production start refuses every sign-in and data call (HTTP 503): no storage is connected, so it fails closed.
