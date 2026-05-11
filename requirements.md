# Instagram Carousel Generator MVP Requirements

## 1. Product Goal

Build a Next.js application that lets a user paste long-form text and convert it into a polished Instagram carousel.

The MVP flow:

> Paste text -> generate carousel slides -> preview/edit -> export PNG images.

No database is required for the MVP. Generated carousel state lives in browser state during the session.

## 2. Tech Stack

- Framework: Next.js with App Router
- Language: TypeScript
- Frontend: React + Tailwind CSS
- Backend: Next.js Route Handlers
- AI Provider: Google Gemini API via `@google/genai`
- Image Export:
  - client-side export using `html-to-image`
  - selected slide export as PNG
  - all-slide export as ZIP using `jszip`
- Validation:
  - `zod` for API request and response validation
- Icons:
  - `lucide-react`
- Image search:
  - Openverse image search from the server
  - same-origin proxy route for export-safe image rendering
- No database for MVP

Implementation note:

- Scripts use `next dev --webpack` and `next build --webpack` to avoid Turbopack file-lock issues in the current OneDrive workspace.

## 3. Core User Stories

### 3.1 Generate Carousel

As a user, I want to paste a block of text so that the app can generate a carousel from it.

Acceptance criteria:

- User can paste text into a textarea.
- User can choose target audience.
- User can choose tone.
- User can choose slide count.
- User can choose carousel style.
- User can choose whether to include caption and hashtags.
- User can click "Generate Carousel".
- App sends the request to a backend route.
- Backend calls Gemini.
- Backend returns structured JSON.
- Backend enriches slides with relevant images when image results are available.
- Frontend renders slides from the JSON.

### 3.2 Edit Carousel

As a user, I want to edit generated slide text before exporting.

Acceptance criteria:

- User can select a slide.
- User can edit each slide headline.
- User can edit each slide body.
- User can edit each slide visual cue.
- User can replace an image by editing the image query.
- User can adjust image placement.
- User can adjust image focal point.
- Preview updates immediately.

### 3.3 Preview Carousel

As a user, I want to preview all slides in an Instagram carousel format.

Acceptance criteria:

- Slides render in Instagram portrait format.
- Default size ratio is 4:5.
- Use 1080 x 1350 design dimensions conceptually.
- On screen, render responsively while preserving aspect ratio.
- Slides have visually distinct layouts across slide types and style presets.
- Slides can include relevant images in controlled placements.
- Exported slides must not display internal type labels such as `hook` or `cta`.

### 3.4 Caption and Hashtags

As a user, I want caption and hashtag suggestions so I can post faster.

Acceptance criteria:

- If requested, Gemini returns a caption.
- If requested, Gemini returns hashtags.
- User can copy the caption and hashtags together.
- Hashtags are lowercase and contain no spaces.

### 3.5 Export Carousel

As a user, I want to download my carousel slides as PNG images.

Acceptance criteria:

- User can export the selected slide as PNG.
- User can download all slides as a ZIP.
- File names inside the ZIP are predictable:
  - `carousel-slide-01.png`
  - `carousel-slide-02.png`

### 3.6 Error Handling

As a user, I want clear error messages when generation fails.

Acceptance criteria:

- Show validation error if text is empty or too short.
- Show user-friendly error if Gemini fails.
- Show user-friendly error if response JSON cannot be parsed.
- Show user-friendly error if Gemini returns an invalid schema.
- The API retries transient Gemini failures using exponential backoff.

## 4. Functional Requirements

## 4.1 Input Form

Fields:

- `sourceText`: required, string, minimum 200 characters
- `audience`: optional, string
- `tone`: enum
  - `educational`
  - `bold`
  - `professional`
  - `friendly`
  - `inspirational`
  - `witty`
- `slideCount`: number, default 7, min 5, max 10
- `style`: enum
  - `minimal`
  - `bold`
  - `creator`
  - `startup`
  - `luxury`
- `includeCaption`: boolean, default true
- `includeHashtags`: boolean, default true

## 4.2 AI Output Schema

The backend must ask Gemini to return strict JSON matching this shape:

```ts
type CarouselResponse = {
  title: string;
  caption: string;
  hashtags: string[];
  slides: CarouselSlide[];
};

type CarouselSlide = {
  id: string;
  slideNumber: number;
  type: "hook" | "problem" | "insight" | "steps" | "example" | "summary" | "cta";
  headline: string;
  body: string;
  visualCue: string;
  imageQuery?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imagePlacement?: "background" | "top" | "side" | "none";
  imageFocalPoint?: "center" | "top" | "bottom" | "left" | "right";
  speakerNotes?: string;
};
```

Validation rules:

- `slides.length` must equal requested `slideCount`.
- First slide must be type `hook`.
- Last slide should be type `cta`.
- `headline` should be concise.
- `body` should be readable on mobile.
- `hashtags` should be lowercase and include no spaces.
- No markdown should be returned inside JSON values unless explicitly useful.

## 4.3 Copy Quality Requirements

Gemini prompt must require:

- Topic-specific hook copy.
- Topic-specific CTA copy.
- No generic hook headlines such as "Master This" or "Unlock the Secret".
- No generic CTA body such as "follow for more deep dives".
- Short, visual, mobile-readable slide text.
- Concrete image search intent per slide.
- Controlled image placement and focal point metadata.
- Coherent narrative from hook to CTA.

## 4.4 API Route

Create:

```txt
app/api/generate-carousel/route.ts
```

Method:

```ts
POST
```

Request body:

```ts
{
  sourceText: string;
  audience?: string;
  tone: string;
  slideCount: number;
  style: string;
  includeCaption: boolean;
  includeHashtags: boolean;
}
```

Response success:

```ts
{
  ok: true;
  data: CarouselResponse;
}
```

Response error:

```ts
{
  ok: false;
  error: {
    code: string;
    message: string;
  };
}
```

## 4.5 Image Resolver and Proxy

After Gemini returns valid carousel JSON, the server should enrich image-enabled slides.

Image resolver behavior:

- Use `imageQuery` from the slide.
- Search Openverse server-side.
- Use a relevant image result when available.
- Return same-origin proxy URL in `imageUrl`.
- Do not fail carousel generation if image search fails.

Proxy route:

```txt
GET /api/image-proxy?url=<encoded_remote_image_url>
```

Manual image resolve route:

```txt
POST /api/resolve-image
```

Request body:

```ts
{
  query: string;
}
```

Response success:

```ts
{
  ok: true;
  data: {
    imageUrl: string;
    imageAlt: string;
    imageCredit?: string;
    imageSourceUrl?: string;
  };
}
```

Proxy requirements:

- Accept only `http` and `https` URLs.
- Reject localhost and private network addresses.
- Fetch image bytes server-side.
- Return only image responses.
- Limit image size.
- Add cache headers.

## 4.6 Exponential Retry Requirement

The Gemini call must use exponential retries for transient failures.

Retry behavior:

- Max attempts: 3
- Base delay: 500 ms
- Backoff sequence:
  - attempt 1 fails -> wait around 500 ms
  - attempt 2 fails -> wait around 1000 ms
  - attempt 3 fails -> stop and return error
- Add jitter:
  - random 0-250 ms added to each delay
- Retry only on likely transient failures:
  - HTTP 429
  - HTTP 500
  - HTTP 502
  - HTTP 503
  - HTTP 504
  - network timeout
- Do not retry:
  - invalid input
  - missing API key
  - schema validation failure
  - safety block or content rejection

Suggested helper:

```ts
async function withExponentialRetry<T>(
  fn: () => Promise<T>,
  options?: {
    maxAttempts?: number;
    baseDelayMs?: number;
    jitterMs?: number;
    shouldRetry?: (error: unknown) => boolean;
  }
): Promise<T>;
```

## 5. Non-Functional Requirements

## 5.1 Security

- Gemini API key must never be exposed to the browser.
- Store API key in `.env.local`.

```txt
GEMINI_API_KEY=your_key_here
```

- Only call Gemini from the server route.
- Validate all input on the server.

## 5.2 Performance

- Generation should feel responsive.
- Show loading state while generating.
- Disable generate button while request is in progress.
- Keep slide rendering lightweight.
- Avoid database or authentication in MVP.

## 5.3 Accessibility

- Inputs must have labels.
- Buttons must have accessible names.
- Slide editor fields should be keyboard accessible.
- Use readable contrast.
- Alerts should use appropriate status or alert semantics.

## 5.4 Responsive Design

- Desktop:
  - left panel for controls/editor
  - right panel for preview/export
- Mobile:
  - stacked layout
  - form first
  - preview below

## 5.5 Export Reliability

- Exported slides must be rendered from local DOM/CSS.
- Remote images must be loaded through `/api/image-proxy`.
- Export must wait for slide images before calling `html-to-image`.
- Do not add fake image panels that expose raw prompt text.
- If image search fails, the slide should render without an image.

## 6. Out of Scope for MVP

Do not build these yet:

- User accounts
- Database persistence
- Payment system
- Team collaboration
- Scheduling posts to Instagram
- Direct Instagram publishing
- Template marketplace
- Full drag-and-drop design editor
- AI-generated images inside slides
- Multi-brand workspaces

## 7. Environment Variables

Required:

```txt
GEMINI_API_KEY=
```

Optional:

```txt
GEMINI_MODEL=gemini-2.5-flash
OPENVERSE_IMAGE_ENDPOINT=https://api.openverse.org/v1/images/
```

## 8. Success Criteria

The MVP is complete when:

- A user can paste text.
- Gemini generates a structured carousel.
- The app displays 5-10 slides.
- The user can edit slide text.
- The user can preview relevant images when available.
- The user can adjust image placement/focal point.
- The user can copy caption/hashtags.
- The user can export one slide as PNG.
- The user can export all slides as ZIP.
- Gemini transient failures retry using exponential backoff.
- No database is required.
