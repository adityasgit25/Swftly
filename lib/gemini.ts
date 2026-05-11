import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  DEFAULT_CAROUSEL_THEME,
  ensureEditableSlide,
  getDefaultLayoutForType,
  getDefaultVisualElementForType
} from "@/lib/carousel-defaults";
import { enrichCarouselWithImages } from "@/lib/images";
import { createCarouselFormat } from "@/lib/platform-presets";
import { buildCarouselPrompt, parseGeminiJson } from "@/lib/prompts";
import {
  getStatusCode,
  isGeminiOverloadedError,
  isTransientGeminiError,
  withExponentialRetry
} from "@/lib/retry";
import { carouselContentSchema } from "@/lib/schemas";
import type {
  CarouselResponse,
  CarouselSlide,
  GenerateCarouselInput
} from "@/types/carousel";

export class CarouselGenerationError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 500, cause?: unknown) {
    super(message);
    this.name = "CarouselGenerationError";
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

export async function generateCarouselWithGemini(
  input: GenerateCarouselInput
): Promise<CarouselResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new CarouselGenerationError(
      "MISSING_API_KEY",
      "The Gemini API key is missing on the server.",
      500
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildCarouselPrompt(input);

  let response: unknown;

  try {
    response = await withExponentialRetry(
      () =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.75
          }
        }),
      {
        maxAttempts: 4,
        baseDelayMs: 700,
        jitterMs: 600,
        shouldRetry: isTransientGeminiError
      }
    );
  } catch (error) {
    const statusCode = getStatusCode(error);

    if (statusCode === 429 || isGeminiOverloadedError(error)) {
      throw new CarouselGenerationError(
        "RATE_LIMITED",
        "Gemini is temporarily overloaded. Please try again.",
        429,
        error
      );
    }

    throw new CarouselGenerationError(
      "PROVIDER_ERROR",
      "Gemini could not generate the carousel right now. Please try again.",
      502,
      error
    );
  }

  const responseText = extractGeminiText(response);

  if (!responseText) {
    throw new CarouselGenerationError(
      "CONTENT_REJECTED",
      "Gemini did not return usable carousel content for this input.",
      400
    );
  }

  let parsedJson: unknown;

  try {
    parsedJson = parseGeminiJson(responseText);
  } catch (error) {
    throw new CarouselGenerationError(
      "INVALID_JSON",
      "The AI returned invalid JSON. Please regenerate.",
      502,
      error
    );
  }

  const parsed = carouselContentSchema.safeParse(parsedJson);

  if (!parsed.success) {
    throw new CarouselGenerationError(
      "INVALID_SCHEMA",
      "The AI returned an invalid carousel format. Please regenerate.",
      502,
      z.treeifyError(parsed.error)
    );
  }

  if (parsed.data.slides.length !== input.slideCount) {
    throw new CarouselGenerationError(
      "INVALID_SLIDE_COUNT",
      "The AI returned the wrong number of slides. Please regenerate.",
      502
    );
  }

  const slides = parsed.data.slides.map(sanitizeGeneratedSlide);
  const format = createCarouselFormat(input.platform, input.dimensionPresetId);
  const theme = {
    ...DEFAULT_CAROUSEL_THEME,
    ...parsed.data.theme,
    style: input.style
  };
  const carousel: CarouselResponse = {
    ...parsed.data,
    format,
    theme,
    caption: input.includeCaption ? parsed.data.caption : "",
    hashtags: input.includeHashtags ? parsed.data.hashtags : [],
    slides: slides.map((slide, index) => ({
      ...slide,
      id: slide.id || `slide-${index + 1}`,
      slideNumber: index + 1,
      layout: slide.layout ?? getDefaultLayoutForType(slide.type),
      visualElement:
        slide.visualElement ?? getDefaultVisualElementForType(slide.type),
      elements: [],
      images: []
    }))
  };

  const enrichedCarousel = await enrichCarouselWithImages(carousel);

  return {
    ...enrichedCarousel,
    slides: enrichedCarousel.slides.map((slide, index) =>
      ensureEditableSlide(slide, index, false, format, theme)
    )
  };
}

function sanitizeGeneratedSlide<
  TSlide extends Pick<CarouselSlide, "type" | "headline" | "body" | "visualCue">
>(slide: TSlide): TSlide {
  return {
    ...slide,
    headline: polishGeneratedCopy(slide.headline),
    body: polishGeneratedCopy(slide.body),
    visualCue: sanitizeVisualCue(slide.visualCue, slide.type)
  };
}

function polishGeneratedCopy(value: string) {
  return value
    .replace(/[\u{1f300}-\u{1faff}\u{2600}-\u{27bf}]/gu, "")
    .replace(/\bcrazy\b/gi, "very")
    .replace(/\binsane\b/gi, "high")
    .replace(/\bmind[- ]blowing\b/gi, "surprising")
    .replace(/\bsecret\b/gi, "reason")
    .replace(/\bunlock\b/gi, "see")
    .replace(/\bexploding brain emoji\b/gi, "key idea")
    .replace(/\b[A-Z]{4,}\b/g, normalizeAllCapsWord)
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeVisualCue(value: string, type: CarouselSlide["type"]) {
  const polished = polishGeneratedCopy(value)
    .replace(/\bemoji\b/gi, "")
    .replace(/\bicon\b/gi, "")
    .trim();
  const lowered = polished.toLowerCase();

  if (
    !polished ||
    lowered.includes("brain") ||
    lowered.includes("exploding") ||
    lowered.includes("emoji")
  ) {
    return fallbackVisualCue(type);
  }

  return polished.split(/\s+/).slice(0, 5).join(" ");
}

function fallbackVisualCue(type: CarouselSlide["type"]) {
  const labels: Record<CarouselSlide["type"], string> = {
    hook: "Key idea",
    problem: "Common trap",
    insight: "Core insight",
    steps: "Action steps",
    example: "Real example",
    quote: "Notable line",
    stat: "Key metric",
    summary: "Main takeaway",
    cta: "Next step"
  };

  return labels[type];
}

function normalizeAllCapsWord(value: string) {
  const acronyms = new Set([
    "AI",
    "API",
    "CPU",
    "CSS",
    "GPU",
    "HTML",
    "HTTP",
    "JSON",
    "RAM",
    "SQL",
    "UI",
    "UX"
  ]);

  return acronyms.has(value) ? value : value.toLowerCase();
}

function extractGeminiText(response: unknown) {
  if (!response || typeof response !== "object") {
    return "";
  }

  const text = (response as { text?: unknown }).text;

  if (typeof text === "string") {
    return text;
  }

  if (typeof text === "function") {
    const value = text.call(response);
    return typeof value === "string" ? value : "";
  }

  const candidates = (response as { candidates?: Array<unknown> }).candidates;
  const firstCandidate = candidates?.[0] as
    | {
        content?: {
          parts?: Array<{ text?: unknown }>;
        };
      }
    | undefined;

  const parts = firstCandidate?.content?.parts ?? [];
  return parts
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim();
}
