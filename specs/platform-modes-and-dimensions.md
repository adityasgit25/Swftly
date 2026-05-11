# platform-modes-and-dimensions.md

# Platform Modes and Dimension Presets Spec

Spec version: v1.0
Last updated: 2026-05-11
Status: Active

---

# 1. Goal

Add platform-aware generation and export modes to the carousel generator.

The user should be able to choose where they want to post the carousel:

- Instagram
- LinkedIn

Based on the selected platform, the app should automatically adjust:

- dimensions
- aspect ratio
- slide count recommendation
- text density
- tone
- CTA style
- layout style
- export format
- AI prompt behavior

The goal is to evolve the app from:

```txt
Instagram carousel generator
```

to:

```txt
Multi-platform AI carousel generator
```

---

# 2. Product Principle

Do not make users think in raw dimensions first.

Most users think:

```txt
I want this for Instagram.
```

or:

```txt
I want this for LinkedIn.
```

So the UX should be:

```txt
Choose platform
â†’ recommended size is selected automatically
â†’ advanced dimension options are available if needed
```

---

# 3. MVP Platform Modes

## 3.1 Instagram Mode

Use for:

- creators
- coaches
- educators
- brands
- personal content
- visual storytelling

AI behavior:

- short copy
- punchy hooks
- emotional language
- swipe-focused pacing
- visual-first slide structure
- stronger CTA for saves, shares, comments, follows

Recommended default:

```txt
Platform: Instagram
Dimension: 1080 x 1350
Aspect ratio: 4:5
Export: PNG slides / ZIP
```

---

## 3.2 LinkedIn Mode

Use for:

- founders
- professionals
- B2B creators
- consultants
- agencies
- educators
- thought leaders

AI behavior:

- professional tone
- authority-building structure
- more educational explanation
- slightly higher text density than Instagram
- frameworks and takeaways
- stronger CTA for comments, follows, profile visits, DMs

Recommended default:

```txt
Platform: LinkedIn
Dimension: 1080 x 1350
Aspect ratio: 4:5
Export: PNG slides for MVP
Future export: PDF document
```

Important:

LinkedIn carousels are commonly uploaded as PDF document posts. For MVP, PNG export is acceptable, but PDF export should be planned as a near-future feature.

---

# 4. Dimension Presets

## 4.1 Recommended MVP Presets

```ts
type Platform = "instagram" | "linkedin";

type DimensionPresetId =
  | "instagram-portrait"
  | "instagram-square"
  | "linkedin-portrait"
  | "linkedin-square"
  | "linkedin-landscape";
```

Presets:

```ts
export const PLATFORM_DIMENSION_PRESETS = [
  {
    id: "instagram-portrait",
    platform: "instagram",
    name: "Instagram Portrait",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    recommended: true,
    exportFormats: ["png", "zip"],
  },
  {
    id: "instagram-square",
    platform: "instagram",
    name: "Instagram Square", 
    width: 1080,
    height: 1080,
    aspectRatio: "1:1",
    recommended: false,
    exportFormats: ["png", "zip"],
  },
  {
    id: "linkedin-portrait",
    platform: "linkedin",
    name: "LinkedIn Portrait",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    recommended: true,
    exportFormats: ["png", "zip", "pdf"],
  },
  {
    id: "linkedin-square",
    platform: "linkedin",
    name: "LinkedIn Square",
    width: 1080,
    height: 1080,
    aspectRatio: "1:1",
    recommended: false,
    exportFormats: ["png", "zip", "pdf"],
  },
  {
    id: "linkedin-landscape",
    platform: "linkedin",
    name: "LinkedIn Landscape",
    width: 1920,
    height: 1080,
    aspectRatio: "16:9",
    recommended: false,
    exportFormats: ["png", "zip", "pdf"],
  },
] as const;
```

---

# 5. Platform Preset Model

Create a central configuration file:

```txt
lib/platform-presets.ts
```

Recommended type:

```ts
export type Platform = "instagram" | "linkedin";

export type ExportFormat = "png" | "zip" | "pdf";

export type TextDensity = "low" | "medium" | "high";

export type PlatformPreset = {
  id: string;
  platform: Platform;
  label: string;
  description: string;

  defaultDimensionPresetId: DimensionPresetId;
  availableDimensionPresetIds: DimensionPresetId[];

  recommendedSlideCount: {
    min: number;
    default: number;
    max: number;
  };

  textDensity: TextDensity;
  defaultTone: string;
  defaultStyle: string;
  defaultCTAStyle: string;

  aiGuidance: {
    hookStyle: string;
    bodyStyle: string;
    ctaStyle: string;
    pacing: string;
  };
};
```

Example:

```ts
export const PLATFORM_PRESETS: Record<Platform, PlatformPreset> = {
  instagram: {
    id: "instagram",
    platform: "instagram",
    label: "Instagram",
    description: "Best for visual, swipe-worthy creator carousels.",

    defaultDimensionPresetId: "instagram-portrait",
    availableDimensionPresetIds: [
      "instagram-portrait",
      "instagram-square"
    ],

    recommendedSlideCount: {
      min: 5,
      default: 7,
      max: 10
    },

    textDensity: "low",
    defaultTone: "bold",
    defaultStyle: "creator",
    defaultCTAStyle: "save_share_follow",

    aiGuidance: {
      hookStyle: "short, emotional, curiosity-driven",
      bodyStyle: "concise, visual, easy to read on mobile",
      ctaStyle: "encourage saves, shares, comments, and follows",
      pacing: "fast swipe pacing with one idea per slide"
    }
  },

  linkedin: {
    id: "linkedin",
    platform: "linkedin",
    label: "LinkedIn",
    description: "Best for professional, educational, authority-building carousels.",

    defaultDimensionPresetId: "linkedin-portrait",
    availableDimensionPresetIds: [
      "linkedin-portrait",
      "linkedin-square",
      "linkedin-landscape"
    ],

    recommendedSlideCount: {
      min: 6,
      default: 8,
      max: 12
    },

    textDensity: "medium",
    defaultTone: "professional",
    defaultStyle: "startup",
    defaultCTAStyle: "comment_follow_dm",

    aiGuidance: {
      hookStyle: "authority-building, specific, professional",
      bodyStyle: "educational, structured, insight-rich",
      ctaStyle: "encourage comments, follows, profile visits, or DMs",
      pacing: "clear framework-driven progression"
    }
  }
};
```

---

# 6. UI Requirements

## 6.1 Platform Selector

Add a platform selector near the top of the generation form.

Label:

```txt
Where will you post this?
```

Options:

```txt
Instagram
LinkedIn
```

Each option should show helper text.

Instagram helper:

```txt
Short, visual, swipe-worthy creator carousels.
```

LinkedIn helper:

```txt
Professional, educational, authority-building carousels.
```

---

## 6.2 Dimension Selector

After platform selection, show dimension options.

Label:

```txt
Choose size
```

Instagram options:

```txt
Recommended: Portrait 1080 x 1350 (4:5)
Square 1080 x 1080 (1:1)
```

LinkedIn options:

```txt
Recommended: Portrait 1080 x 1350 (4:5)
Square 1080 x 1080 (1:1)
Landscape 1920 x 1080 (16:9)
```

Default behavior:

- selecting Instagram auto-selects `instagram-portrait`
- selecting LinkedIn auto-selects `linkedin-portrait`

Do not show custom dimensions in MVP.

---

## 6.3 Advanced Options

Optional collapsible section:

```txt
Advanced size options
```

For MVP:

- only preset sizes
- no arbitrary custom width/height

Future:

- custom dimensions
- safe zone overlays
- platform crop preview

---

# 7. Generation Form Updates

Update generate request input:

```ts
export type GenerateCarouselInput = {
  sourceText: string;
  platform: Platform;
  dimensionPresetId: DimensionPresetId;

  audience?: string;
  tone: string;
  slideCount: number;
  style: string;
  includeCaption: boolean;
  includeHashtags: boolean;
};
```

Server validation:

- platform must be valid
- dimension preset must belong to selected platform
- slide count should follow platform limits
- fallback to platform default if missing

Validation rule example:

```ts
if (preset.platform !== input.platform) {
  throw new Error("Dimension preset does not match selected platform.");
}
```

---

# 8. Carousel Response Updates

Update carousel response:

```ts
export type CarouselFormat = {
  platform: Platform;
  dimensionPresetId: DimensionPresetId;
  width: number;
  height: number;
  aspectRatio: string;
  exportFormats: ExportFormat[];
};

export type CarouselResponse = {
  title: string;
  caption: string;
  hashtags: string[];
  format: CarouselFormat;
  theme: CarouselTheme;
  slides: CarouselSlide[];
};
```

All rendering and export should use:

```ts
carousel.format.width
carousel.format.height
carousel.format.aspectRatio
```

Do not hardcode 1080 x 1350 inside components.

---

# 9. Platform-Aware AI Prompting

Update prompt builder:

```txt
lib/prompts.ts
```

Prompt should include platform context.

## Instagram Prompt Guidance

When platform is Instagram:

```txt
Optimize for Instagram carousel behavior.

Rules:
- Make the first slide emotionally strong and curiosity-driven.
- Use short mobile-friendly copy.
- Use one clear idea per slide.
- Make the carousel visually punchy.
- Use save/share/comment/follow style CTA.
- Avoid dense paragraphs.
```

## LinkedIn Prompt Guidance

When platform is LinkedIn:

```txt
Optimize for LinkedIn document carousel behavior.

Rules:
- Make the first slide professional and specific.
- Build authority and trust.
- Use frameworks, steps, insights, and takeaways.
- Slightly more text is acceptable than Instagram, but keep it readable.
- Use comment/follow/profile visit/DM style CTA.
- Avoid overly casual influencer language.
```

---

# 10. Slide Count Rules

Recommended values:

```ts
const SLIDE_COUNT_RULES = {
  instagram: {
    min: 5,
    default: 7,
    max: 10
  },
  linkedin: {
    min: 6,
    default: 8,
    max: 12
  }
};
```

Behavior:

- when user switches platform, update default slide count unless user manually changed it
- if current slide count exceeds new platform max, clamp it
- if current slide count is below new platform min, raise it to platform min

---

# 11. Text Density Rules

Use platform text density to guide UI warnings.

Instagram:

```txt
Low text density
Headline max: 70 chars
Body max: 160 chars
```

LinkedIn:

```txt
Medium text density
Headline max: 90 chars
Body max: 260 chars
```

Type:

```ts
type PlatformTextLimits = {
  headlineMax: number;
  bodyMax: number;
  visualCueMax: number;
};
```

Config:

```ts
export const PLATFORM_TEXT_LIMITS = {
  instagram: {
    headlineMax: 70,
    bodyMax: 160,
    visualCueMax: 100
  },
  linkedin: {
    headlineMax: 90,
    bodyMax: 260,
    visualCueMax: 120
  }
};
```

---

# 12. Theme Defaults by Platform

Instagram default styles:

```txt
creator
bold
minimal
```

LinkedIn default styles:

```txt
startup
minimal
professional
```

MVP rule:

```txt
When platform changes, suggest a better theme but do not overwrite user changes without warning.
```

Simple implementation:

- if no carousel has been generated yet, auto-change style
- after generation, ask user before applying new style

---

# 13. Export Requirements

## 13.1 Instagram Export

MVP export:

```txt
PNG per slide
ZIP of PNG slides
```

Files:

```txt
instagram-carousel-slide-01.png
instagram-carousel-slide-02.png
```

## 13.2 LinkedIn Export

MVP export:

```txt
PNG per slide
ZIP of PNG slides
```

MVP+ export:

```txt
PDF document
```

Files:

```txt
linkedin-carousel-slide-01.png
linkedin-carousel-slide-02.png
linkedin-carousel.pdf
```

Important:

Plan PDF export because LinkedIn document posts commonly use PDF uploads.

---

# 14. Rendering Requirements

Slide renderer should use selected format.

```tsx
const aspectRatio = `${format.width} / ${format.height}`;
```

Example:

```tsx
<div
  style={{
    aspectRatio: `${carousel.format.width} / ${carousel.format.height}`
  }}
>
  <SlideCard />
</div>
```

If using Konva:

```ts
const stageWidth = carousel.format.width;
const stageHeight = carousel.format.height;
```

All image positions should scale based on the active format.

---

# 15. Image Upload Impact

Uploaded image coordinates should use the selected format dimensions.

Example:

```ts
const defaultImage = {
  x: format.width * 0.13,
  y: format.height * 0.22,
  width: format.width * 0.74,
  height: format.height * 0.37
};
```

When changing dimension after images are placed:

MVP behavior:

```txt
Show warning that changing dimensions may reposition uploaded images.
```

Better behavior:

```txt
Scale image positions proportionally.
```

Scaling formula:

```ts
const scaleX = newWidth / oldWidth;
const scaleY = newHeight / oldHeight;

image.x = image.x * scaleX;
image.y = image.y * scaleY;
image.width = image.width * scaleX;
image.height = image.height * scaleY;
```

---

# 16. Zod Schema Updates

Add schemas:

```ts
const PlatformSchema = z.enum(["instagram", "linkedin"]);

const DimensionPresetIdSchema = z.enum([
  "instagram-portrait",
  "instagram-square",
  "linkedin-portrait",
  "linkedin-square",
  "linkedin-landscape"
]);
```

Generate request schema:

```ts
const GenerateCarouselInputSchema = z.object({
  sourceText: z.string().min(200),
  platform: PlatformSchema,
  dimensionPresetId: DimensionPresetIdSchema,
  audience: z.string().optional(),
  tone: z.string(),
  slideCount: z.number().int(),
  style: z.string(),
  includeCaption: z.boolean(),
  includeHashtags: z.boolean()
});
```

Add refinement:

```ts
.refine((data) => {
  const preset = getDimensionPreset(data.dimensionPresetId);
  return preset.platform === data.platform;
}, {
  message: "Dimension preset does not match platform."
});
```

---

# 17. Component Updates

## 17.1 `PlatformSelector`

```ts
type PlatformSelectorProps = {
  value: Platform;
  onChange: (platform: Platform) => void;
};
```

Responsibilities:

- render Instagram and LinkedIn options
- show helper text
- update selected platform
- trigger default dimension update

---

## 17.2 `DimensionPresetSelector`

```ts
type DimensionPresetSelectorProps = {
  platform: Platform;
  value: DimensionPresetId;
  onChange: (dimensionPresetId: DimensionPresetId) => void;
};
```

Responsibilities:

- show only presets for selected platform
- mark recommended preset
- show width, height, aspect ratio

---

## 17.3 `FormatPreviewBadge`

```ts
type FormatPreviewBadgeProps = {
  format: CarouselFormat;
};
```

Shows:

```txt
Instagram Â· 1080 x 1350 Â· 4:5
```

or:

```txt
LinkedIn Â· 1080 x 1350 Â· 4:5
```

---

# 18. API Updates

Endpoint remains:

```txt
POST /api/generate-carousel
```

Update backend to:

1. validate platform
2. validate dimension preset
3. get platform preset
4. build platform-aware prompt
5. call Gemini
6. validate response
7. attach `format` to response
8. return carousel data

Important:

Gemini does not need to choose dimensions. The app should choose dimensions deterministically from presets.

---

# 19. Prompt Output Schema Update

Gemini should return content only.

Gemini output:

```ts
type GeminiCarouselContent = {
  title: string;
  caption: string;
  hashtags: string[];
  slides: CarouselSlide[];
};
```

The server should attach:

```ts
format
theme
```

after validation.

This prevents Gemini from hallucinating platform sizes.

---

# 20. UX Copy

Platform selector title:

```txt
Where will you post this?
```

Dimension selector title:

```txt
Choose size
```

Recommended badge:

```txt
Recommended
```

Instagram description:

```txt
Best for short, visual, swipe-worthy creator carousels.
```

LinkedIn description:

```txt
Best for professional, educational, authority-building carousels.
```

Warning when switching dimensions after editing:

```txt
Changing size may reposition uploaded images and affect slide layout.
```

---

# 21. MVP Priority

## Priority 1: Must Have

- Add platform selector
- Add dimension preset selector
- Add platform/dimension types
- Add platform preset config
- Add dimension preset config
- Update generate request schema
- Update carousel response format
- Make renderer use dynamic width/height
- Make export use dynamic width/height
- Add platform-aware prompt sections
- Use Instagram defaults
- Use LinkedIn defaults

## Priority 2: Should Have

- Platform-specific slide count limits
- Platform-specific text density warnings
- Platform-specific CTA generation
- Format preview badge
- Warning when changing dimensions after editing
- Proportional scaling for uploaded images after dimension change

## Priority 3: Nice to Have

- LinkedIn PDF export
- Custom dimensions
- Safe zone overlay
- Platform crop preview
- Repurpose Instagram carousel to LinkedIn
- Repurpose LinkedIn carousel to Instagram

---

# 22. Codex Implementation Checklist

- [ ] Create `lib/platform-presets.ts`.
- [ ] Add `Platform` type.
- [ ] Add `DimensionPresetId` type.
- [ ] Add `CarouselFormat` type.
- [ ] Add `PLATFORM_PRESETS`.
- [ ] Add `PLATFORM_DIMENSION_PRESETS`.
- [ ] Add helper `getPlatformPreset(platform)`.
- [ ] Add helper `getDimensionPreset(id)`.
- [ ] Add helper `getDefaultDimensionForPlatform(platform)`.
- [ ] Update `GenerateCarouselInput` type.
- [ ] Update Zod schema for generate request.
- [ ] Add validation that dimension preset belongs to selected platform.
- [ ] Update `CarouselResponse` type to include `format`.
- [ ] Update prompt builder to accept platform preset.
- [ ] Add Instagram prompt guidance.
- [ ] Add LinkedIn prompt guidance.
- [ ] Ensure Gemini returns only carousel content, not dimensions.
- [ ] Attach format server-side after Gemini response.
- [ ] Build `PlatformSelector`.
- [ ] Build `DimensionPresetSelector`.
- [ ] Build `FormatPreviewBadge`.
- [ ] Add platform selector to generation form.
- [ ] Add dimension selector to generation form.
- [ ] Auto-select recommended dimension when platform changes.
- [ ] Apply platform-specific slide count defaults.
- [ ] Apply platform-specific text limits.
- [ ] Update slide renderer to use dynamic aspect ratio.
- [ ] Update Konva canvas dimensions if using Konva.
- [ ] Update image placement defaults based on selected format.
- [ ] Update export file names to include platform.
- [ ] Test Instagram portrait export.
- [ ] Test Instagram square export.
- [ ] Test LinkedIn portrait export.
- [ ] Test LinkedIn square export.
- [ ] Test LinkedIn landscape export.
- [ ] Update `changelog.md`.
- [ ] Update `feature-status.md`.
- [ ] Update `tasks.md`.
- [ ] Add decision log entry for platform-aware generation.

---

# 23. Decision Log Entry To Add

Add this to `specs/decisions.md`:

```md
# ADR-002: Add Platform-Aware Carousel Modes

Status: Accepted
Date: 2026-05-11

## Context

The product started as an Instagram carousel generator, but users may want to create carousels for multiple platforms, especially Instagram and LinkedIn.

Each platform has different content behavior, text density, CTA style, and export needs.

## Decision

Add platform modes for Instagram and LinkedIn.

The app will use platform presets to control:

- dimensions
- slide count
- text density
- AI prompt guidance
- CTA behavior
- export behavior

## Consequences

The app becomes more flexible and valuable.

Rendering and export must no longer hardcode 1080 x 1350.

Future platform additions should be implemented through config instead of hardcoded logic.
```

---

# 24. Changelog Entry To Add

Add this to `specs/changelog.md`:

```md
## 2026-05-11

### Added
- Added platform modes for Instagram and LinkedIn.
- Added dimension presets per platform.
- Added platform-aware AI prompt behavior.
- Added dynamic format model for rendering and export.

### Changed
- Carousel rendering should now use selected format dimensions instead of hardcoded 1080 x 1350.
- Export filenames should include platform name.

### Planned
- LinkedIn PDF export.
- Repurpose carousel from one platform to another.
```

---

# 25. Final Recommendation

For MVP, implement only:

```txt
Instagram
LinkedIn
Recommended presets
Dynamic rendering
Dynamic export
Platform-aware prompts
```

Do not add:

```txt
custom dimensions
many platforms
advanced crop previews
PDF export in first pass
```

Add those after the core experience works.


