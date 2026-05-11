# Feature Status

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

| Feature | Status | Priority | Notes |
|---|---|---:|---|
| Text to Carousel | Done | P0 | Gemini route implemented. |
| Structured Carousel Schema | Done | P0 | Zod validation and shared types exist. |
| AI Image Resolve | Done | P0 | Openverse resolver and image proxy implemented. |
| Image Fallback Queries | Done | P0 | Added fallback queries for abstract AI prompts. |
| Platform Modes | Done | P0 | Instagram and LinkedIn presets with platform-aware generation. |
| Dimension Presets | Done | P0 | Portrait, square, and LinkedIn landscape formats. |
| Dynamic Format Rendering | Done | P0 | DOM preview/export and Konva selected canvas use `carousel.format`. |
| Generation Retry | Done | P0 | Gemini transient overloads use exponential retry server-side, and the client retries `/api/generate-carousel` with visible retry status. |
| Generation Quality Guardrails | Done | P0 | Elements are created after image/theme enrichment, text contrast is preserved, background overlays are added, hype/emoji cues are sanitized, and prompts now require concrete mechanisms. |
| Swftly Branding | Done | P0 | App name, tagline, dark brand system, metadata, tokens, shared mark/favicon, platform icons, branded dropdowns, integrated header, compact form selectors, visual empty preview, and larger thumbnail actions applied. |
| Object-Based Slide Elements | Done | P0 | Generated slides migrate into editable `elements[]`. |
| Element Selection | Done | P0 | Konva selected canvas supports selecting, dragging, resizing, and rotating elements. |
| Text Element Styling | Done | P0 | Content, font, size, weight, color, alignment, line height, spacing, transform, and shadow toggle. |
| Layers Panel | Done | P1 | Select, hide/show, lock/unlock, delete, and reorder element layers. |
| Slide Preview | Done | P0 | DOM `SlideCard` plus Konva selected canvas. |
| Text Editing | Done | P0 | Headline, body, visual cue editing. |
| Slide Type Editing | Done | P0 | Includes hook/problem/insight/steps/example/quote/stat/summary/cta. |
| Layout Selector | Done | P0 | Controlled layout presets. |
| Visual Element Selector | Done | P1 | Structured visual marker options. |
| Local Image Upload | Done | P0 | PNG, JPEG, WebP, 5 MB max. |
| Uploaded Image Drag | Done | P0 | Konva canvas. |
| Uploaded Image Resize | Done | P0 | Konva transformer. |
| Uploaded Image Rotation | Done | P1 | Konva transformer and slider. |
| Uploaded Image Layering | Done | P1 | zIndex controls. |
| Uploaded Image Locking | Done | P2 | Lock/unlock control. |
| AI Image Replacement | Done | P0 | Replace selected image element with local upload while preserving position. |
| Theme Controls | Done | P1 | Style, palette, font, background, text size. |
| Caption Editing | Done | P1 | Caption textarea. |
| Hashtag Editing | Done | P1 | Add/remove chips. |
| Slide Management | Done | P0 | Duplicate, delete, reorder. |
| Selected Slide PNG Export | Done | P0 | DOM export path. |
| All Slides ZIP Export | Done | P0 | DOM export path with platform-prefixed filenames. |
| LinkedIn PDF Export | Planned | P1 | Format model allows `pdf`; exporter not implemented yet. |
| Konva Export | In Progress | P0 | Target next export migration. |
| AI Slide Rewrite | Planned | P1 | Route and UI not implemented. |
| LocalStorage Autosave | Future | P2 | No persistence yet. |
| Database Drafts | Future | P3 | Deferred. |


