import { z } from "zod";
import {
  clampSlideCountForPlatform,
  createCarouselFormat,
  getDefaultDimensionForPlatform,
  getDefaultStyleForPlatform,
  getDefaultToneForPlatform,
  getDimensionPreset,
  getPlatformPreset
} from "@/lib/platform-presets";

export const carouselToneSchema = z.enum([
  "educational",
  "bold",
  "professional",
  "friendly",
  "inspirational",
  "witty"
]);

export const carouselStyleSchema = z.enum([
  "minimal",
  "bold",
  "creator",
  "startup",
  "luxury"
]);

export const platformSchema = z.enum(["instagram", "linkedin"]);

export const dimensionPresetIdSchema = z.enum([
  "instagram-portrait",
  "instagram-square",
  "linkedin-portrait",
  "linkedin-square",
  "linkedin-landscape"
]);

export const exportFormatSchema = z.enum(["png", "zip", "pdf"]);

export const carouselFormatSchema = z.object({
  platform: platformSchema,
  dimensionPresetId: dimensionPresetIdSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  aspectRatio: z.string().trim().min(1),
  exportFormats: z.array(exportFormatSchema).min(1)
});

export const carouselSlideTypeSchema = z.enum([
  "hook",
  "problem",
  "insight",
  "steps",
  "example",
  "quote",
  "stat",
  "summary",
  "cta"
]);

export const carouselImagePlacementSchema = z.enum([
  "background",
  "top",
  "side",
  "none"
]);

export const carouselImageFocalPointSchema = z.enum([
  "center",
  "top",
  "bottom",
  "left",
  "right"
]);

export const slideLayoutSchema = z.enum([
  "centered",
  "split",
  "top-heavy",
  "big-number",
  "quote",
  "checklist",
  "stat-highlight",
  "before-after",
  "image-focus",
  "text-over-image",
  "cta"
]);

export const colorPaletteSchema = z.enum([
  "midnight",
  "cream",
  "electric",
  "forest",
  "rose",
  "mono",
  "sunset"
]);

export const fontPresetSchema = z.enum([
  "inter",
  "space-grotesk",
  "playfair",
  "poppins",
  "dm-sans"
]);

export const backgroundTypeSchema = z.enum([
  "solid",
  "gradient",
  "grid",
  "noise",
  "blob",
  "minimal-pattern"
]);

export const visualElementSchema = z.enum([
  "none",
  "number-badge",
  "quote-mark",
  "arrow",
  "checkmarks",
  "warning",
  "sparkle",
  "circle-highlight",
  "underline",
  "divider"
]);

export const imageFitModeSchema = z.enum(["cover", "contain", "stretch"]);

const baseSlideElementSchema = z.object({
  id: z.string().trim().min(1).max(120),
  source: z.enum(["ai", "user", "system"]),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  rotation: z.number().finite().default(0),
  opacity: z.number().finite().min(0).max(1).default(1),
  zIndex: z.number().finite(),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  name: z.string().trim().max(120).optional()
});

const textElementSchema = baseSlideElementSchema.extend({
  type: z.literal("text"),
  role: z.enum(["headline", "body", "cta", "caption", "label", "badge", "quote"]),
  content: z.string().max(1200),
  style: z.object({
    fontFamily: z.enum([
      "inter",
      "poppins",
      "dm-sans",
      "space-grotesk",
      "playfair",
      "montserrat",
      "manrope"
    ]),
    fontSize: z.number().finite().positive(),
    fontWeight: z.union([
      z.literal(400),
      z.literal(500),
      z.literal(600),
      z.literal(700),
      z.literal(800),
      z.literal(900)
    ]),
    color: z.string().trim().min(1).max(40),
    align: z.enum(["left", "center", "right"]),
    lineHeight: z.number().finite().min(0.8).max(2.5),
    letterSpacing: z.number().finite().min(-8).max(20),
    textTransform: z.enum(["none", "uppercase", "lowercase", "titlecase"]),
    backgroundColor: z.string().trim().max(40).optional(),
    backgroundOpacity: z.number().finite().min(0).max(1).optional(),
    borderRadius: z.number().finite().min(0).optional(),
    shadow: z
      .object({
        enabled: z.boolean(),
        color: z.string().trim().min(1).max(40),
        blur: z.number().finite().min(0).max(80),
        offsetX: z.number().finite().min(-80).max(80),
        offsetY: z.number().finite().min(-80).max(80),
        opacity: z.number().finite().min(0).max(1)
      })
      .optional()
  })
});

const imageElementSchema = baseSlideElementSchema.extend({
  type: z.literal("image"),
  src: z.string().trim().min(1),
  alt: z.string().trim().max(180).optional(),
  mimeType: z.string().trim().max(80).optional(),
  fit: imageFitModeSchema,
  borderRadius: z.number().finite().min(0),
  aiPrompt: z.string().trim().max(180).optional()
});

const shapeElementSchema = baseSlideElementSchema.extend({
  type: z.literal("shape"),
  shape: z.enum(["rect", "circle", "line", "blob", "highlight", "divider"]),
  fill: z.string().trim().min(1).max(40),
  stroke: z.string().trim().max(40).optional(),
  strokeWidth: z.number().finite().min(0).optional(),
  borderRadius: z.number().finite().min(0).optional()
});

const decorationElementSchema = baseSlideElementSchema.extend({
  type: z.literal("decoration"),
  decoration: z.enum([
    "arrow",
    "sparkle",
    "quote-mark",
    "underline",
    "circle-highlight",
    "checkmark",
    "warning",
    "badge"
  ]),
  color: z.string().trim().min(1).max(40),
  strokeWidth: z.number().finite().min(0).optional()
});

export const slideElementSchema = z.discriminatedUnion("type", [
  textElementSchema,
  imageElementSchema,
  shapeElementSchema,
  decorationElementSchema
]);

export const carouselThemeSchema = z
  .object({
    style: carouselStyleSchema.default("startup"),
    palette: colorPaletteSchema.default("midnight"),
    font: fontPresetSchema.default("inter"),
    background: backgroundTypeSchema.default("solid"),
    textSize: z.enum(["small", "medium", "large"]).default("medium")
  })
  .default({
    style: "startup",
    palette: "midnight",
    font: "inter",
    background: "solid",
    textSize: "medium"
  });

export const slideImageSchema = z.object({
  id: z.string().trim().min(1).max(96),
  src: z.string().trim().min(1),
  name: z.string().trim().max(180).optional(),
  mimeType: z.string().trim().max(80).optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  rotation: z.number().finite().default(0),
  opacity: z.number().finite().min(0).max(1).default(1),
  borderRadius: z.number().finite().min(0).default(32),
  fit: imageFitModeSchema.default("cover"),
  zIndex: z.number().finite().default(10),
  locked: z.boolean().optional()
});

const optionalShortText = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  },
  z.string().max(120).optional()
);

export const generateCarouselRequestSchema = z
  .object({
    sourceText: z
      .string()
      .trim()
      .min(200, "Please paste at least 200 characters."),
    platform: platformSchema.default("instagram"),
    dimensionPresetId: dimensionPresetIdSchema.optional(),
    audience: optionalShortText,
    tone: carouselToneSchema.optional(),
    slideCount: z.coerce.number().int().optional(),
    style: carouselStyleSchema.optional(),
    includeCaption: z.boolean().default(true),
    includeHashtags: z.boolean().default(true)
  })
  .strict()
  .superRefine((data, context) => {
    const dimensionPreset =
      data.dimensionPresetId === undefined
        ? getDefaultDimensionForPlatform(data.platform)
        : getDimensionPreset(data.dimensionPresetId);

    if (!dimensionPreset) {
      context.addIssue({
        code: "custom",
        message: "Unknown dimension preset.",
        path: ["dimensionPresetId"]
      });
      return;
    }

    if (dimensionPreset.platform !== data.platform) {
      context.addIssue({
        code: "custom",
        message: "Dimension preset does not match platform.",
        path: ["dimensionPresetId"]
      });
    }
  })
  .transform((data) => ({
    ...data,
    dimensionPresetId:
      data.dimensionPresetId ??
      getDefaultDimensionForPlatform(data.platform).id,
    tone: data.tone ?? getDefaultToneForPlatform(data.platform),
    slideCount: clampSlideCountForPlatform(
      data.slideCount ??
        getPlatformPreset(data.platform).recommendedSlideCount.default,
      data.platform
    ),
    style: data.style ?? getDefaultStyleForPlatform(data.platform)
  }));

export const carouselSlideSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    slideNumber: z.number().int().min(1).max(12),
    type: carouselSlideTypeSchema,
    headline: z.string().trim().min(1).max(140),
    body: z.string().trim().min(1).max(500),
    visualCue: z.string().trim().min(1).max(180),
    layout: slideLayoutSchema.optional(),
    visualElement: visualElementSchema.optional(),
    elements: z.array(slideElementSchema).default([]),
    images: z.array(slideImageSchema).max(3).default([]),
    imageQuery: z.string().trim().min(2).max(120).optional(),
    imageUrl: z.string().trim().url().optional(),
    imageAlt: z.string().trim().max(160).optional(),
    imageCredit: z.string().trim().max(180).optional(),
    imageSourceUrl: z.string().trim().url().optional(),
    imagePlacement: carouselImagePlacementSchema.optional(),
    imageFocalPoint: carouselImageFocalPointSchema.optional(),
    speakerNotes: z.string().trim().max(500).optional(),
    original: z
      .object({
        headline: z.string().trim().min(1).max(140),
        body: z.string().trim().min(1).max(500),
        visualCue: z.string().trim().min(1).max(180),
        elements: z.array(slideElementSchema).optional(),
        images: z.array(slideImageSchema).max(3).optional()
      })
      .optional()
  })
  .strict();

const generatedCarouselSlideSchema = carouselSlideSchema
  .extend({
    id: z.string().trim().min(1).max(64).optional(),
    slideNumber: z.number().int().min(1).max(12).optional()
  })
  .strip();

const hashtagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^#?[a-z0-9_]+$/, "Hashtags must be lowercase and contain no spaces.")
  .transform((value) => (value.startsWith("#") ? value : `#${value}`));

export const carouselResponseSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    caption: z.string().trim().max(2200).default(""),
    hashtags: z.array(hashtagSchema).max(20).default([]),
    format: carouselFormatSchema.default(createCarouselFormat("instagram")),
    theme: carouselThemeSchema,
    slides: z.array(carouselSlideSchema).min(3).max(12)
  })
  .strict();

export const carouselContentSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    caption: z.string().trim().max(2200).default(""),
    hashtags: z.array(hashtagSchema).max(20).default([]),
    theme: carouselThemeSchema.optional(),
    slides: z.array(generatedCarouselSlideSchema).min(3).max(12)
  })
  .strip();

export const apiSuccessResponseSchema = z.object({
  ok: z.literal(true),
  data: carouselResponseSchema
});

export const apiErrorResponseSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string()
  })
});

export type GenerateCarouselRequest = z.infer<
  typeof generateCarouselRequestSchema
>;
