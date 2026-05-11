# Instagram Carousel Generator MVP Design

## 1. Product Concept

A focused web app that transforms long-form text into a polished Instagram carousel.

The user should feel like they are using a lightweight AI design assistant, not a complex design tool.

Core promise:

> Paste long text, generate carousel slides, edit the copy, and export PNGs.

## 2. UX Principles

- Fast first result
- Minimal controls
- Clear slide preview
- Easy slide-copy editing
- One-click selected-slide export
- One-click all-slide ZIP export
- No database, no login, no friction
- Exported slides should look public-facing, not like internal drafts

## 3. Information Architecture

Single-page app.

```txt
/
  Header
  Main Workspace
    Left Panel
      Input Form
      Slide Editor
      Caption/Hashtag Panel
    Right Panel
      Carousel Preview
      Export Actions
```

## 4. Page Layout

## 4.1 Desktop Layout

Use a two-column layout.

```txt
-------------------------------------------------
| Header                                          |
-------------------------------------------------
| Left Control Panel     | Right Preview Panel    |
| width: 420px           | flexible               |
|                        |                        |
| Text Input             | Selected Slide Preview |
| Options                | Slide Thumbnail Grid   |
| Generate Button        | Export Buttons         |
| Slide Editor           |                        |
| Caption Panel          |                        |
-------------------------------------------------
```

Current Tailwind structure:

```tsx
<main className="min-h-screen bg-neutral-950 text-white">
  <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-4 lg:grid-cols-[420px_1fr]">
    <section>Controls</section>
    <section>Preview</section>
  </div>
</main>
```

## 4.2 Mobile Layout

Stack sections vertically.

```txt
Header
Input Form
Preview
Editor
Caption
Export
```

## 5. Visual Style

Default app theme: modern dark SaaS interface.

## 5.1 App Shell

- Background: near-black
- Panels: dark neutral surfaces
- Borders: subtle neutral borders
- Primary action: teal accent
- Radius: small rounded corners
- Spacing: generous but dense enough for a tool
- Avoid decorative clutter

## 5.2 Carousel Slide Format

Instagram portrait carousel:

- Aspect ratio: 4:5
- Conceptual export size: 1080 x 1350 px
- On-screen preview preserves the ratio.
- Export produces crisp PNGs using DOM-to-image rendering.

CSS:

```css
.slide {
  aspect-ratio: 4 / 5;
}
```

## 6. Slide Design System

Each exported slide has:

- slide number
- subtle visual line marker
- headline
- body
- optional relevant image
- optional visual cue footer text
- accent arrow mark

Important design decision:

- Internal slide type labels such as `hook`, `problem`, and `cta` should not appear on exported slides.
- Fake image panels should not appear in the MVP.
- Real image support must use a server-side image resolver and same-origin image proxy so PNG export remains reliable.
- Raw image search prompt text should never be shown on exported slides.

## 6.1 Image Placement System

Gemini supplies an image search intent, not a final external image URL.

Each slide may include:

- `imageQuery`: concrete search phrase for a relevant photo or editorial image
- `imageUrl`: same-origin proxied image URL
- `imageAlt`: accessible image description
- `imageCredit`: optional source/creator/license note
- `imageSourceUrl`: original landing page URL
- `imagePlacement`: `background`, `top`, `side`, or `none`
- `imageFocalPoint`: `center`, `top`, `bottom`, `left`, or `right`

Default placement rules:

```txt
hook    -> background
problem -> top
insight -> side
steps   -> none
example -> top
summary -> none
cta     -> background
```

Renderer rules:

- `background`: image fills the full slide behind a dark readability overlay.
- `top`: image appears in a fixed media slot above the headline/body.
- `side`: image appears in a fixed side media slot beside text.
- `none`: no image is rendered.

## 6.2 Slide Types

Slide types remain in the data model so the renderer and editor can choose appropriate layouts. They are not printed as visible labels on the slide.

### Hook Slide

Purpose: stop scrolling.

Layout:

- large topic-specific headline
- short supporting line
- bold contrast
- optional full-background image with readability overlay

Copy rules:

- Mention the actual topic from the source text.
- Avoid generic hooks like "Master This" or "Everything You Need to Know".

### Problem Slide

Purpose: make the reader feel understood.

Layout:

- problem statement
- short body text
- attention marker
- optional top image

### Insight Slide

Purpose: deliver the key idea.

Layout:

- large insight headline
- supporting explanation
- optional side image

### Steps Slide

Purpose: explain action steps.

Layout:

- numbered mini-points
- concise body

### Example Slide

Purpose: make the idea concrete.

Layout:

- framed example block
- short practical explanation
- optional top image

### Summary Slide

Purpose: recap.

Layout:

- up to 3 key takeaways
- clean hierarchy

### CTA Slide

Purpose: drive engagement.

Layout:

- final thought
- topic-specific call to action

Copy rules:

- CTA must be tied to the topic.
- Avoid generic lines like "follow for more deep dives".

## 7. Carousel Style Presets

## 7.1 Minimal

- Light neutral background
- Thin borders
- Simple typography
- Lots of whitespace

## 7.2 Bold

- Dark background
- Strong contrast
- Large headline
- Lime/teal accent treatment

## 7.3 Creator

- Friendly
- Warm light background
- Casual social-media-native look

## 7.4 Startup

- Modern SaaS feel
- Dark cyan/blue treatment
- Product-style typography

## 7.5 Luxury

- Elegant dark editorial background
- Muted gold accents
- Spacious premium feeling

## 8. Components

## 8.1 `CarouselForm`

Responsibilities:

- Capture user input.
- Validate basic client-side fields.
- Submit generation request.
- Disable generation while loading.

Props:

```ts
type CarouselFormProps = {
  onSubmit: (input: GenerateCarouselInput) => void;
  loading: boolean;
};
```

## 8.2 `CarouselPreview`

Responsibilities:

- Render selected slide preview.
- Render slide thumbnail grid.
- Manage selected slide callback.
- Hold hidden DOM refs for export.

Props:

```ts
type CarouselPreviewProps = {
  carousel: CarouselResponse;
  style: CarouselStyle;
  selectedSlideId?: string;
  onSelectSlide: (id: string) => void;
  slideRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
};
```

## 8.3 `SlideCard`

Responsibilities:

- Render one slide.
- Apply style preset.
- Preserve 4:5 aspect ratio.
- Use card-relative typography so text does not clip.
- Render exported slides without internal type labels.
- Render relevant images when available.
- Position images using controlled placement enums.
- Keep text readable over background images.

Props:

```ts
type SlideCardProps = {
  slide: CarouselSlide;
  style: CarouselStyle;
  selected?: boolean;
};
```

## 8.4 `SlideEditor`

Responsibilities:

- Edit selected slide headline.
- Edit selected slide body.
- Edit selected slide visual cue.
- Edit image query and replace the selected image.
- Adjust image placement and focal point.
- Update local carousel state immediately.

Props:

```ts
type SlideEditorProps = {
  slide: CarouselSlide;
  onChange: (slide: CarouselSlide) => void;
};
```

## 8.5 `ExportActions`

Responsibilities:

- Export selected slide as PNG.
- Export all slides as ZIP.
- Show export errors.

Props:

```ts
type ExportActionsProps = {
  carousel: CarouselResponse;
  selectedSlideId?: string;
  slideRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
};
```

## 9. API Design

Endpoint:

```txt
POST /api/generate-carousel
```

The frontend sends form input to this endpoint.

The endpoint:

1. Validates input.
2. Builds prompt.
3. Calls Gemini server-side.
4. Retries transient failures with exponential backoff.
5. Parses JSON.
6. Validates AI output.
7. Confirms returned slide count matches the request.
8. Resolves image search intent through the server-side image resolver.
9. Returns structured carousel data with same-origin image URLs.

Image proxy endpoint:

```txt
GET /api/image-proxy?url=<encoded_remote_image_url>
```

Manual image resolve endpoint:

```txt
POST /api/resolve-image
```

The proxy:

- Fetches remote images server-side.
- Rejects invalid/private/local URLs.
- Limits image size.
- Returns image bytes from the same app origin.

## 10. Gemini Prompt Design

The prompt instructs Gemini to act as:

- Instagram carousel strategist
- copywriter
- content editor
- visual storyteller

Prompt constraints:

- Return only JSON.
- No markdown fences.
- No commentary.
- Use requested slide count.
- First slide must be a hook.
- Last slide must be CTA.
- Keep copy short and visual.
- Avoid generic filler.
- Avoid generic hook and CTA wording.
- Make hook and CTA copy topic-specific.
- Include concrete image search intent and placement metadata per slide.
- Make the carousel feel coherent.

## 11. Retry Design

Retry belongs in the server integration layer, not the UI.

```txt
UI
  -> API Route
  -> generateCarouselWithGemini()
  -> withExponentialRetry()
  -> Gemini API
```

Retry strategy:

- Try up to 3 attempts.
- Use exponential delay.
- Add jitter.
- Retry only transient provider/network errors.
- Return a clean error after final failure.

User-facing loading copy:

```txt
Generating carousel...
This may retry automatically if the AI provider is temporarily busy.
```

## 12. State Management

No global state library required.

Use React state:

```ts
const [carousel, setCarousel] = useState<CarouselResponse | null>(null);
const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [currentStyle, setCurrentStyle] = useState<CarouselStyle>("startup");
```

No database for MVP.

Acceptable MVP behavior:

- Generated carousel disappears on refresh.
- User must export before leaving page.

## 13. Error Design

Show errors in a visible but non-scary alert.

Examples:

```txt
Please paste at least 200 characters.
```

```txt
Gemini is temporarily overloaded. Please try again.
```

```txt
The AI returned an invalid carousel format. Please regenerate.
```

```txt
The Gemini API key is missing on the server.
```

## 14. Export Design

Each slide is wrapped in a hidden DOM node with a stable ref.

Example:

```tsx
<div ref={(node) => { slideRefs.current[slide.id] = node }}>
  <SlideCard slide={slide} style={style} />
</div>
```

Export selected slide:

```ts
toPng(node, {
  cacheBust: true,
  pixelRatio: 2.5,
  backgroundColor: "#050505"
});
```

Before export:

- wait for all slide images to load or fail
- then call `toPng`

Export all:

- Iterate through slide refs.
- Convert each slide to PNG.
- Add each PNG to a ZIP with `jszip`.
- Download as `carousel-slides.zip`.

File naming:

```txt
carousel-slide-01.png
carousel-slide-02.png
```

## 15. Empty and Loading States

Before generation:

```txt
Paste your content and generate your first carousel.
```

While loading:

```txt
Generating carousel...
This may retry automatically if the AI provider is temporarily busy.
```

After generation:

- show selected slide
- show slide grid
- select first slide by default
- show editor
- show caption/hashtags when present
- show export controls

## 16. Folder Structure

```txt
app/
  api/
    generate-carousel/
      route.ts
    image-proxy/
      route.ts
    resolve-image/
      route.ts
  globals.css
  layout.tsx
  page.tsx

components/
  carousel/
    CarouselPreview.tsx
    SlideCard.tsx
  editor/
    CarouselForm.tsx
    SlideEditor.tsx
  export/
    ExportActions.tsx
  ui/
    Alert.tsx
    Button.tsx
    Field.tsx
    Input.tsx
    Select.tsx
    Textarea.tsx

lib/
  cn.ts
  export.ts
  gemini.ts
  images.ts
  prompts.ts
  retry.ts
  schemas.ts

types/
  carousel.ts
```

## 17. Current Implementation Notes

- Next.js scripts use `--webpack` for `dev` and `build`.
- This avoids Turbopack file-lock problems seen in the OneDrive workspace.
- The app uses Gemini only from the server route.
- The browser never receives the Gemini API key.
- Relevant images are resolved server-side through Openverse and rendered through `/api/image-proxy`.
- AI-generated image creation remains out of scope for the MVP.

## 18. Definition of Done

The MVP is done when:

- User can paste text and configure options.
- App generates a carousel using Gemini.
- App validates request and response data.
- App retries transient Gemini failures with exponential backoff.
- User can preview all slides.
- User can edit slide copy.
- User can preview slides with relevant images when image search returns results.
- User can copy caption/hashtags.
- User can download selected slide PNG.
- User can download all slides as ZIP.
- App works without a database.
