# Technical Debt

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## TD-001: Dual Slide Renderers

Status: Open
Priority: P0

Current state:

- Konva renders the selected editing canvas.
- DOM `SlideCard` renders thumbnails and exports.

Risk:

- Visual parity can drift.

Future fix:

- Move PNG/ZIP export to Konva or create a shared renderer abstraction.

---

## TD-002: Base64 Image Storage

Status: Accepted Temporary Debt
Priority: P2

Current state:

- Uploaded images are stored as base64 data URLs in React state.

Risk:

- Higher memory use.
- No persistence after refresh.

Future fix:

- Move uploaded images to object storage once drafts/accounts exist.

---

## TD-003: No Draft Persistence

Status: Open
Priority: P1

Current state:

- Carousels reset on refresh.

Risk:

- User can lose work.

Future fix:

- Add localStorage autosave before database-backed drafts.

---

## TD-004: Production Build File Lock On OneDrive

Status: Open
Priority: P2

Current state:

- `npm.cmd run build` can fail with `EPERM unlink .next/app-path-routes-manifest.json`.

Likely cause:

- Windows/OneDrive/dev-server lock on `.next` artifacts.

Future fix:

- Stop dev server and remove `.next` before build, or move workspace outside OneDrive.

---

## TD-005: AI Rewrite Not Implemented

Status: Open
Priority: P1

Current state:

- AI rewrite is documented but not implemented.

Future fix:

- Add `/api/rewrite-slide`, UI buttons, validation, and Gemini retry handling.



