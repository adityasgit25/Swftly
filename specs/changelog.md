# Changelog

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## 2026-05-11

### Added

- Added markdown-first `/specs` tracking system.
- Added feature status tracker.
- Added architecture decisions log.
- Added technical debt tracker.
- Added roadmap.
- Added image upload spec.
- Added AI rewrite draft spec.
- Added slide editing implementation tracker.
- Added Konva selected-slide editing canvas.
- Added local image upload and image controls.
- Added caption and hashtag editing.
- Added slide duplicate, delete, and reorder controls.
- Added platform modes for Instagram and LinkedIn.
- Added dimension presets per platform.
- Added platform-aware AI prompt behavior.
- Added dynamic carousel format metadata for rendering and export.
- Added object-based slide element model.
- Added editable AI-generated text, image, shape, and decoration elements.
- Added layers panel, element toolbar, and text styling controls.
- Added support for deleting, hiding, locking, duplicating, layering, and replacing slide elements.
- Added Swftly brand identity, tagline, metadata, Open Graph copy, color tokens, typography tokens, and gradient utilities.

### Changed

- Established `/specs` as the canonical spec source going forward.
- Documented current DOM export path and target Konva export path.
- Updated the generation form with platform and size selectors.
- Updated DOM preview/export and the Konva selected canvas to use selected format dimensions.
- Updated PNG and ZIP export filenames to include the platform name.
- Hardened Gemini content parsing so extra AI fields or omitted slide IDs do not fail generation.
- Generated slides are migrated into editable `elements[]` while keeping legacy fields for compatibility.
- DOM preview/export now renders edited element state when slide elements are present.
- Export waits for fonts before PNG capture.
- Improved editor layout so element controls appear above lower-priority slide/source fields.
- Enlarged thumbnail action buttons and icon sizing for better scanability.
- Updated app shell, shared controls, selection states, empty state, and loading copy with Swftly branding.
- Polished the Swftly product surface with softer panels, compact selectors, a visual empty preview, styled scrollbars, and larger slide thumbnail actions.
- Restored the visible brand name to Swftly, refined the shared app mark/favicon, added platform icons, and replaced native select menus with branded dropdown controls.
- Reworked the header into an integrated translucent brand strip without a hard page divider.
- Added exponential backoff for transient Gemini overloads and automatic `/api/generate-carousel` retries with visible retry status in the loading state.
- Improved generated carousel quality by creating editable slide elements after image/theme enrichment, enforcing readable text contrast, adding background readability overlays, tightening AI prompt rules against hype/emoji cues, and making Instagram default to the high-contrast startup style.
- Polished slide editor panels, layer rows, element toolbar, text styling controls, image controls, and accordion sections to match the modern Swftly surface.

### Planned

- LinkedIn PDF export.
- Browser export smoke tests for every platform preset.

### Known Issues

- Production build check can fail with a OneDrive `.next` file lock while dev artifacts are present.


