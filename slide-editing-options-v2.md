# slide-editing-options-v2.md

# Slide Editing Options for Instagram Carousel Generator

## 1. Goal

Build a focused slide editor that lets users polish AI-generated Instagram carousel slides.

The editor should support:

- text editing
- slide type changes
- layout changes
- design/theme controls
- local image upload
- free image placement on slides
- image drag, resize, delete, and layering
- caption and hashtag editing
- export-ready PNG output

The product should feel like:

> AI generates the carousel. The user quickly customizes it.

---

## 2. Editing Philosophy

Do not build a full Canva clone in the MVP.

Use structured controls for most editing, but allow uploaded images to be freely positioned because users often want to place their own photos, screenshots, product images, or graphics exactly where they want.

MVP editing model:

```txt
Structured text/design editing
+ free uploaded-image placement
```

Avoid making every text box, shape, and element freely draggable in the first version.

---

## 3. Core Slide Editing Options

## 3.1 Text Editing

Each slide should allow editing:

```ts
headline: string;
body: string;
visualCue: string;
```

Recommended character limits:

```ts
headline: 80;
body: 220;
visualCue: 100;
```

Show warnings instead of hard blocking.

Example warning:

```txt
This slide may be too text-heavy for Instagram. Try shortening the body.
```

Fields in the editor:

- headline input
- body textarea
- visual cue input
- character count
- readability warning

---

## 3.2 Slide Type Editing

Supported slide types:

```ts
type SlideType =
  | "hook"
  | "problem"
  | "insight"
  | "steps"
  | "example"
  | "quote"
  | "stat"
  | "summary"
  | "cta";
```

Changing the slide type should update:

- type label
- default layout suggestion
- visual treatment
- AI rewrite context

Example:

- `quote` slide should use larger centered text
- `steps` slide should use numbered/checklist formatting
- `cta` slide should use strong final call-to-action styling

---

## 3.3 Layout Options

Use controlled layout presets.

```ts
type SlideLayout =
  | "centered"
  | "split"
  | "top-heavy"
  | "big-number"
  | "quote"
  | "checklist"
  | "stat-highlight"
  | "before-after"
  | "image-focus"
  | "text-over-image"
  | "cta";
```

Layout dropdown:

```txt
Centered
Split
Top Heavy
Big Number
Quote
Checklist
Stat Highlight
Before / After
Image Focus
Text Over Image
CTA
```

Important:

Uploaded images can move freely, but text layout should remain controlled in MVP.

---

## 3.4 Global Theme Controls

Global style presets:

```ts
type CarouselStyle =
  | "minimal"
  | "bold"
  | "creator"
  | "startup"
  | "luxury";
```

Theme controls:

- style preset
- color palette
- font preset
- background type
- text size

Recommended color palettes:

```ts
type ColorPalette =
  | "midnight"
  | "cream"
  | "electric"
  | "forest"
  | "rose"
  | "mono"
  | "sunset";
```

Recommended font presets:

```ts
type FontPreset =
  | "inter"
  | "space-grotesk"
  | "playfair"
  | "poppins"
  | "dm-sans";
```

Recommended background types:

```ts
type BackgroundType =
  | "solid"
  | "gradient"
  | "grid"
  | "noise"
  | "blob"
  | "minimal-pattern";
```

---

# 4. Required Feature: Local Image Upload

## 4.1 Feature Summary

Users must be able to upload their own images from their local system and place them on any slide.

Use cases:

- creator photo
- product screenshot
- app screenshot
- chart image
- brand logo
- personal image
- meme/reference image
- background image

---

## 4.2 Required Image Actions

For each selected slide, user should be able to:

- upload image from local computer
- add image to selected slide
- drag image anywhere inside the slide
- resize image
- delete image
- duplicate image
- bring image forward
- send image backward
- bring image to front
- send image to back
- place image behind text
- place image above text
- adjust opacity
- adjust border radius
- choose fit mode:
  - cover
  - contain
  - stretch
- reset image position

Optional but useful:

- rotate image
- lock/unlock image
- crop image
- replace image

---

## 4.3 MVP Image Editing Scope

Build image editing in this order:

1. Upload image to selected slide.
2. Render image inside selected slide.
3. Drag image anywhere inside the slide.
4. Resize image with handles.
5. Delete image.
6. Export slide with image included.
7. Add layer controls.
8. Add opacity and border radius.
9. Add rotation later.

This keeps the first implementation achievable.

---

## 4.4 No-Database Behavior

Since the MVP has no database:

- uploaded images are stored only in the browser session
- refreshing the page can remove uploaded images
- this is acceptable for MVP
- later, images can be stored in database/object storage

Show small UI copy:

```txt
Uploaded images are stored only in this browser session.
```

---

## 4.5 Image File Validation

Accept:

```txt
image/png
image/jpeg
image/webp
```

Reject for MVP:

- SVG
- GIF
- HEIC
- files above size limit

Recommended limits:

```txt
Maximum file size: 5 MB
Maximum images per slide: 3
```

Optional compression:

- max width: 1600px
- max height: 1600px
- quality: 0.85

---

## 4.6 Image Storage Format

Recommended MVP approach:

Use Base64 data URLs.

Why:

- reliable for export
- easy to store in React state
- works without backend upload
- works without database

Tradeoff:

- uses more memory than object URLs

Alternative:

Use `URL.createObjectURL(file)` for better memory usage, but it is less persistent and can be more fragile during export.

Recommended decision:

```txt
Use Base64 data URLs for MVP.
Compress large images before storing.
```

---

## 4.7 Image Positioning Model

Use a virtual slide coordinate system.

```ts
const SLIDE_WIDTH = 1080;
const SLIDE_HEIGHT = 1350;
```

Store image position relative to that coordinate system.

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

Default uploaded image placement:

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

Why this matters:

- preview can scale responsively
- export remains accurate
- image position is stable across screen sizes

---

## 4.8 Recommended Library

Because users need to place images wherever they want, use:

```bash
npm install konva react-konva use-image
```

Recommended library:

```txt
react-konva
```

Why:

- supports draggable images
- supports resize/transform handles
- supports layers
- supports canvas export
- easier than manually building drag/resize logic

Alternative:

```bash
npm install react-moveable
```

But `react-moveable` is DOM-based and export can be trickier.

Recommendation:

```txt
Use react-konva for the editable slide canvas.
```

Implementation decision:

```txt
Use react-konva for the selected-slide editing canvas now.
Keep the existing DOM SlideCard renderer for thumbnails and current PNG/ZIP export
until the whole export pipeline is intentionally migrated to stage.toDataURL.
```

Installed packages:

```bash
npm install konva react-konva use-image
```

Current MVP architecture:

- `EditableSlideCanvas` renders the selected slide with `Stage`, `Layer`, `Image`, `Text`, and `Transformer`.
- Uploaded images are selected, dragged, resized, and rotated through Konva.
- Slide text still uses structured side-panel controls, not freeform text dragging.
- Uploaded-image positions still use the 1080 x 1350 virtual coordinate system.
- Thumbnails and current exports still use the DOM `SlideCard` renderer from the same slide data.
- A later export pass can replace DOM export with `stage.toDataURL({ pixelRatio: 2 })`.

---

## 4.9 Image Layering

Layer order:

```txt
background
decorative elements
uploaded images
text
foreground accents
```

Users should be able to move images:

- behind text
- above text
- forward
- backward
- front
- back

Implementation:

```ts
zIndex: number;
```

Sort images by `zIndex` before rendering.

---

## 4.10 Image Controls Panel

When an image is selected, show image controls.

Required controls:

```txt
Delete
Duplicate
Bring Forward
Send Backward
Bring to Front
Send to Back
Reset Position
```

Recommended controls:

```txt
Opacity slider
Border radius slider
Fit mode dropdown
Rotation slider
Lock/unlock
```

Example UI:

```txt
Image Controls
[Delete] [Duplicate]
Layer: [Back] [Forward]
Fit: [Cover v]
Opacity: 85%
Radius: 24px
Rotation: 0°
```

---

# 5. AI Rewrite Options

Per-slide AI actions:

- Make shorter
- Make punchier
- Make more viral
- Make more professional
- Make more emotional
- Make easier to understand
- Generate 3 alternatives
- Improve hook
- Improve CTA

Suggested API route:

```txt
POST /api/rewrite-slide
```

Request:

```ts
{
  slide: CarouselSlide;
  fullCarouselContext?: CarouselResponse;
  action:
    | "shorten"
    | "punchier"
    | "more_viral"
    | "professional"
    | "emotional"
    | "simplify"
    | "alternatives"
    | "improve_hook"
    | "improve_cta";
}
```

Important:

AI rewrite should not remove or modify uploaded images unless the user explicitly asks.

---

# 6. Slide Management

Required actions:

- add slide
- duplicate slide
- delete slide
- move slide left/up
- move slide right/down
- reset slide to AI-generated version
- select slide

Recommended constraints:

```txt
Minimum slides: 3
Maximum slides: 12
Default slides: 7
```

When slides are reordered:

- update `slideNumber`
- keep uploaded images attached to their slide

---

# 7. Caption and Hashtag Editing

Editable fields:

```ts
caption: string;
hashtags: string[];
```

UI:

- caption textarea
- hashtag chips
- add hashtag
- remove hashtag
- copy caption button

Optional AI actions:

- make caption shorter
- make caption more engaging
- add CTA
- generate new hashtags

---

# 8. Export Requirements

Export controls:

- download selected slide as PNG
- download all slides as ZIP
- copy caption
- export uploaded images exactly as placed

Export size:

```txt
1080 x 1350 px
```

Optional high-quality export:

```txt
2160 x 2700 px
```

If using Konva:

```ts
stage.toDataURL({
  pixelRatio: 2
});
```

The exported PNG must include:

- background
- text
- design elements
- uploaded images
- image positions
- image sizes
- image layers
- image opacity/radius/rotation

File naming:

```txt
carousel-slide-01.png
carousel-slide-02.png
carousel-slide-03.png
```

---

# 9. Updated Data Model

```ts
export type SlideType =
  | "hook"
  | "problem"
  | "insight"
  | "steps"
  | "example"
  | "quote"
  | "stat"
  | "summary"
  | "cta";

export type SlideLayout =
  | "centered"
  | "split"
  | "top-heavy"
  | "big-number"
  | "quote"
  | "checklist"
  | "stat-highlight"
  | "before-after"
  | "image-focus"
  | "text-over-image"
  | "cta";

export type CarouselStyle =
  | "minimal"
  | "bold"
  | "creator"
  | "startup"
  | "luxury";

export type ColorPalette =
  | "midnight"
  | "cream"
  | "electric"
  | "forest"
  | "rose"
  | "mono"
  | "sunset";

export type FontPreset =
  | "inter"
  | "space-grotesk"
  | "playfair"
  | "poppins"
  | "dm-sans";

export type BackgroundType =
  | "solid"
  | "gradient"
  | "grid"
  | "noise"
  | "blob"
  | "minimal-pattern";

export type VisualElement =
  | "none"
  | "number-badge"
  | "quote-mark"
  | "arrow"
  | "checkmarks"
  | "warning"
  | "sparkle"
  | "circle-highlight"
  | "underline"
  | "divider";

export type ImageFitMode = "cover" | "contain" | "stretch";

export type SlideImage = {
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
  fit: ImageFitMode;
  zIndex: number;
  locked?: boolean;
};

export type CarouselSlide = {
  id: string;
  slideNumber: number;
  type: SlideType;
  headline: string;
  body: string;
  visualCue: string;
  speakerNotes?: string;

  layout: SlideLayout;
  visualElement: VisualElement;
  images: SlideImage[];

  original?: {
    headline: string;
    body: string;
    visualCue: string;
    images?: SlideImage[];
  };
};

export type CarouselTheme = {
  style: CarouselStyle;
  palette: ColorPalette;
  font: FontPreset;
  background: BackgroundType;
  textSize: "small" | "medium" | "large";
};

export type CarouselResponse = {
  title: string;
  caption: string;
  hashtags: string[];
  theme: CarouselTheme;
  slides: CarouselSlide[];
};
```

---

# 10. Component Plan

## 10.1 `EditableSlideCanvas`

Required for free image placement.

```ts
type EditableSlideCanvasProps = {
  slide: CarouselSlide;
  theme: CarouselTheme;
  selectedImageId?: string | null;
  onSelectImage: (imageId: string | null) => void;
  onChangeSlide: (slide: CarouselSlide) => void;
};
```

Responsibilities:

- render slide background
- render uploaded images
- render text
- allow image selection
- allow image drag
- allow image resize
- allow image transform
- preserve 4:5 ratio
- export accurately

Current implementation:

- Implemented as `components/editor/EditableSlideCanvas.tsx`.
- Uses `ResizeObserver` to scale the 1080 x 1350 virtual canvas responsively.
- Uses Konva `Transformer` for resize/rotate handles.
- Supports image layering by rendering uploaded images below or above the text layer based on `zIndex`.
- Supports `cover`, `contain`, and `stretch` fit modes.
- Supports opacity, rotation, and border-radius clipping.
- Uses proxied AI images and uploaded base64 images as canvas image sources.

---

## 10.2 `ImageUploadButton`

```ts
type ImageUploadButtonProps = {
  onUpload: (image: SlideImage) => void;
};
```

Responsibilities:

- open local file picker
- validate file type
- validate file size
- convert image to Base64
- optionally compress image
- create default image object
- add image to selected slide

---

## 10.3 `ImageControlsPanel`

```ts
type ImageControlsPanelProps = {
  image: SlideImage;
  onChange: (image: SlideImage) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayerChange: (action: ImageLayerAction) => void;
};
```

Controls:

- delete
- duplicate
- bring forward
- send backward
- opacity
- border radius
- fit mode
- rotation
- lock/unlock

---

## 10.4 `SlideEditorPanel`

```ts
type SlideEditorPanelProps = {
  slide: CarouselSlide;
  selectedImageId?: string | null;
  onChange: (slide: CarouselSlide) => void;
  onRewrite: (action: RewriteAction) => Promise<void>;
  loadingRewrite?: boolean;
};
```

Contains:

- text fields
- slide type selector
- layout selector
- visual element selector
- AI action buttons

---

## 10.5 `CarouselThemePanel`

```ts
type CarouselThemePanelProps = {
  theme: CarouselTheme;
  onChange: (theme: CarouselTheme) => void;
};
```

Contains:

- style selector
- palette selector
- font selector
- background selector
- text size selector

---

## 10.6 `SlideThumbnailList`

```ts
type SlideThumbnailListProps = {
  slides: CarouselSlide[];
  selectedSlideId: string | null;
  onSelect: (slideId: string) => void;
  onDuplicate: (slideId: string) => void;
  onDelete: (slideId: string) => void;
  onMove: (slideId: string, direction: "left" | "right") => void;
};
```

---

## 10.7 `CaptionEditor`

```ts
type CaptionEditorProps = {
  caption: string;
  hashtags: string[];
  onCaptionChange: (caption: string) => void;
  onHashtagsChange: (hashtags: string[]) => void;
};
```

---

# 11. Editor UI Layout

## Desktop

```txt
-----------------------------------------------------------------
| Slide List | Editable Slide Canvas       | Editing Panel        |
|            |                             |                      |
| thumbnails | selected editable slide     | text fields          |
| reorder    | draggable uploaded images   | layout controls      |
|            | selectable image objects    | image controls       |
|            |                             | AI actions           |
-----------------------------------------------------------------
```

## Mobile

```txt
Slide Preview / Canvas
Slide Selector
Text Editing
Image Upload
Image Controls
Design Options
AI Actions
Export
```

---

# 12. MVP Priority

## Priority 1: Must Have

- edit headline
- edit body
- edit visual cue
- select slide
- upload image from local system
- add uploaded image to selected slide
- drag uploaded image anywhere inside slide
- resize uploaded image
- delete uploaded image
- export slide with uploaded image included
- reorder slides
- duplicate slide
- delete slide
- global style selector
- global color palette selector
- selected slide preview

## Priority 2: Should Have

- image layering controls
- image opacity control
- image border radius control
- image fit mode
- layout selector
- visual element selector
- caption editor
- hashtag editor
- copy caption
- reset slide to original
- character count warnings

## Priority 3: Nice to Have

- per-slide AI rewrite
- generate alternatives
- image rotation
- lock/unlock image
- custom colors
- font selector
- background selector
- add slide
- localStorage autosave

## Priority 4: Later

- full drag-and-drop editor for all elements
- advanced crop editor
- image background removal
- image filters
- AI image generation
- layers panel
- animations
- team collaboration
- database drafts
- brand kits
- direct Instagram publishing

---

# 13. Codex Implementation Checklist

- [x] Update shared carousel types.
- [x] Add `SlideImage` type.
- [x] Add `images: SlideImage[]` to every slide.
- [x] Ensure AI-generated slides default to `images: []`.
- [x] Update Zod schemas for images.
- [x] Install `konva`, `react-konva`, and `use-image`.
- [x] Build `EditableSlideCanvas`.
- [x] Render background, images, and text in canvas.
- [x] Add image selection state.
- [x] Add image drag behavior.
- [x] Add image resize behavior.
- [x] Add image delete behavior.
- [x] Add image duplicate behavior.
- [x] Add image layer ordering behavior.
- [x] Build `ImageUploadButton`.
- [x] Validate image file type.
- [x] Validate image file size.
- [x] Convert image to Base64 data URL.
- [x] Optionally compress large images.
- [x] Add uploaded image to selected slide.
- [x] Build `ImageControlsPanel`.
- [x] Ensure text remains visible and editable.
- [x] Ensure image placement is preserved during export through the DOM export renderer.
- [x] Ensure image placement is preserved during slide reorder.
- [x] Build `SlideEditorPanel`.
- [x] Build `CarouselThemePanel`.
- [x] Build `SlideThumbnailList`.
- [x] Build `CaptionEditor`.
- [x] Add selected slide state.
- [x] Add selected image state.
- [x] Add slide update handlers.
- [x] Add duplicate slide handler.
- [x] Add delete slide handler.
- [x] Add reorder slide handler.
- [x] Ensure slide numbers update after reorder/delete.
- [x] Ensure export uses updated slide state.
- [x] Add character count warning UI.
- [x] Add global theme state.
- [ ] Migrate selected/all-slide export from DOM `html-to-image` to Konva `stage.toDataURL`.
- [ ] Add `/api/rewrite-slide` route for AI actions.
- [ ] Reuse Gemini exponential retry helper for rewrite route.
- [ ] Test PNG export after text, layout, style, and image edits in browser.

---

# 14. Final MVP Decision

The editor should include:

```txt
Text editing
+ local image upload
+ drag/resize image placement
+ slide reordering
+ simple layout selector
+ simple theme controls
+ caption/hashtag editing
+ export
```

Only uploaded images should have free movement in the MVP.

Do not build a full freeform editor for every element yet.
