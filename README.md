# TYS-WARP

Operations web app for The Yarn Story (orders, card writing, stock room, picking, packing).

Version 0.8.1 (see CHANGELOG.md). Status: design stage. This repository holds code only. It must never contain customer records, order exports, API keys, passwords or staff email lists.

## Run the preview
```
npm install
npm run dev
```
Open http://localhost:3000. The login page is a design preview: sign-in is not connected yet.

## Planned structure
- One login page, then a separate screen per role (staff, stock room, picker, packing, admin).
- Google Sheets stays the source of truth; staff never see the Sheet.
