# Tasks

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## Current Focus

- [x] Build platform modes and dimension presets.
- [x] Build object-based editable slide elements.
- [x] Apply Swftly MVP branding.
- [~] Migrate export from DOM `html-to-image` to Konva `stage.toDataURL`.
- [~] Keep `/specs` files updated after every meaningful feature change.
- [ ] Add AI rewrite route and controls.

## Done

- [x] Create `/specs` tracking folder.
- [x] Add spec changelog.
- [x] Add architecture decisions log.
- [x] Add feature status tracker.
- [x] Add technical debt tracker.
- [x] Add roadmap.
- [x] Add image upload spec.
- [x] Add AI rewrite spec placeholder.
- [x] Add slide editing spec tracker.
- [x] Install `konva`, `react-konva`, and `use-image`.
- [x] Build Konva selected-slide editing canvas.
- [x] Add local image upload.
- [x] Add image drag/resize/rotate.
- [x] Add image layer controls.
- [x] Add theme controls.
- [x] Add caption and hashtag editor.
- [x] Add slide duplicate/delete/reorder.
- [x] Add Openverse image fallback queries.
- [x] Add Instagram and LinkedIn platform modes.
- [x] Add platform dimension presets and dynamic format rendering.
- [x] Add platform-aware AI prompt guidance and validation.
- [x] Add platform-prefixed PNG/ZIP export filenames.
- [x] Add `SlideElement` model and migration from legacy slide fields.
- [x] Add element selection, layer controls, and text styling controls.
- [x] Add AI image deletion/replacement through editable image elements.
- [x] Improve editor control layout and thumbnail action sizing.
- [x] Add Swftly brand tokens, metadata, app shell copy, and accent styling.
- [x] Polish Swftly shell, form selectors, empty preview, scrollbars, and thumbnail actions.
- [x] Add Swftly app mark, browser tab icon, platform icons, and branded dropdown controls.
- [x] Redesign header into a softer integrated brand strip.
- [x] Add exponential backoff and automatic retry for transient Gemini generation failures.
- [x] Improve generation quality with stronger prompt rules, readable element colors, and background overlays.
- [x] Polish slide editor, layers, element toolbar, text style, image controls, and accordion panels.

## In Progress

- [~] Spec-driven development workflow adoption.
- [~] Konva editing/export architecture.
- [~] Browser export smoke tests for every platform preset.
- [~] Manual smoke tests for object element editing/export.
- [~] Logo exploration and social launch assets.

## Blocked

- [!] Production build check is blocked by a Windows/OneDrive `.next` file lock while dev server artifacts are present.

## Needs Decision

- [?] Should root-level `requirements.md`, `design.md`, and `tasks.md` be archived after `/specs` is accepted as canonical?
- [?] Should PNG export be fully moved to Konva now, or after AI rewrite work?
- [?] Should drafts be stored in localStorage before adding a database?

## Future

- [ ] Add `/api/rewrite-slide`.
- [ ] Add localStorage autosave.
- [ ] Add image crop controls.
- [ ] Add brand kit support.
- [ ] Add database-backed drafts.


