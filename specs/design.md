# Design Spec

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## Product Shape

The app should feel like a focused creation workspace:

- Left column: generation form and editing controls.
- Main area: selected editable slide and slide thumbnails.
- Bottom/main panel: export controls.
- Caption/hashtag editing stays close to slide editing controls.

## Editing Model

Use structured controls for text, slide type, layout, and theme.

Use freeform canvas controls only for uploaded images.

Generated slide content is migrated into object-based `elements[]` so important AI-generated text, images, shapes, and decorations can be selected and changed individually.

## Slide Rendering

- Slides use the active `CarouselFormat` dimensions.
- Preview preserves the selected aspect ratio.
- Uploaded image coordinates are stored in active format units.
- Element coordinates are stored in active format units.
- Selected slide editing uses Konva.
- Thumbnails and current export still use the DOM `SlideCard` renderer.
- Legacy slide text/layout positions are scaled from the original 1080 x 1350 design system into the selected format.

## Konva Editing Canvas

`EditableSlideCanvas` is responsible for:

- responsive scaling of the active canvas
- active format width and height
- background rendering
- AI image rendering
- uploaded image rendering
- text rendering
- image selection
- image drag
- image resize
- image rotation
- image layer ordering
- text element styling
- element visibility, lock state, deletion, duplication, and layer ordering
- keeping uploaded-image data synchronized with React state

## Export

Current export path:

- DOM `SlideCard`
- `html-to-image`
- `JSZip`
- platform-prefixed PNG and ZIP filenames

Target export path:

- Konva stage export with `stage.toDataURL({ pixelRatio: 2 })`
- shared renderer or export-only canvas for all slides

## UI Notes

- Avoid a landing page; the app is the first screen.
- Use dense, work-focused layouts.
- Keep controls predictable and compact.
- Keep cards for panels and repeated thumbnails only.
- Keep text readable over image backgrounds.


