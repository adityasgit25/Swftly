"use client";

/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, PointerEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Quote,
  Sparkles
} from "lucide-react";
import { DEFAULT_CAROUSEL_THEME } from "@/lib/carousel-defaults";
import { cn } from "@/lib/cn";
import type {
  CarouselFormat,
  CarouselTheme,
  CarouselImageFocalPoint,
  CarouselImagePlacement,
  CarouselSlide,
  CarouselSlideType,
  CarouselStyle,
  SlideImage,
  SlideLayout,
  VisualElement
} from "@/types/carousel";
import { DEFAULT_CAROUSEL_FORMAT } from "@/types/carousel";
import type {
  DecorationElement,
  ImageElement,
  ShapeElement,
  SlideElement,
  TextElement
} from "@/types/slide-elements";
import { getElementFontFamily } from "@/types/slide-elements";

type SlideCardProps = {
  slide: CarouselSlide;
  style: CarouselStyle;
  format?: CarouselFormat;
  theme?: CarouselTheme;
  selected?: boolean;
  editable?: boolean;
  selectedImageId?: string | null;
  onSelectImage?: (imageId: string | null) => void;
  onChangeImage?: (image: SlideImage) => void;
};

type Preset = {
  shell: string;
  accent: string;
  chip: string;
  subtle: string;
  footer: string;
  rule: string;
  imageBorder: string;
};

const presets: Record<CarouselStyle, Preset> = {
  minimal: {
    shell: "border-neutral-200 bg-neutral-50 text-neutral-950",
    accent: "bg-neutral-950 text-white",
    chip: "border-neutral-300 bg-white text-neutral-700",
    subtle: "text-neutral-600",
    footer: "text-neutral-500",
    rule: "bg-neutral-300",
    imageBorder: "border-neutral-300"
  },
  bold: {
    shell: "border-lime-300 bg-neutral-950 text-white",
    accent: "bg-lime-300 text-neutral-950",
    chip: "border-lime-300/60 bg-lime-300/10 text-lime-100",
    subtle: "text-neutral-300",
    footer: "text-lime-200",
    rule: "bg-lime-300",
    imageBorder: "border-lime-300/35"
  },
  creator: {
    shell: "border-rose-200 bg-rose-50 text-neutral-950",
    accent: "bg-rose-500 text-white",
    chip: "border-rose-200 bg-white text-rose-700",
    subtle: "text-neutral-600",
    footer: "text-rose-700",
    rule: "bg-rose-400",
    imageBorder: "border-rose-200"
  },
  startup: {
    shell:
      "border-cyan-300/25 bg-[radial-gradient(circle_at_top_left,_#164e63,_#111827_38%,_#0a0a0a)] text-white",
    accent: "bg-cyan-300 text-neutral-950",
    chip: "border-cyan-300/30 bg-cyan-300/10 text-cyan-100",
    subtle: "text-neutral-300",
    footer: "text-cyan-100",
    rule: "bg-cyan-300",
    imageBorder: "border-cyan-300/35"
  },
  luxury: {
    shell: "border-amber-100/30 bg-stone-950 text-stone-50",
    accent: "bg-amber-100 text-stone-950",
    chip: "border-amber-100/30 bg-amber-100/10 text-amber-50",
    subtle: "text-stone-300",
    footer: "text-amber-100",
    rule: "bg-amber-100",
    imageBorder: "border-amber-100/30"
  }
};

const paletteAccents: Record<CarouselTheme["palette"], Partial<Preset>> = {
  midnight: {
    accent: "bg-teal-300 text-neutral-950",
    chip: "border-teal-300/25 bg-teal-300/10 text-teal-50",
    footer: "text-teal-100",
    rule: "bg-teal-300",
    imageBorder: "border-teal-300/35"
  },
  cream: {
    accent: "bg-stone-950 text-stone-50",
    chip: "border-stone-300 bg-white/80 text-stone-800",
    footer: "text-stone-700",
    rule: "bg-stone-800",
    imageBorder: "border-stone-300"
  },
  electric: {
    accent: "bg-fuchsia-300 text-neutral-950",
    chip: "border-fuchsia-300/35 bg-cyan-300/10 text-cyan-50",
    footer: "text-fuchsia-100",
    rule: "bg-cyan-300",
    imageBorder: "border-fuchsia-300/40"
  },
  forest: {
    accent: "bg-emerald-300 text-neutral-950",
    chip: "border-emerald-300/30 bg-emerald-300/10 text-emerald-50",
    footer: "text-emerald-100",
    rule: "bg-emerald-300",
    imageBorder: "border-emerald-300/35"
  },
  rose: {
    accent: "bg-rose-400 text-white",
    chip: "border-rose-200 bg-rose-100/80 text-rose-900",
    footer: "text-rose-700",
    rule: "bg-rose-400",
    imageBorder: "border-rose-200"
  },
  mono: {
    accent: "bg-white text-black",
    chip: "border-neutral-500 bg-white/10 text-white",
    footer: "text-neutral-300",
    rule: "bg-white",
    imageBorder: "border-neutral-500"
  },
  sunset: {
    accent: "bg-amber-200 text-rose-950",
    chip: "border-amber-200/40 bg-rose-500/10 text-amber-50",
    footer: "text-amber-100",
    rule: "bg-amber-200",
    imageBorder: "border-amber-200/35"
  }
};

const headlineSizes = {
  spacious: {
    hero: "text-[clamp(2.15rem,12cqw,3.8rem)]",
    normal: "text-[clamp(1.8rem,10cqw,3.1rem)]"
  },
  balanced: {
    hero: "text-[clamp(1.75rem,9.8cqw,3rem)]",
    normal: "text-[clamp(1.48rem,8.4cqw,2.45rem)]"
  },
  dense: {
    hero: "text-[clamp(1.4rem,7.4cqw,2.3rem)]",
    normal: "text-[clamp(1.22rem,6.5cqw,1.95rem)]"
  }
};

const bodySizes = {
  spacious: "text-[clamp(0.98rem,4.4cqw,1.38rem)]",
  balanced: "text-[clamp(0.84rem,3.7cqw,1.12rem)]",
  dense: "text-[clamp(0.72rem,3.1cqw,0.96rem)]"
};

const defaultPlacementByType: Record<CarouselSlideType, CarouselImagePlacement> =
  {
    hook: "background",
    problem: "top",
    insight: "side",
    steps: "none",
    example: "top",
    quote: "none",
    stat: "side",
    summary: "none",
    cta: "background"
  };

const defaultLayoutByType: Record<CarouselSlideType, SlideLayout> = {
  hook: "top-heavy",
  problem: "split",
  insight: "centered",
  steps: "checklist",
  example: "image-focus",
  quote: "quote",
  stat: "stat-highlight",
  summary: "centered",
  cta: "cta"
};

type Density = keyof typeof headlineSizes;

export function SlideCard({
  slide,
  style,
  format,
  theme,
  selected = false,
  editable = false,
  selectedImageId,
  onSelectImage,
  onChangeImage
}: SlideCardProps) {
  const resolvedTheme = theme ?? { ...DEFAULT_CAROUSEL_THEME, style };
  const resolvedFormat = format ?? DEFAULT_CAROUSEL_FORMAT;
  const preset = getPreset(resolvedTheme);
  const density = getSlideDensity(slide, resolvedTheme.textSize);
  const placement = getImagePlacement(slide);
  const layout = slide.layout ?? defaultLayoutByType[slide.type];
  const isHeroSlide = slide.type === "hook" || slide.type === "cta";
  const hasElements = slide.elements.length > 0;

  return (
    <article
      data-slide-shell="true"
      onPointerDown={(event) => {
        if (
          editable &&
          !(event.target as HTMLElement).closest("[data-uploaded-image]")
        ) {
          onSelectImage?.(null);
        }
      }}
      style={{
        aspectRatio: `${resolvedFormat.width} / ${resolvedFormat.height}`,
        fontFamily: getFontFamily(resolvedTheme.font)
      }}
      className={cn(
        "relative flex w-full overflow-hidden rounded-lg border shadow-glow [container-type:inline-size]",
        hasElements ? "p-0" : "p-[7.5%]",
        preset.shell,
        getBackgroundClass(resolvedTheme.background),
        !hasElements && placement === "background" && "text-white",
        selected && "ring-2 ring-brand-accent ring-offset-2 ring-offset-brand-background"
      )}
    >
      {!hasElements && placement === "background" ? (
        <BackgroundImage slide={slide} />
      ) : null}

      {hasElements ? (
        <ElementSlide
          format={resolvedFormat}
          slide={slide}
        />
      ) : (
        <UploadedImages
          editable={editable}
          format={resolvedFormat}
          images={slide.images ?? []}
          onChangeImage={onChangeImage}
          onSelectImage={onSelectImage}
          selectedImageId={selectedImageId}
        />
      )}

      {!hasElements ? (
      <div className="relative z-10 flex min-h-0 w-full flex-col justify-between gap-[clamp(0.75rem,3.4cqw,1.5rem)]">
        <header className="flex shrink-0 items-center justify-between gap-3">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className={cn("h-2 w-2 rounded-full", preset.rule)} />
            <span className={cn("h-px w-12", preset.rule)} />
          </div>
          <span
            className={cn(
              "text-[clamp(0.68rem,2.8cqw,0.9rem)] font-semibold",
              placement === "background" ? "text-white/80" : preset.subtle
            )}
          >
            {String(slide.slideNumber).padStart(2, "0")}
          </span>
        </header>

        <main
          className={cn(
            "min-h-0 flex-1",
            placement === "side"
              ? "grid grid-cols-[minmax(0,1fr)_38%] items-center gap-[clamp(0.75rem,3.6cqw,1.4rem)]"
              : "flex flex-col justify-center gap-[clamp(0.75rem,3.5cqw,1.35rem)]"
          )}
        >
          {placement === "top" ? (
            <MediaSlot placement={placement} preset={preset} slide={slide} />
          ) : null}

          {placement === "side" ? (
            <>
              <div className="min-w-0">
                <SlideText
                  bodyTone={preset.subtle}
                  density={density}
                  isHeroSlide={isHeroSlide}
                  layout={layout}
                  preset={preset}
                  slide={slide}
                />
              </div>
              <MediaSlot placement={placement} preset={preset} slide={slide} />
            </>
          ) : (
            <SlideText
              bodyTone={placement === "background" ? "text-white/[0.85]" : preset.subtle}
              density={density}
              isHeroSlide={isHeroSlide}
              layout={layout}
              preset={preset}
              slide={slide}
            />
          )}
        </main>

        <footer className="flex shrink-0 items-center justify-between gap-3">
          <span
            className={cn(
              "min-w-0 break-words text-[clamp(0.58rem,2.45cqw,0.78rem)] font-semibold leading-tight",
              placement === "background" ? "text-white/80" : preset.footer
            )}
          >
            {slide.visualCue}
          </span>
          <span
            className={cn(
              "inline-flex h-[clamp(1.7rem,8cqw,2.25rem)] w-[clamp(1.7rem,8cqw,2.25rem)] shrink-0 items-center justify-center rounded-md",
              preset.accent
            )}
          >
            <ArrowRight className="h-[45%] w-[45%]" aria-hidden="true" />
          </span>
        </footer>
      </div>
      ) : null}
    </article>
  );
}

function SlideText({
  bodyTone,
  density,
  isHeroSlide,
  layout,
  preset,
  slide
}: {
  bodyTone: string;
  density: Density;
  isHeroSlide: boolean;
  layout: SlideLayout;
  preset: Preset;
  slide: CarouselSlide;
}) {
  if (layout === "quote" || slide.type === "quote") {
    return (
      <div className="space-y-[clamp(0.75rem,3.5cqw,1.35rem)] text-center">
        <Quote
          className={cn("mx-auto h-[clamp(2rem,10cqw,3rem)] w-[clamp(2rem,10cqw,3rem)]", preset.footer)}
          aria-hidden="true"
        />
        <h2
          className={cn(
            "break-words text-balance font-black leading-[1.05] tracking-normal",
            headlineSizes[density].normal
          )}
        >
          {slide.headline}
        </h2>
        <p
          className={cn(
            "mx-auto max-w-[92%] break-words font-medium leading-snug tracking-normal",
            bodySizes[density],
            bodyTone
          )}
        >
          {slide.body}
        </p>
      </div>
    );
  }

  if (layout === "stat-highlight" || slide.type === "stat") {
    return (
      <div className="space-y-[clamp(0.75rem,3.5cqw,1.35rem)]">
        <VisualElementMark
          element={slide.visualElement}
          preset={preset}
          slideNumber={slide.slideNumber}
        />
        <h2
          className={cn(
            "break-words text-balance font-black leading-[0.96] tracking-normal",
            headlineSizes[density].hero
          )}
        >
          {slide.headline}
        </h2>
        <p
          className={cn(
            "max-w-[96%] break-words font-semibold leading-snug tracking-normal",
            bodySizes[density],
            bodyTone
          )}
        >
          {slide.body}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-[clamp(0.75rem,3.5cqw,1.35rem)]">
      <VisualElementMark
        element={slide.visualElement}
        preset={preset}
        slideNumber={slide.slideNumber}
      />

      {slide.type === "problem" ? (
        <div
          className={cn(
            "h-[clamp(0.25rem,1.1cqw,0.38rem)] w-[clamp(2.5rem,15cqw,4rem)] shrink-0 rounded-full",
            preset.rule
          )}
        />
      ) : null}

      <h2
        className={cn(
          "break-words text-balance font-black leading-[1.03] tracking-normal",
          isHeroSlide
            ? headlineSizes[density].hero
            : headlineSizes[density].normal
        )}
      >
        {slide.headline}
      </h2>

      {slide.type === "steps" ||
      slide.type === "summary" ||
      layout === "checklist" ? (
        <SegmentList body={slide.body} density={density} preset={preset} />
      ) : slide.type === "example" ? (
        <ExampleFrame density={density} slide={slide} preset={preset} />
      ) : (
        <p
          className={cn(
            "max-w-[96%] break-words font-medium leading-snug tracking-normal",
            bodySizes[density],
            bodyTone
          )}
        >
          {slide.body}
        </p>
      )}
    </div>
  );
}

function MediaSlot({
  placement,
  preset,
  slide
}: {
  placement: Exclude<CarouselImagePlacement, "background" | "none">;
  preset: Preset;
  slide: CarouselSlide;
}) {
  if (!slide.imageUrl) {
    return null;
  }

  return (
    <figure
      className={cn(
        "relative min-h-0 overflow-hidden rounded-md border bg-black/20",
        preset.imageBorder,
        placement === "top" && "h-[clamp(5rem,32cqw,8.2rem)] shrink-0",
        placement === "side" && "h-[72%] self-center"
      )}
    >
      <img
        alt={slide.imageAlt ?? ""}
        className="h-full w-full object-cover"
        src={slide.imageUrl}
        style={{ objectPosition: getObjectPosition(slide.imageFocalPoint) }}
      />
      <div className="absolute inset-0 bg-black/10" />
      {slide.imageCredit ? <ImageCredit credit={slide.imageCredit} /> : null}
    </figure>
  );
}

function BackgroundImage({ slide }: { slide: CarouselSlide }) {
  if (!slide.imageUrl) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-0">
      <img
        alt={slide.imageAlt ?? ""}
        className="h-full w-full object-cover"
        src={slide.imageUrl}
        style={{ objectPosition: getObjectPosition(slide.imageFocalPoint) }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/[0.58] to-black/[0.88]" />
      {slide.imageCredit ? <ImageCredit credit={slide.imageCredit} /> : null}
    </div>
  );
}

function ImageCredit({ credit }: { credit: string }) {
  return (
    <figcaption className="absolute bottom-1.5 left-1.5 right-1.5 truncate rounded-sm bg-black/[0.35] px-1.5 py-0.5 text-[clamp(0.45rem,1.8cqw,0.6rem)] font-medium leading-tight text-white/70">
      {credit}
    </figcaption>
  );
}

function ElementSlide({
  format,
  slide
}: {
  format: CarouselFormat;
  slide: CarouselSlide;
}) {
  return (
    <div className="absolute inset-0 z-10">
      {[...slide.elements]
        .filter((element) => element.visible)
        .sort((first, second) => first.zIndex - second.zIndex)
        .map((element) => (
          <SlideElementDom
            element={element}
            format={format}
            key={element.id}
            slideNumber={slide.slideNumber}
          />
        ))}
    </div>
  );
}

function SlideElementDom({
  element,
  format,
  slideNumber
}: {
  element: SlideElement;
  format: CarouselFormat;
  slideNumber: number;
}) {
  const baseStyle: CSSProperties = {
    height: `${(element.height / format.height) * 100}%`,
    left: `${(element.x / format.width) * 100}%`,
    opacity: element.opacity,
    position: "absolute",
    top: `${(element.y / format.height) * 100}%`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: "center",
    width: `${(element.width / format.width) * 100}%`,
    zIndex: element.zIndex
  };

  if (element.type === "text") {
    return <TextElementDom element={element} format={format} style={baseStyle} />;
  }

  if (element.type === "image") {
    return <ImageElementDom element={element} style={baseStyle} />;
  }

  if (element.type === "shape") {
    return <ShapeElementDom element={element} style={baseStyle} />;
  }

  return (
    <DecorationElementDom
      element={element}
      slideNumber={slideNumber}
      style={baseStyle}
    />
  );
}

function TextElementDom({
  element,
  format,
  style
}: {
  element: TextElement;
  format: CarouselFormat;
  style: CSSProperties;
}) {
  const shadow = element.style.shadow;

  return (
    <div
      style={{
        ...style,
        alignItems:
          element.style.align === "center"
            ? "center"
            : element.style.align === "right"
              ? "flex-end"
              : "flex-start",
        backgroundColor:
          element.style.backgroundColor && element.style.backgroundOpacity
            ? withOpacity(
                element.style.backgroundColor,
                element.style.backgroundOpacity
              )
            : undefined,
        borderRadius: element.style.borderRadius
          ? `${(element.style.borderRadius / format.width) * 100}cqw`
          : undefined,
        color: element.style.color,
        display: "flex",
        fontFamily: getElementFontFamily(element.style.fontFamily),
        fontSize: `${(element.style.fontSize / format.width) * 100}cqw`,
        fontWeight: element.style.fontWeight,
        justifyContent: "flex-start",
        letterSpacing: `${(element.style.letterSpacing / format.width) * 100}cqw`,
        lineHeight: element.style.lineHeight,
        overflow: "hidden",
        textAlign: element.style.align,
        textShadow:
          shadow?.enabled
            ? `${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blur}px ${withOpacity(
                shadow.color,
                shadow.opacity
              )}`
            : undefined,
        textTransform:
          element.style.textTransform === "titlecase"
            ? "capitalize"
            : element.style.textTransform,
        whiteSpace: "pre-wrap"
      }}
    >
      {element.content}
    </div>
  );
}

function ImageElementDom({
  element,
  style
}: {
  element: ImageElement;
  style: CSSProperties;
}) {
  return (
    <div
      style={{
        ...style,
        borderRadius: `${element.borderRadius}px`,
        overflow: "hidden"
      }}
    >
      <img
        alt={element.alt ?? element.name ?? ""}
        className="h-full w-full select-none"
        draggable={false}
        src={element.src}
        style={{ objectFit: element.fit === "stretch" ? "fill" : element.fit }}
      />
    </div>
  );
}

function ShapeElementDom({
  element,
  style
}: {
  element: ShapeElement;
  style: CSSProperties;
}) {
  return (
    <div
      style={{
        ...style,
        backgroundColor:
          element.shape === "line" || element.shape === "divider"
            ? undefined
            : element.fill,
        border: element.stroke
          ? `${element.strokeWidth ?? 1}px solid ${element.stroke}`
          : undefined,
        borderRadius:
          element.shape === "circle" ? "9999px" : `${element.borderRadius ?? 0}px`
      }}
    >
      {element.shape === "line" || element.shape === "divider" ? (
        <span
          className="absolute left-0 right-0 top-1/2 block -translate-y-1/2"
          style={{
            borderTop: `${element.strokeWidth ?? element.height}px solid ${
              element.stroke ?? element.fill
            }`
          }}
        />
      ) : null}
    </div>
  );
}

function DecorationElementDom({
  element,
  slideNumber,
  style
}: {
  element: DecorationElement;
  slideNumber: number;
  style: CSSProperties;
}) {
  const label = {
    arrow: ">",
    sparkle: "*",
    "quote-mark": '"',
    underline: "",
    "circle-highlight": "",
    checkmark: "OK",
    warning: "!",
    badge: String(slideNumber).padStart(2, "0")
  }[element.decoration];

  if (element.decoration === "underline") {
    return (
      <div style={style}>
        <span
          className="absolute left-0 right-0 top-1/2 block -translate-y-1/2 rounded-full"
          style={{
            borderTop: `${element.strokeWidth ?? 6}px solid ${element.color}`
          }}
        />
      </div>
    );
  }

  if (element.decoration === "circle-highlight") {
    return (
      <div
        style={{
          ...style,
          border: `${element.strokeWidth ?? 6}px solid ${element.color}`,
          borderRadius: "9999px"
        }}
      />
    );
  }

  return (
    <div
      style={{
        ...style,
        alignItems: "center",
        backgroundColor:
          element.decoration === "arrow" || element.decoration === "badge"
            ? element.color
            : undefined,
        borderRadius:
          element.decoration === "arrow" || element.decoration === "badge"
            ? "0.375rem"
            : undefined,
        color:
          element.decoration === "arrow" || element.decoration === "badge"
            ? "#0a0a0a"
            : element.color,
        display: "flex",
        fontSize: "7cqw",
        fontWeight: 900,
        justifyContent: "center",
        lineHeight: 1
      }}
    >
      {label}
    </div>
  );
}

function VisualElementMark({
  element,
  preset,
  slideNumber
}: {
  element: VisualElement | undefined;
  preset: Preset;
  slideNumber: number;
}) {
  switch (element) {
    case "number-badge":
      return (
        <span
          className={cn(
            "inline-flex h-[clamp(2rem,9cqw,3rem)] min-w-[clamp(2rem,9cqw,3rem)] items-center justify-center rounded-md px-2 text-[clamp(1rem,4.8cqw,1.6rem)] font-black",
            preset.accent
          )}
        >
          {String(slideNumber).padStart(2, "0")}
        </span>
      );
    case "quote-mark":
      return <Quote className={cn("h-7 w-7", preset.footer)} aria-hidden="true" />;
    case "arrow":
      return (
        <ArrowRight className={cn("h-7 w-7", preset.footer)} aria-hidden="true" />
      );
    case "checkmarks":
      return <Check className={cn("h-7 w-7", preset.footer)} aria-hidden="true" />;
    case "warning":
      return (
        <AlertTriangle
          className={cn("h-7 w-7", preset.footer)}
          aria-hidden="true"
        />
      );
    case "sparkle":
      return (
        <Sparkles className={cn("h-7 w-7", preset.footer)} aria-hidden="true" />
      );
    case "circle-highlight":
      return (
        <span
          className={cn(
            "block h-[clamp(2rem,10cqw,3.2rem)] w-[clamp(2rem,10cqw,3.2rem)] rounded-full border-4",
            preset.imageBorder
          )}
          aria-hidden="true"
        />
      );
    case "underline":
      return (
        <span
          className={cn(
            "block h-[clamp(0.25rem,1.1cqw,0.38rem)] w-[clamp(3rem,17cqw,5rem)] rounded-full",
            preset.rule
          )}
          aria-hidden="true"
        />
      );
    case "divider":
      return (
        <span className={cn("block h-px w-full", preset.rule)} aria-hidden="true" />
      );
    case "none":
    default:
      return null;
  }
}

function SegmentList({
  body,
  density,
  preset
}: {
  body: string;
  density: Density;
  preset: Preset;
}) {
  const segments = splitSegments(body).slice(0, 3);

  return (
    <div className="space-y-[clamp(0.35rem,1.8cqw,0.75rem)]">
      {segments.map((segment, index) => (
        <div
          className={cn(
            "grid grid-cols-[clamp(1.45rem,8cqw,2.25rem)_1fr] gap-[clamp(0.45rem,2cqw,0.75rem)] rounded-md border p-[clamp(0.5rem,2.4cqw,0.75rem)]",
            preset.chip
          )}
          key={`${segment}-${index}`}
        >
          <span
            className={cn(
              "flex aspect-square w-full items-center justify-center rounded-md text-[clamp(0.7rem,3cqw,0.9rem)] font-black",
              preset.accent
            )}
          >
            {index + 1}
          </span>
          <p
            className={cn(
              "break-words font-semibold leading-snug",
              bodySizes[density]
            )}
          >
            {segment}
          </p>
        </div>
      ))}
    </div>
  );
}

function ExampleFrame({
  density,
  slide,
  preset
}: {
  density: Density;
  slide: CarouselSlide;
  preset: Preset;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-[clamp(0.65rem,3cqw,1rem)]",
        preset.chip
      )}
    >
      <p className="mb-[clamp(0.35rem,1.8cqw,0.75rem)] text-[clamp(0.58rem,2.5cqw,0.78rem)] font-bold uppercase">
        Example
      </p>
      <p
        className={cn(
          "break-words font-semibold leading-snug",
          bodySizes[density]
        )}
      >
        {slide.body}
      </p>
    </div>
  );
}

function UploadedImages({
  editable,
  images,
  format,
  onChangeImage,
  onSelectImage,
  selectedImageId
}: {
  editable: boolean;
  format: CarouselFormat;
  images: SlideImage[];
  onChangeImage?: (image: SlideImage) => void;
  onSelectImage?: (imageId: string | null) => void;
  selectedImageId?: string | null;
}) {
  return (
    <>
      {[...images]
        .sort((first, second) => first.zIndex - second.zIndex)
        .map((image) => (
          <UploadedImage
            editable={editable}
            format={format}
            image={image}
            key={image.id}
            onChangeImage={onChangeImage}
            onSelectImage={onSelectImage}
            selected={image.id === selectedImageId}
          />
        ))}
    </>
  );
}

function UploadedImage({
  editable,
  image,
  format,
  onChangeImage,
  onSelectImage,
  selected
}: {
  editable: boolean;
  format: CarouselFormat;
  image: SlideImage;
  onChangeImage?: (image: SlideImage) => void;
  onSelectImage?: (imageId: string | null) => void;
  selected: boolean;
}) {
  const objectFit = image.fit === "stretch" ? "fill" : image.fit;
  const radius = Math.min(
    50,
    (image.borderRadius / Math.max(1, Math.min(image.width, image.height))) *
      100
  );

  return (
    <div
      data-uploaded-image="true"
      className={cn(
        "absolute overflow-hidden shadow-lg",
        editable && !image.locked && "cursor-move",
        editable && image.locked && "cursor-default",
        selected && "ring-2 ring-brand-accent ring-offset-2 ring-offset-brand-background"
      )}
      onPointerDown={(event) =>
        beginImageInteraction({
          event,
          image,
          format,
          mode: "drag",
          onChangeImage,
          onSelectImage
        })
      }
      style={{
        left: `${(image.x / format.width) * 100}%`,
        top: `${(image.y / format.height) * 100}%`,
        width: `${(image.width / format.width) * 100}%`,
        height: `${(image.height / format.height) * 100}%`,
        zIndex: image.zIndex,
        opacity: image.opacity,
        transform: `rotate(${image.rotation}deg)`,
        transformOrigin: "center",
        borderRadius: `${radius}%`,
        pointerEvents: editable ? "auto" : "none"
      }}
    >
      <img
        alt={image.name ?? "Uploaded image"}
        className="h-full w-full select-none"
        draggable={false}
        src={image.src}
        style={{ objectFit }}
      />

      {editable && selected && !image.locked ? (
        <button
          aria-label="Resize image"
          className="absolute bottom-1 right-1 h-5 w-5 rounded-sm border border-brand-background bg-brand-accent shadow-sm"
          onPointerDown={(event) =>
            beginImageInteraction({
              event,
              image,
              format,
              mode: "resize",
              onChangeImage,
              onSelectImage
            })
          }
          type="button"
        />
      ) : null}
    </div>
  );
}

function getImagePlacement(slide: CarouselSlide): CarouselImagePlacement {
  if (!slide.imageUrl) {
    return "none";
  }

  return slide.imagePlacement ?? defaultPlacementByType[slide.type];
}

function beginImageInteraction({
  event,
  image,
  format,
  mode,
  onChangeImage,
  onSelectImage
}: {
  event: PointerEvent<HTMLElement>;
  image: SlideImage;
  format: CarouselFormat;
  mode: "drag" | "resize";
  onChangeImage?: (image: SlideImage) => void;
  onSelectImage?: (imageId: string | null) => void;
}) {
  if (!onChangeImage || image.locked) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  onSelectImage?.(image.id);

  const shell = event.currentTarget.closest(
    "[data-slide-shell]"
  ) as HTMLElement | null;

  if (!shell) {
    return;
  }

  const rect = shell.getBoundingClientRect();
  const startX = event.clientX;
  const startY = event.clientY;
  const startImage = { ...image };

  const handlePointerMove = (moveEvent: globalThis.PointerEvent) => {
    const dx = ((moveEvent.clientX - startX) / rect.width) * format.width;
    const dy = ((moveEvent.clientY - startY) / rect.height) * format.height;

    if (mode === "drag") {
      onChangeImage({
        ...startImage,
        x: clamp(startImage.x + dx, 0, format.width - startImage.width),
        y: clamp(startImage.y + dy, 0, format.height - startImage.height)
      });
      return;
    }

    const nextWidth = clamp(
      startImage.width + dx,
      90,
      format.width - startImage.x
    );
    const nextHeight = clamp(
      startImage.height + dy,
      90,
      format.height - startImage.y
    );

    onChangeImage({
      ...startImage,
      width: nextWidth,
      height: nextHeight
    });
  };

  const handlePointerUp = () => {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
  };

  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
}

function getSlideDensity(
  slide: CarouselSlide,
  textSize: CarouselTheme["textSize"]
): Density {
  const weightedLength =
    slide.headline.length * 1.7 +
    slide.body.length +
    slide.visualCue.length +
    (slide.imageUrl ? 30 : 0) +
    (slide.images?.length ?? 0) * 30 +
    (textSize === "large" ? -45 : textSize === "small" ? 45 : 0);

  if (weightedLength > 260) {
    return "dense";
  }

  if (weightedLength > 185) {
    return "balanced";
  }

  return "spacious";
}

function getObjectPosition(value: CarouselImageFocalPoint | undefined) {
  switch (value) {
    case "top":
      return "center top";
    case "bottom":
      return "center bottom";
    case "left":
      return "left center";
    case "right":
      return "right center";
    case "center":
    default:
      return "center center";
  }
}

function getPreset(theme: CarouselTheme) {
  return {
    ...presets[theme.style],
    ...paletteAccents[theme.palette]
  };
}

function getBackgroundClass(background: CarouselTheme["background"]) {
  switch (background) {
    case "gradient":
    case "blob":
      return "bg-[linear-gradient(135deg,_#111827,_#0f766e_48%,_#18181b)]";
    case "grid":
      return "bg-[linear-gradient(to_right,_rgba(255,255,255,0.08)_1px,_transparent_1px),linear-gradient(to_bottom,_rgba(255,255,255,0.08)_1px,_transparent_1px)] [background-size:44px_44px]";
    case "noise":
      return "bg-[radial-gradient(circle_at_30%_20%,_rgba(255,255,255,0.12),_transparent_24%),linear-gradient(135deg,_#111827,_#050505)]";
    case "minimal-pattern":
      return "bg-[repeating-linear-gradient(135deg,_rgba(255,255,255,0.07)_0,_rgba(255,255,255,0.07)_1px,_transparent_1px,_transparent_18px)]";
    case "solid":
    default:
      return "";
  }
}

function getFontFamily(font: CarouselTheme["font"]) {
  switch (font) {
    case "space-grotesk":
      return '"Space Grotesk", Inter, system-ui, sans-serif';
    case "playfair":
      return '"Playfair Display", Georgia, serif';
    case "poppins":
      return "Poppins, Inter, system-ui, sans-serif";
    case "dm-sans":
      return '"DM Sans", Inter, system-ui, sans-serif';
    case "inter":
    default:
      return "Inter, system-ui, sans-serif";
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function withOpacity(color: string, opacity: number) {
  if (!color.startsWith("#") || (color.length !== 7 && color.length !== 4)) {
    return color;
  }

  const normalized =
    color.length === 4
      ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
      : color;
  const alpha = Math.round(clamp(opacity, 0, 1) * 255)
    .toString(16)
    .padStart(2, "0");

  return `${normalized}${alpha}`;
}

function splitSegments(body: string) {
  const byLine = body
    .split(/\n|\u2022|-/)
    .map((segment) => segment.replace(/^\d+[.)]\s*/, "").trim())
    .filter(Boolean);

  if (byLine.length > 1) {
    return byLine;
  }

  return body
    .split(/(?<=[.!?])\s+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}
