import type {
  CarouselResponse,
  CarouselFormat,
  CarouselSlide,
  CarouselSlideType,
  CarouselTheme,
  SlideImage,
  SlideLayout,
  VisualElement
} from "@/types/carousel";
import { DEFAULT_CAROUSEL_FORMAT } from "@/types/carousel";
import { migrateSlideToElements } from "@/lib/slide-migrations";

export const DEFAULT_CAROUSEL_THEME: CarouselTheme = {
  style: "startup",
  palette: "midnight",
  font: "inter",
  background: "solid",
  textSize: "medium"
};

export const DEFAULT_FORMAT: CarouselFormat = DEFAULT_CAROUSEL_FORMAT;

export function getDefaultLayoutForType(type: CarouselSlideType): SlideLayout {
  switch (type) {
    case "hook":
      return "top-heavy";
    case "problem":
      return "split";
    case "steps":
      return "checklist";
    case "quote":
      return "quote";
    case "stat":
      return "stat-highlight";
    case "cta":
      return "cta";
    case "example":
      return "image-focus";
    case "insight":
    case "summary":
    default:
      return "centered";
  }
}

export function getDefaultVisualElementForType(
  type: CarouselSlideType
): VisualElement {
  switch (type) {
    case "problem":
      return "warning";
    case "steps":
      return "checkmarks";
    case "quote":
      return "quote-mark";
    case "stat":
      return "number-badge";
    case "cta":
      return "arrow";
    case "insight":
      return "sparkle";
    case "summary":
      return "divider";
    case "hook":
    case "example":
    default:
      return "underline";
  }
}

export function ensureEditableSlide(
  slide: Partial<CarouselSlide> &
    Pick<CarouselSlide, "headline" | "body" | "visualCue" | "type">,
  index: number,
  captureOriginal = false,
  format: CarouselFormat = DEFAULT_FORMAT,
  theme?: CarouselTheme
): CarouselSlide {
  const images = normalizeImages(slide.images);
  const editableSlide = {
    ...slide,
    id: slide.id || `slide-${index + 1}`,
    slideNumber: index + 1,
    layout: slide.layout ?? getDefaultLayoutForType(slide.type),
    visualElement:
      slide.visualElement ?? getDefaultVisualElementForType(slide.type),
    images,
    original:
      slide.original ??
      (captureOriginal
        ? {
            headline: slide.headline,
            body: slide.body,
            visualCue: slide.visualCue,
            elements: slide.elements,
            images
          }
        : undefined)
  };

  return migrateSlideToElements(editableSlide, format, theme);
}

export function ensureEditableCarousel(
  carousel: CarouselResponse
): CarouselResponse {
  return {
    ...carousel,
    format: carousel.format ?? DEFAULT_FORMAT,
    theme: carousel.theme ?? DEFAULT_CAROUSEL_THEME,
    slides: renumberSlides(carousel.slides).map((slide) =>
      migrateSlideToElements(slide, carousel.format ?? DEFAULT_FORMAT, carousel.theme)
    )
  };
}

export function renumberSlides(slides: CarouselSlide[]) {
  return slides.map((slide, index) =>
    ensureEditableSlide(
      {
        ...slide,
        slideNumber: index + 1
      },
      index
    )
  );
}

export function duplicateSlide(slide: CarouselSlide, index: number) {
  return ensureEditableSlide(
    {
      ...slide,
      id: `${slide.id}-copy-${Date.now()}`,
      images: slide.images.map((image) => ({
        ...image,
        id: `${image.id}-copy-${Date.now()}`
      }))
    },
    index
  );
}

function normalizeImages(images: SlideImage[] | undefined) {
  return (images ?? []).map((image, index) => ({
    ...image,
    zIndex: image.zIndex ?? 12 + index,
    rotation: image.rotation ?? 0,
    opacity: image.opacity ?? 1,
    borderRadius: image.borderRadius ?? 32,
    fit: image.fit ?? "cover"
  }));
}
