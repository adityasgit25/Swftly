# Image Upload Spec

Spec version: v0.1
Last updated: 2026-05-11
Status: Active

---

## Goal

Users can upload their own local images and place them on any selected slide.

## Accepted File Types

- `image/png`
- `image/jpeg`
- `image/webp`

## Rejected File Types

- SVG
- GIF
- HEIC
- non-image files

## Limits

- Maximum file size: 5 MB.
- Maximum images per slide: 3.
- Compression target: max 1600px on the longest side where possible.
- Storage format: base64 data URL.

## Slide Image Model

```ts
type SlideImage = {
  id: string;
  src: string;
  name?: string;
  mimeType?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  borderRadius: number;
  fit: "cover" | "contain" | "stretch";
  zIndex: number;
  locked?: boolean;
};
```

## Default Placement

```ts
{
  x: 140,
  y: 300,
  width: 800,
  height: 500,
  rotation: 0,
  opacity: 1,
  borderRadius: 32,
  fit: "cover",
  zIndex: 10
}
```

## Current Implementation

- File picker lives in `ImageUploadButton`.
- Images are added to `slide.images`.
- Konva renders and transforms uploaded images on the selected slide.
- DOM `SlideCard` renders uploaded images for thumbnails and current export.

## Known Tradeoff

Base64 is simple and export-friendly, but it increases memory use. Later drafts should move uploaded files to object storage.



