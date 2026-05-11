# Slide Editing Options

Spec version: v0.2
Last updated: 2026-05-11
Status: Active

---

## Current Implementation

The app supports structured slide editing plus freeform uploaded-image editing.

Implemented:

- edit headline
- edit body
- edit visual cue
- change slide type
- change layout preset
- change visual element
- replace AI-resolved image from image query
- change AI image placement
- change AI image focal point
- upload local images
- select uploaded images
- drag uploaded images on Konva canvas
- resize uploaded images on Konva canvas
- rotate uploaded images on Konva canvas
- duplicate uploaded images
- delete uploaded images
- change uploaded image layer order
- place uploaded images behind or above text
- lock/unlock uploaded images
- adjust uploaded image opacity
- adjust uploaded image border radius
- change uploaded image fit mode
- reset uploaded image position
- reset slide text/images to original generated state

## Architecture

- `components/editor/EditableSlideCanvas.tsx` is the selected-slide Konva canvas.
- `components/carousel/SlideCard.tsx` remains the DOM thumbnail/export renderer.
- `components/editor/SlideEditor.tsx` is the structured editor panel.
- `components/editor/ImageUploadButton.tsx` handles validation and base64 conversion.
- `components/editor/ImageControlsPanel.tsx` handles image operations.
- `components/editor/CarouselThemePanel.tsx` handles global theme controls.
- `components/editor/CaptionEditor.tsx` handles caption and hashtags.

## Open Work

- Move export to Konva.
- Add AI rewrite actions.
- Add localStorage autosave.
- Improve visual parity between Konva canvas and DOM export renderer.



