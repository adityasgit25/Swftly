# AI Rewrite Spec

Spec version: v0.1
Last updated: 2026-05-11
Status: Draft

---

## Goal

Let users improve a selected slide with AI without losing manual edits or uploaded images.

## Planned API

```txt
POST /api/rewrite-slide
```

## Request

```ts
type RewriteSlideRequest = {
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
};
```

## Response

```ts
type RewriteSlideResponse = {
  ok: true;
  data: {
    headline: string;
    body: string;
    visualCue: string;
    alternatives?: Array<{
      headline: string;
      body: string;
      visualCue: string;
    }>;
  };
};
```

## Rules

- Do not remove or modify uploaded images.
- Preserve slide type unless the requested action implies a hook or CTA improvement.
- Preserve layout and theme.
- Reuse Gemini retry helpers.
- Return validation errors with structured API errors.

## Status

Planned.



