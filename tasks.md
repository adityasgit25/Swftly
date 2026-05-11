# Instagram Carousel Generator MVP Tasks

## Current Status

The MVP implementation is complete and aligned with the current specs.

Recent spec decision:

- Fake in-slide image panels were removed from the MVP.
- Real relevant images are now resolved server-side and proxied through the app.
- Internal slide type labels are no longer shown on exported slides.
- Hook and CTA prompt rules were tightened to avoid generic copy.

## Phase 1: Project Setup

- [x] Create a Next.js app with TypeScript.
- [x] Configure Tailwind CSS.
- [x] Use App Router.
- [x] Add basic project structure:

```txt
app/
  page.tsx
  layout.tsx
  api/
    generate-carousel/
      route.ts
components/
  carousel/
  editor/
  export/
  ui/
lib/
  cn.ts
  images.ts
  gemini.ts
  prompts.ts
  retry.ts
  schemas.ts
  export.ts
types/
  carousel.ts
```

- [x] Add `.env.local.example`:

```txt
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

- [x] Install dependencies:

```bash
npm install zod html-to-image jszip @google/genai lucide-react
```

- [x] Configure scripts to use webpack:

```json
{
  "dev": "next dev --webpack",
  "build": "next build --webpack"
}
```

## Phase 2: Shared Types and Schemas

- [x] Create `types/carousel.ts`.
- [x] Define shared carousel types.
- [x] Define slide types:

```ts
export type CarouselSlideType =
  | "hook"
  | "problem"
  | "insight"
  | "steps"
  | "example"
  | "summary"
  | "cta";
```

- [x] Define `CarouselSlide`.
- [x] Define slide image metadata fields.
- [x] Define `CarouselResponse`.
- [x] Define `GenerateCarouselInput`.
- [x] Create `lib/schemas.ts`.
- [x] Add Zod schemas for:
  - generate request
  - slide response
  - carousel response
  - API success response
  - API error response

Validation rules:

- [x] `sourceText`: min 200 chars
- [x] `slideCount`: min 5, max 10
- [x] `tone`: enum
- [x] `style`: enum
- [x] `slides.length`: must match requested slide count after parsing

## Phase 3: Prompt Engineering

- [x] Create `lib/prompts.ts`.
- [x] Add `buildCarouselPrompt(input)` function.
- [x] Prompt Gemini to return only JSON.
- [x] Include strict output schema in the prompt.
- [x] Include content rules:
  - write for Instagram carousel
  - avoid long paragraphs
  - headline max 12 words
  - body max 35 words
  - make first slide a strong hook
  - make final slide a CTA
  - no markdown fences
  - no explanations outside JSON
  - avoid generic hook text
  - avoid generic CTA text
  - require topic-specific hook and CTA copy
  - include image search intent
  - include controlled image placement
  - include image focal point

Prompt includes:

```txt
You are an expert Instagram carousel strategist, copywriter, content editor, and visual storyteller.
Convert the provided long-form text into a high-quality Instagram carousel.
Return only valid JSON.
```

- [x] Add fallback parsing helper that extracts JSON if Gemini accidentally wraps output in text.

## Phase 4: Exponential Retry Utility

- [x] Create `lib/retry.ts`.
- [x] Implement:

```ts
export async function withExponentialRetry<T>(
  fn: () => Promise<T>,
  options?: {
    maxAttempts?: number;
    baseDelayMs?: number;
    jitterMs?: number;
    shouldRetry?: (error: unknown) => boolean;
  }
): Promise<T>;
```

- [x] Defaults:
  - `maxAttempts = 3`
  - `baseDelayMs = 500`
  - `jitterMs = 250`
- [x] Delay formula:

```ts
delay = baseDelayMs * 2 ** (attempt - 1) + Math.random() * jitterMs
```

- [x] Create `isTransientGeminiError(error)` helper.
- [x] Retry:
  - 429
  - 500
  - 502
  - 503
  - 504
  - timeout/network errors
- [x] Do not retry:
  - 400
  - 401
  - 403
  - validation errors
  - JSON schema errors

## Phase 5: Gemini Server Integration

- [x] Create `lib/gemini.ts`.
- [x] Read API key from `process.env.GEMINI_API_KEY`.
- [x] Read model from `process.env.GEMINI_MODEL || "gemini-2.5-flash"`.
- [x] Initialize Gemini client server-side only.
- [x] Implement:

```ts
export async function generateCarouselWithGemini(input: GenerateCarouselInput)
```

- [x] Use `withExponentialRetry` around Gemini API call.
- [x] Parse Gemini response text.
- [x] Validate parsed JSON with Zod.
- [x] Enrich validated carousel data with server-resolved images.
- [x] Throw typed errors for:
  - missing API key
  - Gemini request failure
  - invalid JSON
  - invalid schema
  - wrong slide count
  - safety/content rejection

## Phase 6: API Route

- [x] Create `app/api/generate-carousel/route.ts`.
- [x] Accept POST.
- [x] Parse JSON body.
- [x] Validate body using Zod.
- [x] Call `generateCarouselWithGemini`.
- [x] Return:

```ts
return NextResponse.json({ ok: true, data });
```

- [x] On error, return:

```ts
return NextResponse.json(
  {
    ok: false,
    error: {
      code,
      message
    }
  },
  { status }
);
```

- [x] Use status codes:
  - 400 for validation/content rejection errors
  - 429 for rate limit
  - 502 for AI provider failure
  - 500 for missing server config or unexpected errors

## Phase 6.5: Image Resolver and Proxy

- [x] Create `lib/images.ts`.
- [x] Search Openverse server-side using each slide image query.
- [x] Add optional same-origin image URL to slide data.
- [x] Keep carousel generation successful when image search fails.
- [x] Create `app/api/image-proxy/route.ts`.
- [x] Create `app/api/resolve-image/route.ts`.
- [x] Reject invalid, local, and private-network image URLs.
- [x] Limit proxied image size.
- [x] Return only image responses.
- [x] Add cache headers for proxied images.

## Phase 7: Main UI

- [x] Build `app/page.tsx`.
- [x] Create main layout:
  - left panel: input form, editor, caption panel
  - right panel: preview/export
- [x] Add state:
  - loading
  - error
  - carousel result
  - selected slide
  - current style
- [x] Create `components/editor/CarouselForm.tsx`.
- [x] Add fields:
  - source text
  - audience
  - tone
  - slide count
  - style
  - include caption
  - include hashtags
- [x] Add generate button.
- [x] Disable button while loading.
- [x] Show validation messages.
- [x] Add caption/hashtag copy button.

## Phase 8: Carousel Preview

- [x] Create `components/carousel/CarouselPreview.tsx`.
- [x] Create `components/carousel/SlideCard.tsx`.
- [x] Render each slide in 4:5 aspect ratio.
- [x] Use CSS aspect ratio:

```css
aspect-ratio: 4 / 5;
```

- [x] Use visual styles based on selected style:
  - minimal
  - bold
  - creator
  - startup
  - luxury
- [x] Slide card shows:
  - slide number
  - subtle visual marker
  - relevant image when available
  - headline
  - body
  - visual cue footer
  - accent arrow
- [x] Slide card does not show internal slide type labels on the exported design.
- [x] Slide card does not show fake image panels.
- [x] Slide card supports image placements:
  - background
  - top
  - side
  - none
- [x] Slide card supports image focal points.
- [x] Render at preview size but export at high quality.
- [x] Use card-relative typography to reduce text clipping.

## Phase 9: Slide Editing

- [x] Create `components/editor/SlideEditor.tsx`.
- [x] Allow user to select a slide.
- [x] Allow editing:
  - headline
  - body
  - visual cue
  - image query
  - image placement
  - image focal point
- [x] Allow replacing an image from an edited image query.
- [x] Update carousel state immediately.
- [ ] Add reset/regenerate later as MVP+.

## Phase 10: Export

- [x] Create `lib/export.ts`.
- [x] Use `html-to-image` to export slide DOM nodes.
- [x] Add refs for slide cards.
- [x] Implement:
  - download selected slide as PNG
  - download all slides as ZIP
- [x] Use `jszip` for all-slide ZIP export.
- [x] Wait for slide images before exporting.
- [x] File names:
  - `carousel-slide-01.png`
  - `carousel-slide-02.png`
- [x] Add export buttons:
  - "Download selected"
  - "Download all"

## Phase 11: Loading and Error States

- [x] Add loading spinner.
- [x] Show retry-aware text:

```txt
Generating carousel...
This may retry automatically if the AI provider is temporarily busy.
```

- [x] Show friendly errors:
  - text too short
  - AI provider overloaded
  - invalid AI response
  - missing API key
  - unexpected error

## Phase 12: QA Checklist

- [x] Empty input shows validation error.
- [x] Text under 200 chars shows validation error.
- [x] Generated slide count is validated against requested slide count.
- [x] User can edit slide text.
- [x] API key is not exposed in browser bundle.
- [x] Gemini transient errors retry.
- [x] Gemini non-retryable errors do not retry.
- [x] App works without a database.
- [x] Refreshing the page clears state, which is acceptable for MVP.
- [x] `npm.cmd run lint` passes.
- [x] `npx.cmd tsc --noEmit` passes.
- [x] `npm.cmd run build` passes.
- [x] Openverse API responds from this machine.
- [ ] Manual browser QA with a live Gemini key:
  - valid text generates slides
  - relevant images appear where available
  - image placement controls update preview
  - selected slide PNG downloads correctly
  - all-slide ZIP downloads correctly
  - mobile layout feels usable

## Phase 13: Deferred MVP+ Ideas

- [ ] Add localStorage drafts.
- [ ] Add reset/regenerate slide controls.
- [ ] Add slide reorder/delete/duplicate.
- [ ] Add editable caption and hashtags.
- [ ] Add brand kits.
- [ ] Add more templates.
- [ ] Add provider credentials/rate-limit handling for heavier image search usage.
- [ ] Add manual image replace/upload.
- [ ] Add PDF export.
- [ ] Add carousel history.
- [ ] Add authentication and database persistence.
