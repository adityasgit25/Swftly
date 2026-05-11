import type {
  CarouselFormat,
  CarouselResponse,
  CarouselSlide,
  CarouselTheme,
  SlideImage,
  VisualElement
} from "@/types/carousel";
import { DEFAULT_CAROUSEL_FORMAT } from "@/types/carousel";
import type {
  DecorationElement,
  DecorationKind,
  ElementFontPreset,
  ImageElement,
  LayerAction,
  ShapeElement,
  SlideElement,
  TextElement,
  TextRole
} from "@/types/slide-elements";

const DEFAULT_TEXT_FONT: ElementFontPreset = "inter";

type LegacySlideInput = Partial<CarouselSlide> &
  Pick<CarouselSlide, "headline" | "body" | "visualCue" | "type">;

export function isLegacySlide(slide: Partial<CarouselSlide>) {
  return !slide.elements || slide.elements.length === 0;
}

export function migrateCarouselToElements(
  carousel: CarouselResponse
): CarouselResponse {
  return {
    ...carousel,
    slides: carousel.slides.map((slide) =>
      migrateSlideToElements(slide, carousel.format, carousel.theme)
    )
  };
}

export function migrateSlideToElements(
  slide: LegacySlideInput,
  format: CarouselFormat = DEFAULT_CAROUSEL_FORMAT,
  theme?: CarouselTheme
): CarouselSlide {
  const existingElements = normalizeElements(slide.elements ?? []);
  const elements =
    existingElements.length > 0
      ? existingElements
      : createElementsFromLegacySlide(slide, format, theme);

  const migrated = {
    ...slide,
    id: slide.id ?? `slide-${Date.now()}`,
    slideNumber: slide.slideNumber ?? 1,
    layout: slide.layout ?? "centered",
    visualElement: slide.visualElement ?? "none",
    images: slide.images ?? [],
    elements,
    original:
      slide.original ??
      ({
        headline: slide.headline,
        body: slide.body,
        visualCue: slide.visualCue,
        elements: cloneElements(elements),
        images: slide.images ?? []
      } satisfies CarouselSlide["original"])
  } as CarouselSlide;

  return syncLegacyFieldsFromElements(migrated);
}

export function syncLegacyFieldsFromElements(slide: CarouselSlide) {
  const headline =
    findTextByRole(slide.elements, "headline")?.content ??
    findTextByRole(slide.elements, "cta")?.content ??
    findTextByRole(slide.elements, "quote")?.content;
  const body = findTextByRole(slide.elements, "body")?.content;
  const visualCue = findTextByRole(slide.elements, "label")?.content;
  const aiImage = slide.elements.find(
    (element): element is ImageElement =>
      element.type === "image" && element.source === "ai" && element.visible
  );

  return {
    ...slide,
    headline: headline ?? slide.headline,
    body: body ?? slide.body,
    visualCue: visualCue ?? slide.visualCue,
    imageUrl: aiImage?.src ?? slide.imageUrl
  };
}

export function updateElementsOnSlide(
  slide: CarouselSlide,
  elements: SlideElement[]
): CarouselSlide {
  return syncLegacyFieldsFromElements({
    ...slide,
    elements: normalizeElements(elements)
  });
}

export function updateTextRoleOnSlide(
  slide: CarouselSlide,
  role: TextRole,
  content: string
): CarouselSlide {
  return updateElementsOnSlide(
    {
      ...slide,
      [role === "headline" ? "headline" : role === "body" ? "body" : "visualCue"]:
        content
    },
    slide.elements.map((element) =>
      element.type === "text" &&
      (element.role === role ||
        (role === "headline" &&
          (element.role === "cta" || element.role === "quote")))
        ? { ...element, content }
        : element
    )
  );
}

export function duplicateElement(element: SlideElement): SlideElement {
  return {
    ...cloneElement(element),
    id: createElementId(element.type),
    x: element.x + 36,
    y: element.y + 36,
    zIndex: element.zIndex + 1,
    name: element.name ? `${element.name} Copy` : undefined
  };
}

export function applyLayerAction(
  elements: SlideElement[],
  elementId: string,
  action: LayerAction
) {
  const target = elements.find((element) => element.id === elementId);

  if (!target) {
    return elements;
  }

  const zIndexes = elements.map((element) => element.zIndex);
  const min = Math.min(...zIndexes);
  const max = Math.max(...zIndexes);

  return normalizeElements(
    elements.map((element) => {
      if (element.id !== elementId) {
        return element;
      }

      switch (action) {
        case "bring-forward":
          return { ...element, zIndex: element.zIndex + 1 };
        case "send-backward":
          return { ...element, zIndex: element.zIndex - 1 };
        case "bring-to-front":
          return { ...element, zIndex: max + 1 };
        case "send-to-back":
          return { ...element, zIndex: min - 1 };
      }
    })
  );
}

export function normalizeElements(elements: SlideElement[]) {
  return [...elements]
    .sort((first, second) => first.zIndex - second.zIndex)
    .map((element, index) => ({
      ...element,
      zIndex: index + 1,
      visible: element.visible ?? true,
      locked: element.locked ?? false,
      rotation: element.rotation ?? 0,
      opacity: element.opacity ?? 1
    }));
}

export function createUserImageElement({
  fileName,
  format,
  mimeType,
  src,
  zIndex
}: {
  fileName?: string;
  format: CarouselFormat;
  mimeType?: string;
  src: string;
  zIndex: number;
}): ImageElement {
  return {
    id: createElementId("image"),
    type: "image",
    source: "user",
    name: fileName ?? "Uploaded image",
    src,
    mimeType,
    fit: "cover",
    borderRadius: 32,
    x: Math.round(format.width * 0.13),
    y: Math.round(format.height * 0.22),
    width: Math.round(format.width * 0.74),
    height: Math.round(format.height * 0.37),
    rotation: 0,
    opacity: 1,
    zIndex,
    visible: true,
    locked: false
  };
}

export function createElementId(type: SlideElement["type"]) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${type}-${crypto.randomUUID()}`;
  }

  return `${type}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createElementsFromLegacySlide(
  slide: LegacySlideInput,
  format: CarouselFormat,
  theme?: CarouselTheme
) {
  const imagePlacement = slide.imagePlacement ?? "none";
  const hasBackgroundImage = Boolean(slide.imageUrl) && imagePlacement === "background";
  const palette = getElementPalette(theme, hasBackgroundImage);
  const layout = slide.layout ?? "centered";
  const isSide = slide.imagePlacement === "side";
  const isTop = slide.imagePlacement === "top";
  const isQuote = layout === "quote" || slide.type === "quote";
  const isChecklist =
    layout === "checklist" || slide.type === "steps" || slide.type === "summary";
  const textX = Math.round(format.width * 0.08);
  const textY = Math.round(
    isTop ? format.height * 0.42 : isQuote ? format.height * 0.29 : format.height * 0.31
  );
  const textWidth = Math.round(format.width * (isSide ? 0.53 : 0.82));
  const elements: SlideElement[] = [];

  if (slide.imageUrl && imagePlacement !== "none") {
    elements.push(createAiImageElement(slide, format));

    if (imagePlacement === "background") {
      elements.push({
        id: createElementId("shape"),
        type: "shape",
        source: "system",
        name: "Readability Overlay",
        shape: "rect",
        fill: "#050505",
        borderRadius: 0,
        x: 0,
        y: 0,
        width: format.width,
        height: format.height,
        rotation: 0,
        opacity: 0.54,
        zIndex: 2,
        visible: true,
        locked: true
      });
    }
  }

  elements.push(
    createDecorationElement({
      kind: mapVisualElement(slide.visualElement),
      slideNumber: slide.slideNumber ?? 1,
      color: palette.accent,
      x: textX,
      y: Math.max(72, textY - Math.round(format.height * 0.085)),
      zIndex: 10
    })
  );

  elements.push(
    createTextElement({
      role: slide.type === "cta" ? "cta" : isQuote ? "quote" : "headline",
      content: slide.headline,
      name: "Headline",
      x: textX,
      y: textY,
      width: textWidth,
      height: Math.round(format.height * 0.17),
      color: palette.foreground,
      fontSize: slide.type === "hook" || slide.type === "cta" ? 84 : 70,
      fontWeight: 900,
      align: isQuote ? "center" : "left",
      lineHeight: 1.04,
      zIndex: 20
    }),
    createTextElement({
      role: "body",
      content: slide.body,
      name: "Body",
      x: textX,
      y: textY + Math.round(format.height * (isChecklist ? 0.18 : 0.16)),
      width: Math.round(textWidth * 0.96),
      height: Math.round(format.height * 0.21),
      color: palette.muted,
      fontSize: isChecklist ? 31 : 34,
      fontWeight: isChecklist ? 700 : 600,
      align: isQuote ? "center" : "left",
      lineHeight: isChecklist ? 1.22 : 1.28,
      zIndex: 21
    }),
    createTextElement({
      role: "label",
      content: slide.visualCue,
      name: "Footer label",
      x: textX,
      y: Math.round(format.height * 0.89),
      width: Math.round(format.width * 0.7),
      height: Math.round(format.height * 0.07),
      color: palette.muted,
      fontSize: 23,
      fontWeight: 700,
      align: "left",
      lineHeight: 1.15,
      zIndex: 22
    })
  );

  elements.push(
    createDecorationElement({
      kind: "arrow",
      slideNumber: slide.slideNumber ?? 1,
      color: palette.accent,
      x: Math.round(format.width * 0.86),
      y: Math.round(format.height * 0.885),
      zIndex: 23
    })
  );

  for (const image of slide.images ?? []) {
    elements.push(imageToElement(image));
  }

  return normalizeElements(elements);
}

function createAiImageElement(
  slide: LegacySlideInput,
  format: CarouselFormat
): ImageElement {
  const placement = slide.imagePlacement ?? "background";
  const box =
    placement === "top"
      ? {
          x: Math.round(format.width * 0.08),
          y: Math.round(format.height * 0.14),
          width: Math.round(format.width * 0.84),
          height: Math.round(format.height * 0.2)
        }
      : placement === "side"
        ? {
            x: Math.round(format.width * 0.64),
            y: Math.round(format.height * 0.28),
            width: Math.round(format.width * 0.29),
            height: Math.round(format.height * 0.32)
          }
        : {
            x: 0,
            y: 0,
            width: format.width,
            height: format.height
          };

  return {
    id: createElementId("image"),
    type: "image",
    source: "ai",
    name: "AI Image",
    src: slide.imageUrl ?? "",
    alt: slide.imageAlt,
    aiPrompt: slide.imageQuery,
    fit: "cover",
    borderRadius: placement === "background" ? 0 : 28,
    rotation: 0,
    opacity: 1,
    zIndex: placement === "background" ? 1 : 8,
    visible: true,
    locked: false,
    ...box
  };
}

function imageToElement(image: SlideImage): ImageElement {
  return {
    id: image.id,
    type: "image",
    source: "user",
    name: image.name ?? "Uploaded image",
    src: image.src,
    mimeType: image.mimeType,
    fit: image.fit,
    borderRadius: image.borderRadius,
    x: image.x,
    y: image.y,
    width: image.width,
    height: image.height,
    rotation: image.rotation,
    opacity: image.opacity,
    zIndex: image.zIndex,
    visible: true,
    locked: image.locked ?? false
  };
}

function createTextElement({
  align,
  color,
  content,
  fontSize,
  fontWeight,
  height,
  lineHeight,
  name,
  role,
  width,
  x,
  y,
  zIndex
}: {
  align: TextElement["style"]["align"];
  color: string;
  content: string;
  fontSize: number;
  fontWeight: TextElement["style"]["fontWeight"];
  height: number;
  lineHeight: number;
  name: string;
  role: TextRole;
  width: number;
  x: number;
  y: number;
  zIndex: number;
}): TextElement {
  return {
    id: createElementId("text"),
    type: "text",
    source: "ai",
    name,
    role,
    content,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    zIndex,
    visible: true,
    locked: false,
    style: {
      fontFamily: DEFAULT_TEXT_FONT,
      fontSize,
      fontWeight,
      color,
      align,
      lineHeight,
      letterSpacing: 0,
      textTransform: "none"
    }
  };
}

function createDecorationElement({
  color,
  kind,
  slideNumber,
  x,
  y,
  zIndex
}: {
  color: string;
  kind: DecorationKind;
  slideNumber: number;
  x: number;
  y: number;
  zIndex: number;
}): DecorationElement | ShapeElement {
  if (kind === "underline") {
    return {
      id: createElementId("shape"),
      type: "shape",
      source: "ai",
      name: "AI Underline",
      shape: "highlight",
      fill: color,
      borderRadius: 8,
      x,
      y: y + 52,
      width: 130,
      height: 12,
      rotation: 0,
      opacity: 1,
      zIndex,
      visible: true,
      locked: false
    };
  }

  return {
    id: createElementId("decoration"),
    type: "decoration",
    source: "ai",
    name: kind === "badge" ? `Slide ${slideNumber} Badge` : "AI Decoration",
    decoration: kind,
    color,
    strokeWidth: 6,
    x,
    y,
    width: kind === "arrow" ? 70 : 90,
    height: kind === "arrow" ? 70 : 90,
    rotation: 0,
    opacity: 1,
    zIndex,
    visible: true,
    locked: false
  };
}

function mapVisualElement(element: VisualElement | undefined): DecorationKind {
  switch (element) {
    case "number-badge":
      return "badge";
    case "quote-mark":
      return "quote-mark";
    case "arrow":
      return "arrow";
    case "checkmarks":
      return "checkmark";
    case "warning":
      return "warning";
    case "sparkle":
      return "sparkle";
    case "circle-highlight":
      return "circle-highlight";
    case "underline":
      return "underline";
    case "divider":
      return "underline";
    case "none":
    default:
      return "underline";
  }
}

function getElementPalette(theme: CarouselTheme | undefined, hasImage: boolean) {
  if (hasImage) {
    return {
      foreground: "#ffffff",
      muted: "rgba(255,255,255,0.82)",
      accent: "#5eead4"
    };
  }

  switch (theme?.style) {
    case "minimal":
    case "creator":
      return {
        foreground: "#0a0a0a",
        muted: "#525252",
        accent: theme.style === "creator" ? "#f43f5e" : "#0a0a0a"
      };
    default:
      return {
        foreground: "#ffffff",
        muted: "#d4d4d4",
        accent: "#5eead4"
      };
  }
}

function findTextByRole(elements: SlideElement[], role: TextRole) {
  return elements.find(
    (element): element is TextElement =>
      element.type === "text" && element.role === role && element.visible
  );
}

function cloneElements(elements: SlideElement[]) {
  return elements.map(cloneElement);
}

function cloneElement<TElement extends SlideElement>(element: TElement): TElement {
  return JSON.parse(JSON.stringify(element)) as TElement;
}
