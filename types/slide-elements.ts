export type SlideElementType = "text" | "image" | "shape" | "decoration";

export type ElementSource = "ai" | "user" | "system";

export type TextRole =
  | "headline"
  | "body"
  | "cta"
  | "caption"
  | "label"
  | "badge"
  | "quote";

export type TextAlign = "left" | "center" | "right";

export type TextTransform = "none" | "uppercase" | "lowercase" | "titlecase";

export type ElementFontPreset =
  | "inter"
  | "poppins"
  | "dm-sans"
  | "space-grotesk"
  | "playfair"
  | "montserrat"
  | "manrope";

export type ElementFontWeight = 400 | 500 | 600 | 700 | 800 | 900;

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

export type TextElement = BaseSlideElement & {
  type: "text";
  role: TextRole;
  content: string;
  style: {
    fontFamily: ElementFontPreset;
    fontSize: number;
    fontWeight: ElementFontWeight;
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

export type SlideElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | DecorationElement;

export type LayerAction =
  | "bring-forward"
  | "send-backward"
  | "bring-to-front"
  | "send-to-back";

export const FONT_PRESETS: Array<{
  id: ElementFontPreset;
  label: string;
  cssFamily: string;
}> = [
  { id: "inter", label: "Inter", cssFamily: "Inter, sans-serif" },
  { id: "poppins", label: "Poppins", cssFamily: "Poppins, sans-serif" },
  { id: "dm-sans", label: "DM Sans", cssFamily: "DM Sans, sans-serif" },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    cssFamily: "Space Grotesk, sans-serif"
  },
  {
    id: "playfair",
    label: "Playfair Display",
    cssFamily: "Playfair Display, serif"
  },
  { id: "montserrat", label: "Montserrat", cssFamily: "Montserrat, sans-serif" },
  { id: "manrope", label: "Manrope", cssFamily: "Manrope, sans-serif" }
];

export const FONT_SIZE_PRESETS = {
  small: 36,
  medium: 48,
  large: 64,
  xl: 82,
  "2xl": 104
} as const;

export function getElementFontFamily(font: ElementFontPreset) {
  return (
    FONT_PRESETS.find((preset) => preset.id === font)?.cssFamily ??
    "Inter, sans-serif"
  );
}
