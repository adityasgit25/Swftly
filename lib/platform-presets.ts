import type {
  CarouselFormat,
  CarouselStyle,
  CarouselTone,
  DimensionPreset,
  DimensionPresetId,
  Platform,
  PlatformPreset,
  PlatformTextLimits
} from "@/types/carousel";

export const PLATFORM_DIMENSION_PRESETS = [
  {
    id: "instagram-portrait",
    platform: "instagram",
    name: "Instagram Portrait",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    recommended: true,
    exportFormats: ["png", "zip"]
  },
  {
    id: "instagram-square",
    platform: "instagram",
    name: "Instagram Square",
    width: 1080,
    height: 1080,
    aspectRatio: "1:1",
    recommended: false,
    exportFormats: ["png", "zip"]
  },
  {
    id: "linkedin-portrait",
    platform: "linkedin",
    name: "LinkedIn Portrait",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    recommended: true,
    exportFormats: ["png", "zip", "pdf"]
  },
  {
    id: "linkedin-square",
    platform: "linkedin",
    name: "LinkedIn Square",
    width: 1080,
    height: 1080,
    aspectRatio: "1:1",
    recommended: false,
    exportFormats: ["png", "zip", "pdf"]
  },
  {
    id: "linkedin-landscape",
    platform: "linkedin",
    name: "LinkedIn Landscape",
    width: 1920,
    height: 1080,
    aspectRatio: "16:9",
    recommended: false,
    exportFormats: ["png", "zip", "pdf"]
  }
] as const satisfies readonly DimensionPreset[];

export const PLATFORM_PRESETS: Record<Platform, PlatformPreset> = {
  instagram: {
    id: "instagram",
    platform: "instagram",
    label: "Instagram",
    description: "Best for short, visual, swipe-worthy creator carousels.",
    defaultDimensionPresetId: "instagram-portrait",
    availableDimensionPresetIds: ["instagram-portrait", "instagram-square"],
    recommendedSlideCount: {
      min: 5,
      default: 7,
      max: 10
    },
    textDensity: "low",
    defaultTone: "bold",
    defaultStyle: "startup",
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
    description:
      "Best for professional, educational, authority-building carousels.",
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

export const PLATFORM_TEXT_LIMITS: Record<Platform, PlatformTextLimits> = {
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

export function getPlatformPreset(platform: Platform) {
  return PLATFORM_PRESETS[platform];
}

export function getDimensionPreset(id: DimensionPresetId) {
  return PLATFORM_DIMENSION_PRESETS.find((preset) => preset.id === id);
}

export function getRequiredDimensionPreset(id: DimensionPresetId) {
  const preset = getDimensionPreset(id);

  if (!preset) {
    throw new Error(`Unknown dimension preset: ${id}`);
  }

  return preset;
}

export function getDefaultDimensionForPlatform(platform: Platform) {
  return getRequiredDimensionPreset(PLATFORM_PRESETS[platform].defaultDimensionPresetId);
}

export function getDimensionPresetsForPlatform(platform: Platform) {
  return PLATFORM_DIMENSION_PRESETS.filter((preset) => preset.platform === platform);
}

export function createCarouselFormat(
  platform: Platform,
  dimensionPresetId?: DimensionPresetId
): CarouselFormat {
  const preset = dimensionPresetId
    ? getRequiredDimensionPreset(dimensionPresetId)
    : getDefaultDimensionForPlatform(platform);

  return {
    platform,
    dimensionPresetId: preset.id,
    width: preset.width,
    height: preset.height,
    aspectRatio: preset.aspectRatio,
    exportFormats: [...preset.exportFormats]
  };
}

export function clampSlideCountForPlatform(count: number, platform: Platform) {
  const rules = PLATFORM_PRESETS[platform].recommendedSlideCount;
  return Math.min(Math.max(count, rules.min), rules.max);
}

export function getDefaultToneForPlatform(platform: Platform): CarouselTone {
  return PLATFORM_PRESETS[platform].defaultTone;
}

export function getDefaultStyleForPlatform(platform: Platform): CarouselStyle {
  return PLATFORM_PRESETS[platform].defaultStyle;
}
