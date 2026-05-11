# Architecture Decisions

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## ADR-001: No Database In MVP

Status: Accepted
Date: 2026-05-11

### Context

The project needs rapid iteration and local testing before introducing persistence complexity.

### Decision

Do not add a database for MVP.

### Consequences

- Generated carousels reset on refresh.
- Uploaded images are browser-session only.
- Draft persistence is deferred.

---

## ADR-002: Use Base64 Data URLs For Uploaded Images

Status: Accepted
Date: 2026-05-11

### Context

Uploaded images need to render reliably in preview and export without backend storage.

### Decision

Store uploaded images as base64 data URLs in React state.

### Consequences

- Export is simpler.
- No backend upload is required.
- Memory use is higher than object URLs.

---

## ADR-003: Use Openverse With Same-Origin Image Proxy

Status: Accepted
Date: 2026-05-11

### Context

Slides need relevant images and reliable PNG export.

### Decision

Resolve image search intents through Openverse, then render remote images through `/api/image-proxy`.

### Consequences

- External images become same-origin for browser rendering/export.
- Image quality depends on Openverse results.
- Fallback queries are required for abstract AI prompts.

---

## ADR-004: Use Konva For Selected-Slide Uploaded Image Editing

Status: Accepted
Date: 2026-05-11

### Context

Uploaded images need drag, resize, rotate, and transform handles. Manual DOM pointer logic is possible but brittle.

### Decision

Use `konva`, `react-konva`, and `use-image` for the selected-slide editing canvas.

### Consequences

- Selected-slide editing has proper transform handles.
- DOM thumbnail/export rendering remains separate for now.
- Export should eventually move to Konva for one rendering path.

---

## ADR-005: Keep Markdown Specs As Source Of Truth

Status: Accepted
Date: 2026-05-11

### Context

AI-assisted development needs concise, current project context.

### Decision

Use `/specs` as the canonical markdown-first tracking system.

### Consequences

- Feature changes should update specs, changelog, feature status, decisions, and tasks.
- Root-level legacy docs should eventually be archived or redirected.

---

## ADR-006: Add Platform-Aware Carousel Modes

Status: Accepted
Date: 2026-05-11

### Context

The product started as an Instagram carousel generator, but users may also want to create professional document-style carousels for LinkedIn.

Each platform has different dimensions, text density, CTA style, pacing, and export expectations.

### Decision

Add platform modes for Instagram and LinkedIn.

The app uses platform presets to control dimensions, slide count limits, text density warnings, default tone/style, AI prompt guidance, and export naming.

### Consequences

- Rendering and export should read from `carousel.format` instead of assuming 1080 x 1350.
- Future platforms should be added through preset config first.
- LinkedIn PDF export remains planned, not part of this MVP pass.

---

## ADR-007: Use Object-Based Slide Elements

Status: Accepted
Date: 2026-05-11

### Context

The editor needs to support deleting AI-generated images, replacing visuals, editing text styles, and changing individual design objects.

A simple slide model with headline, body, visual cue, and image fields is not flexible enough for that workflow.

### Decision

Represent each generated slide as editable elements:

- text
- image
- shape
- decoration

Each element stores its own position, style, visibility, lock state, and layer order. Legacy slide fields remain temporarily for compatibility.

### Consequences

- The selected-slide Konva canvas can edit individual objects.
- DOM preview/export can render edited element state.
- A migration layer is required until the whole app fully speaks `elements[]`.

---

## ADR-008: Swftly Branding Direction

Status: Accepted
Date: 2026-05-11

### Context

The product needs a modern creator-first identity that feels AI-native, fast, and premium.

Generic "carousel generator" positioning makes the app feel like a utility rather than a creator workflow product.

### Decision

Use the brand name "Swftly" with the tagline:

"Turn ideas into swipe-worthy carousels."

Use a dark modern UI, purple-to-blue accent gradient, premium typography, minimal branding, and creator-focused language.

### Consequences

- Metadata, app shell copy, loading states, and empty states should use Swftly language.
- Shared UI primitives should use the Swftly color, radius, motion, and focus systems.
- Logo exploration and social launch assets remain future work.

---

## ADR-009: Swftly Display Name, App Mark, and Branded Dropdowns

Status: Accepted
Date: 2026-05-11

### Context

The app branding needed to feel more complete in-product, and native select menus looked dated when opened.

### Decision

Use "Swftly" as the production display name, add a shared app mark, reuse the same mark as the browser tab icon, show platform icons in the platform selector, and replace native select UI with a branded custom dropdown.

### Consequences

- Header branding, metadata, and the browser tab now share the same identity.
- Platform choices are more recognizable.
- Select menus can match the dark premium product surface instead of relying on browser-native option styling.
- Header chrome should feel integrated with the app canvas, using soft glass, gradients, and shadow instead of a full-width hard divider.


