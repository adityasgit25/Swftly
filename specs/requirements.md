# Product Requirements

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## Purpose

The Carousel Generator turns long-form source text into editable Instagram or LinkedIn carousel slides, then lets the user polish and export them.

## MVP Requirements

- Generate 3 to 12 carousel slides from source text.
- Let users choose Instagram or LinkedIn before generation.
- Let users choose supported platform dimension presets.
- Use Gemini for structured carousel generation.
- Use platform-aware prompt guidance for tone, text density, pacing, and CTA style.
- Resolve relevant AI-suggested images through Openverse and a same-origin image proxy.
- Render slides using the selected carousel format.
- Let users edit slide text, slide type, layout, visual element, AI image placement, and image focal point.
- Let users select AI-generated slide elements.
- Let users edit text element content, font, size, weight, color, alignment, and line height.
- Let users hide, delete, duplicate, lock, and reorder slide elements.
- Let users upload local PNG, JPEG, and WebP images.
- Let users replace AI image elements with local uploads while preserving position.
- Let users freely position uploaded images on the selected slide.
- Let users drag, resize, rotate, duplicate, delete, layer, lock, and style uploaded images.
- Let users edit global style, palette, font, background, and text size.
- Let users duplicate, delete, reorder, and select slides.
- Let users edit caption and hashtags.
- Export selected slide as PNG.
- Export all slides as ZIP with platform-prefixed filenames.
- Export should reflect deleted, hidden, restyled, and reordered slide elements.

## Constraints

- No database in MVP.
- Uploaded images are browser-session only.
- Uploaded images use base64 data URLs for export reliability.
- Maximum uploaded image size is 5 MB.
- Maximum uploaded images per slide is 3.
- AI image fetching must use the same-origin proxy.
- API secrets must remain server-side.

## Non-Goals For MVP

- Full freeform Canva-style text editing.
- Database-backed drafts.
- Brand kit management.
- Direct social publishing.
- LinkedIn PDF document export.
- Team collaboration.
- Advanced crop/filter tools.
- AI image generation.


