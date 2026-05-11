import type { SlideElement } from "@/types/slide-elements";

export type CarouselSlideType =
  | "hook"
  | "problem"
  | "insight"
  | "steps"
  | "example"
  | "quote"
  | "stat"
  | "summary"
  | "cta";

export type CarouselTone =
  | "educational"
  | "bold"
  | "professional"
  | "friendly"
  | "inspirational"
  | "witty";

export type CarouselStyle =
  | "minimal"
  | "bold"
  | "creator"
  | "startup"
  | "luxury";

export type Platform = "instagram" | "linkedin";

export type ExportFormat = "png" | "zip" | "pdf";

export type TextDensity = "low" | "medium" | "high";

export type DimensionPresetId =
  | "instagram-portrait"
  | "instagram-square"
  | "linkedin-portrait"
  | "linkedin-square"
  | "linkedin-landscape";

export type DimensionPreset = {
  id: DimensionPresetId;
  platform: Platform;
  name: string;
  width: number;
  height: number;
  aspectRatio: string;
  recommended: boolean;
  exportFormats: ExportFormat[];
};

export type PlatformPreset = {
  id: Platform;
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
  defaultTone: CarouselTone;
  defaultStyle: CarouselStyle;
  defaultCTAStyle: string;
  aiGuidance: {
    hookStyle: string;
    bodyStyle: string;
    ctaStyle: string;
    pacing: string;
  };
};

export type PlatformTextLimits = {
  headlineMax: number;
  bodyMax: number;
  visualCueMax: number;
};

export type CarouselFormat = {
  platform: Platform;
  dimensionPresetId: DimensionPresetId;
  width: number;
  height: number;
  aspectRatio: string;
  exportFormats: ExportFormat[];
};

export type CarouselImagePlacement = "background" | "top" | "side" | "none";

export type CarouselImageFocalPoint =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right";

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

export const DEFAULT_SLIDE_WIDTH = 1080;
export const DEFAULT_SLIDE_HEIGHT = 1350;

export const DEFAULT_CAROUSEL_FORMAT: CarouselFormat = {
  platform: "instagram",
  dimensionPresetId: "instagram-portrait",
  width: DEFAULT_SLIDE_WIDTH,
  height: DEFAULT_SLIDE_HEIGHT,
  aspectRatio: "4:5",
  exportFormats: ["png", "zip"]
};

export const SLIDE_WIDTH = DEFAULT_SLIDE_WIDTH;
export const SLIDE_HEIGHT = DEFAULT_SLIDE_HEIGHT;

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

export type CarouselTheme = {
  style: CarouselStyle;
  palette: ColorPalette;
  font: FontPreset;
  background: BackgroundType;
  textSize: "small" | "medium" | "large";
};

export type CarouselSlide = {
  id: string;
  slideNumber: number;
  type: CarouselSlideType;
  headline: string;
  body: string;
  visualCue: string;
  layout: SlideLayout;
  visualElement: VisualElement;
  elements: SlideElement[];
  images: SlideImage[];
  imageQuery?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imagePlacement?: CarouselImagePlacement;
  imageFocalPoint?: CarouselImageFocalPoint;
  speakerNotes?: string;
  original?: {
    headline: string;
    body: string;
    visualCue: string;
    elements?: SlideElement[];
    images?: SlideImage[];
  };
};

export type CarouselResponse = {
  title: string;
  caption: string;
  hashtags: string[];
  format: CarouselFormat;
  theme: CarouselTheme;
  slides: CarouselSlide[];
};

export type GenerateCarouselInput = {
  sourceText: string;
  platform: Platform;
  dimensionPresetId: DimensionPresetId;
  audience?: string;
  tone: CarouselTone;
  slideCount: number;
  style: CarouselStyle;
  includeCaption: boolean;
  includeHashtags: boolean;
};

export type ApiSuccessResponse = {
  ok: true;
  data: CarouselResponse;
};

export type ApiErrorResponse = {
  ok: false;
  error: {
    code: string;
    message: string;
  };
};

export type GenerateCarouselApiResponse = ApiSuccessResponse | ApiErrorResponse;
