# editable-ai-slide-elements-and-text-styling.md

# Editable AI Slide Elements and Text Styling Spec

Spec version: v1.0
Last updated: 2026-05-11
Status: MVP implemented, manual export smoke tests pending

---

# 1. Goal

Upgrade the existing carousel editor so AI-generated slides are not treated as fixed/static designs.

Instead, each AI-generated slide should become a collection of editable elements.

Users should be able to:

- edit existing AI-generated slide text
- change text font, color, size, weight, alignment, and style
- remove AI-generated images
- remove AI-generated decorations
- remove AI-generated shapes
- replace AI-generated images with their own uploaded images
- select existing slide elements
- hide/delete/reorder elements
- export the edited slide accurately

The goal is:

```txt
AI generates the first draft.
User controls and edits every important part.
```

---

# 2. Product Direction

Move toward an object-based slide editor.

Do not treat slides as:

```ts
{
  headline: string;
  body: string;
  image: string;
}
```

Instead, treat slides as:

```ts
{
  elements: SlideElement[];
}
```

This allows AI-generated text, images, shapes, and decorations to be edited, removed, styled, and exported properly.

---

# 3. Technical Recommendation

Use `react-konva` for editable canvas behavior.

Install if not already installed:

```bash
npm install konva react-konva use-image
```

Use it for:

- draggable images
- selectable elements
- resizable objects
- layered objects
- canvas export
- visual editor controls

---

# 4. MVP Editing Scope

## Must Support

- Select AI-generated text element
- Edit text content
- Change font family
- Change font size
- Change font weight
- Change font color
- Change text alignment
- Change line height
- Delete text element if allowed
- Select AI-generated image
- Delete AI-generated image
- Replace AI-generated image with uploaded image
- Move image
- Resize image
- Change image opacity
- Change image border radius
- Reorder image layer
- Delete AI-generated decoration/shape
- Toggle element visibility
- Export slide after edits

## Should Support

- Text background highlight
- Text shadow
- Letter spacing
- Text transform
- Duplicate element
- Lock/unlock element
- Bring forward/send backward
- Reset element to original AI version

## Later

- Full direct canvas text editing
- Multi-select
- Grouping elements
- Advanced crop editor
- Image filters
- AI visual regeneration
- Brand kit typography
- Font uploads

---

# 5. Data Model

Create:

```txt
types/slide-elements.ts
```

## 5.1 Base Element

```ts
export type SlideElementType =
  | "text"
  | "image"
  | "shape"
  | "decoration";

export type ElementSource =
  | "ai"
  | "user"
  | "system";

export type BaseSlideElement = {
  id: string;
  type: SlideElementType;
  source: ElementSource;

  x: number;
  y: number;
  width: number;
  height: number;

  rotation: number;
  opacity: number;
  zIndex: number;

  visible: boolean;
  locked: boolean;

  name?: string;
};
```

---

## 5.2 Text Element

```ts
export type TextRole =
  | "headline"
  | "body"
  | "cta"
  | "caption"
  | "label"
  | "badge"
  | "quote";

export type TextAlign = "left" | "center" | "right";

export type TextTransform =
  | "none"
  | "uppercase"
  | "lowercase"
  | "titlecase";

export type FontPreset =
  | "inter"
  | "poppins"
  | "dm-sans"
  | "space-grotesk"
  | "playfair"
  | "montserrat"
  | "manrope";

export type TextElement = BaseSlideElement & {
  type: "text";
  role: TextRole;
  content: string;

  style: {
    fontFamily: FontPreset;
    fontSize: number;
    fontWeight: 400 | 500 | 600 | 700 | 800 | 900;
    color: string;
    align: TextAlign;
    lineHeight: number;
    letterSpacing: number;
    textTransform: TextTransform;

    backgroundColor?: string;
    backgroundOpacity?: number;
    borderRadius?: number;

    shadow?: {
      enabled: boolean;
      color: string;
      blur: number;
      offsetX: number;
      offsetY: number;
      opacity: number;
    };
  };
};
```

---

## 5.3 Image Element

```ts
export type ImageFitMode = "cover" | "contain" | "stretch";

export type ImageElement = BaseSlideElement & {
  type: "image";
  src: string;
  alt?: string;
  mimeType?: string;
  fit: ImageFitMode;
  borderRadius: number;
  aiPrompt?: string;
};
```

If `source === "ai"`, the user can remove it or replace it.

If `source === "user"`, it came from local upload.

---

## 5.4 Shape Element

```ts
export type ShapeKind =
  | "rect"
  | "circle"
  | "line"
  | "blob"
  | "highlight"
  | "divider";

export type ShapeElement = BaseSlideElement & {
  type: "shape";
  shape: ShapeKind;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
};
```

---

## 5.5 Decoration Element

```ts
export type DecorationKind =
  | "arrow"
  | "sparkle"
  | "quote-mark"
  | "underline"
  | "circle-highlight"
  | "checkmark"
  | "warning"
  | "badge";

export type DecorationElement = BaseSlideElement & {
  type: "decoration";
  decoration: DecorationKind;
  color: string;
  strokeWidth?: number;
};
```

---

## 5.6 Union Type

```ts
export type SlideElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | DecorationElement;
```

---

## 5.7 Updated Carousel Slide Model

```ts
export type CarouselSlide = {
  id: string;
  slideNumber: number;
  type: SlideType;
  layout: SlideLayout;

  elements: SlideElement[];

  speakerNotes?: string;

  original?: {
    elements: SlideElement[];
  };
};
```

Important:

Keep backward compatibility temporarily if the existing project still has:

```ts
headline
body
visualCue
images
```

Add migration helpers.

---

# 6. Migration From Current Slide Model

Create:

```txt
lib/slide-migrations.ts
```

Add:

```ts
export function migrateSlideToElements(slide: LegacyCarouselSlide): CarouselSlide
export function migrateCarouselToElements(carousel: LegacyCarouselResponse): CarouselResponse
```

Mapping:

```txt
headline â†’ TextElement with role "headline"
body â†’ TextElement with role "body"
visualCue â†’ TextElement with role "label" or DecorationElement
images[] â†’ ImageElement[]
visualElement â†’ DecorationElement
```

This allows existing generated slides to keep working.

---

# 7. AI Output Strategy

Gemini should not return a final flattened image.

Gemini should return editable JSON or content plus visual suggestions.

## Preferred AI Output

```ts
type GeminiSlideOutput = {
  id: string;
  slideNumber: number;
  type: SlideType;
  layout: SlideLayout;
  elements: SlideElement[];
};
```

## Safer MVP Output

Gemini returns:

```ts
{
  headline: string;
  body: string;
  visualCue: string;
  suggestedVisuals: {
    kind: "image" | "shape" | "decoration";
    description: string;
  }[];
}
```

Then the app converts those suggestions into deterministic elements.

Recommended MVP:

```txt
Let Gemini generate content and visual suggestions.
Let app layout engine create actual editable elements.
```

This avoids broken AI-generated coordinates.

---

# 8. Text Styling Controls

When selected element type is `text`, show:

- content textarea
- font family
- font size
- font weight
- color picker
- alignment
- line height
- delete element
- duplicate element
- bring forward
- send backward
- reset style

---

## 8.1 Font Family

Use curated fonts only:

```ts
export const FONT_PRESETS = [
  { id: "inter", label: "Inter", cssFamily: "Inter, sans-serif" },
  { id: "poppins", label: "Poppins", cssFamily: "Poppins, sans-serif" },
  { id: "dm-sans", label: "DM Sans", cssFamily: "DM Sans, sans-serif" },
  { id: "space-grotesk", label: "Space Grotesk", cssFamily: "Space Grotesk, sans-serif" },
  { id: "playfair", label: "Playfair Display", cssFamily: "Playfair Display, serif" },
  { id: "montserrat", label: "Montserrat", cssFamily: "Montserrat, sans-serif" },
  { id: "manrope", label: "Manrope", cssFamily: "Manrope, sans-serif" }
] as const;
```

---

## 8.2 Font Size

Recommended presets:

```ts
const FONT_SIZE_PRESETS = {
  small: 36,
  medium: 48,
  large: 64,
  xl: 82,
  "2xl": 104
};
```

Also allow manual number input.

---

## 8.3 Font Weight

Supported values:

```ts
400
500
600
700
800
900
```

UI labels:

```txt
Regular
Medium
Semibold
Bold
Extra Bold
Black
```

---

## 8.4 Font Color

Use:

- color picker
- hex input
- theme color shortcuts

Theme shortcuts:

```txt
Background
Foreground
Muted
Accent
White
Black
```

---

## 8.5 Alignment

```ts
type TextAlign = "left" | "center" | "right";
```

---

## 8.6 Line Height

Range:

```txt
0.9 to 2.0
```

Defaults:

```txt
Headline: 1.1
Body: 1.35
```

---

## 8.7 Letter Spacing

Range:

```txt
-2 to 8
```

Default:

```txt
0
```

---

## 8.8 Text Transform

Options:

```txt
None
Uppercase
Lowercase
Title Case
```

---

## 8.9 Text Shadow

Default shadow:

```ts
{
  enabled: true,
  color: "#000000",
  blur: 12,
  offsetX: 0,
  offsetY: 4,
  opacity: 0.35
}
```

---

## 8.10 Text Background Highlight

Controls:

- enable background
- background color
- background opacity
- border radius

For MVP, apply background to whole text box.

---

# 9. Element Selection UX

Use contextual editing.

```txt
Text element â†’ show text controls
Image element â†’ show image controls
Shape element â†’ show shape controls
Decoration element â†’ show decoration controls
No element â†’ show slide/global controls
```

---

# 10. Layers Panel

Add a simple layers panel.

Example:

```txt
Slide Elements

[eye] Headline
[eye] Body
[eye] AI Image
[eye] Arrow Accent
[eye] Background Shape
```

Each element should support:

- select
- hide/show
- delete
- duplicate
- move up
- move down
- lock/unlock

Clearly label AI-generated elements:

```txt
AI Image
AI Decoration
AI Shape
```

---

# 11. Removing AI-Generated Images and Elements

User should be able to remove any AI-generated visual element.

For selected AI image:

```txt
Delete AI Image
Replace Image
Hide Image
```

For selected AI decoration:

```txt
Delete Decoration
Hide Decoration
Change Color
```

For selected AI shape:

```txt
Delete Shape
Hide Shape
Change Color
```

Deleted elements should be removed from `slide.elements`.

Hidden elements should remain in state but not render/export.

---

# 12. Replace AI Image With User Image

Workflow:

```txt
Select AI image
Click Replace
Choose image from local system
New image replaces old src
Position and size are preserved
source changes from "ai" to "user"
```

Function:

```ts
function replaceImageElement(
  slide: CarouselSlide,
  elementId: string,
  file: File
): Promise<CarouselSlide>
```

Do not reset position when replacing image.

---

# 13. Element Controls by Type

## Text Controls

- edit content
- font family
- font size
- font weight
- font color
- alignment
- line height
- letter spacing
- text transform
- text shadow
- background highlight
- duplicate
- delete
- layer controls
- lock/unlock

## Image Controls

- replace image
- delete image
- opacity
- border radius
- fit mode
- bring forward
- send backward
- duplicate
- lock/unlock

## Shape Controls

- fill color
- stroke color
- opacity
- border radius
- delete
- duplicate
- layer controls
- lock/unlock

## Decoration Controls

- color
- opacity
- rotation
- delete
- duplicate
- layer controls
- lock/unlock

---

# 14. Component Plan

## 14.1 EditableSlideCanvas

```ts
type EditableSlideCanvasProps = {
  slide: CarouselSlide;
  format: CarouselFormat;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onChangeSlide: (slide: CarouselSlide) => void;
};
```

Responsibilities:

- render slide elements
- allow element selection
- allow dragging unlocked elements
- allow resizing image/shape/text boxes
- show transformer for selected element
- preserve aspect ratio and export size

---

## 14.2 SlideElementRenderer

```ts
type SlideElementRendererProps = {
  element: SlideElement;
  selected: boolean;
  onSelect: () => void;
  onChange: (element: SlideElement) => void;
};
```

---

## 14.3 TextElementRenderer

Use Konva `Text`.

Apply:

- font family
- font size
- font weight
- fill color
- align
- line height
- letter spacing
- opacity
- rotation
- width and height

Important:

When resizing text with Transformer, reset `scaleX` and `scaleY`, then update width/height. Do not accidentally scale font size unless intended.

---

## 14.4 ImageElementRenderer

Use Konva `Image` and `use-image`.

Responsibilities:

- render AI/user image
- support drag
- support resize
- support opacity
- support border radius where possible
- preserve position

---

## 14.5 ShapeElementRenderer

Render:

- Rect
- Circle
- Line
- custom blob later

---

## 14.6 DecorationElementRenderer

Render decorations with Konva primitives.

Examples:

- arrow using Line
- underline using Line
- quote mark using Text
- sparkle using Star or custom group
- badge using Rect + Text

---

## 14.7 ElementToolbar

```ts
type ElementToolbarProps = {
  element: SlideElement | null;
  onChange: (element: SlideElement) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayerAction: (action: LayerAction) => void;
};
```

---

## 14.8 TextStylePanel

```ts
type TextStylePanelProps = {
  element: TextElement;
  onChange: (element: TextElement) => void;
};
```

---

## 14.9 LayersPanel

```ts
type LayersPanelProps = {
  elements: SlideElement[];
  selectedElementId: string | null;
  onSelect: (id: string) => void;
  onToggleVisible: (id: string) => void;
  onToggleLocked: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
};
```

---

# 15. State Management

```ts
const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
```

When changing slide:

```ts
setSelectedElementId(null);
```

When deleting selected element:

```ts
setSelectedElementId(null);
```

---

# 16. Layering Rules

Use `zIndex`.

Render:

```ts
const visibleElements = slide.elements
  .filter((element) => element.visible)
  .sort((a, b) => a.zIndex - b.zIndex);
```

Layer actions:

```ts
type LayerAction =
  | "bring-forward"
  | "send-backward"
  | "bring-to-front"
  | "send-to-back";
```

Add helper:

```ts
function normalizeZIndexes(elements: SlideElement[]): SlideElement[]
```

---

# 17. Font Loading

Before export, ensure fonts are loaded.

Use `next/font/google` where possible.

Recommended fonts:

```ts
import {
  Inter,
  Poppins,
  DM_Sans,
  Space_Grotesk,
  Playfair_Display,
  Montserrat,
  Manrope
} from "next/font/google";
```

Before export:

```ts
await document.fonts.ready;
```

This prevents exported PNGs from using fallback fonts.

---

# 18. Export Requirements

Export must include:

- edited text content
- updated font family
- updated font size
- updated font color
- updated text alignment
- hidden/deleted AI elements removed
- replaced images
- current layer order
- current opacity and rotations

If using Konva:

```ts
const dataUrl = stage.toDataURL({
  pixelRatio: 2
});
```

---

# 19. AI Rewrite Compatibility

AI text rewrite should only update selected text content unless user chooses full slide rewrite.

Rules:

- do not remove existing elements
- do not remove images
- do not reset text style
- only update `content` for relevant text elements
- preserve font styling

Example:

```ts
function applyTextRewrite(element: TextElement, newContent: string): TextElement {
  return {
    ...element,
    content: newContent
  };
}
```

---

# 20. Prompt Update

When generating slides, ask Gemini for content and visual suggestions, not final images.

Prompt instruction:

```txt
Return editable slide content and visual element suggestions.
Do not describe a flattened final image.
Each slide should be editable as separate text, image, shape, and decoration elements.
```

If Gemini returns suggested AI image:

```json
{
  "type": "image",
  "source": "ai",
  "aiPrompt": "Abstract illustration of..."
}
```

For MVP, render this as a placeholder image card or decorative shape until actual AI image generation is added.

---

# 21. Backward Compatibility

Add compatibility helpers:

```ts
isLegacySlide(slide)
migrateSlideToElements(slide)
migrateCarouselToElements(carousel)
```

Run migration after AI response validation and before storing carousel state.

---

# 22. MVP Priority

## Priority 1: Must Have

- Create unified `SlideElement` types
- Add migration from legacy slide to elements
- Render text elements
- Render image elements
- Render shape/decoration elements
- Select elements
- Delete AI image
- Delete AI decoration/shape
- Replace AI image with local upload
- Add text style panel
- Change font family
- Change font size
- Change font weight
- Change font color
- Change text alignment
- Export edited slide correctly

## Priority 2: Should Have

- Layers panel
- Hide/show element
- Lock/unlock element
- Bring forward/send backward
- Text line height
- Text shadow
- Text background highlight
- Duplicate element
- Reset element to original

## Priority 3: Nice To Have

- Direct canvas text editing
- Multi-select
- Group elements
- AI regenerate visual only
- AI regenerate background only
- Contrast checker
- Brand typography presets
- Custom font upload

---

# 23. Codex Implementation Checklist

- [x] Create `types/slide-elements.ts`.
- [x] Add `SlideElement` union type.
- [x] Add `TextElement`.
- [x] Add `ImageElement`.
- [x] Add `ShapeElement`.
- [x] Add `DecorationElement`.
- [x] Update `CarouselSlide` to include `elements`.
- [x] Keep legacy fields temporarily if needed.
- [x] Create `lib/slide-migrations.ts`.
- [x] Implement `migrateSlideToElements`.
- [x] Implement `migrateCarouselToElements`.
- [x] Update Gemini response handling to migrate slides to elements.
- [x] Create `components/editor/EditableSlideCanvas.tsx`.
- [x] Create `components/editor/SlideElementRenderer.tsx`.
- [x] Create `components/editor/TextElementRenderer.tsx`.
- [x] Create `components/editor/ImageElementRenderer.tsx`.
- [x] Create `components/editor/ShapeElementRenderer.tsx`.
- [x] Create `components/editor/DecorationElementRenderer.tsx`.
- [x] Add selected element state.
- [x] Add element selection on canvas click.
- [x] Add element drag support.
- [x] Add Konva Transformer for selected element.
- [x] Add delete selected element action.
- [x] Add duplicate selected element action.
- [x] Add hide/show element action.
- [x] Add lock/unlock element action.
- [x] Add layer ordering helpers.
- [x] Create `components/editor/ElementToolbar.tsx`.
- [x] Create `components/editor/TextStylePanel.tsx`.
- [x] Add font family selector.
- [x] Add font size control.
- [x] Add font weight control.
- [x] Add font color picker.
- [x] Add text alignment buttons.
- [x] Add line height control.
- [x] Add optional letter spacing control.
- [x] Add optional text transform control.
- [x] Add optional text shadow control.
- [ ] Add optional text background control.
- [x] Create `components/editor/LayersPanel.tsx`.
- [x] Add replace image action.
- [x] Preserve image position when replacing image.
- [x] Ensure AI image can be removed.
- [x] Ensure AI decorations can be removed.
- [x] Ensure deleted/hidden elements are not exported.
- [x] Ensure fonts load before export.
- [x] Update export code to use current canvas state.
- [~] Test editing headline font/color.
- [~] Test deleting AI image.
- [~] Test replacing AI image with uploaded image.
- [~] Test deleting AI decoration.
- [~] Test layer ordering.
- [~] Test PNG export after all edits.
- [x] Update `specs/changelog.md`.
- [x] Update `specs/feature-status.md`.
- [x] Update `specs/tasks.md`.
- [x] Add decision log entry for object-based slide elements.

---

# 24. Decision Log Entry To Add

Add this to `specs/decisions.md`:

```md
# ADR-003: Use Object-Based Slide Elements

Status: Accepted
Date: 2026-05-11

## Context

The editor needs to support deleting AI-generated images, replacing visuals, editing text styles, and changing individual design objects.

A simple slide model with headline/body/image fields is not flexible enough.

## Decision

Represent each slide as a list of editable elements:

- text
- image
- shape
- decoration

Each element stores its own position, style, visibility, lock state, and layer order.

## Consequences

The editor becomes more flexible and future-proof.

The rendering system becomes more complex.

A migration layer is needed for legacy slide data.
```

---

# 25. Changelog Entry To Add

Add this to `specs/changelog.md`:

```md
## 2026-05-11

### Added
- Added object-based slide element model.
- Added editable AI-generated elements.
- Added text styling controls for font, color, size, weight, alignment, and line height.
- Added support for removing AI-generated images and decorations.
- Added support for replacing AI-generated images with uploaded images.

### Changed
- Slides should now render from `elements[]` instead of only headline/body fields.
- Export must use the current editable element state.

### Planned
- Direct canvas text editing.
- AI visual-only regeneration.
- Contrast checker.
```

---

# 26. Final Recommendation

Build this as the foundation of the editor.

The product should support:

```txt
AI-generated but user-controllable slides.
```

That means:

```txt
Every important AI-generated text, image, shape, and decoration should be editable, removable, or replaceable.
```


