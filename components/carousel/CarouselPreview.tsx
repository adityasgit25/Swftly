"use client";

import type { MutableRefObject, ReactNode } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Copy, Trash2 } from "lucide-react";
import { FormatPreviewBadge } from "@/components/carousel/FormatPreviewBadge";
import { SlideCard } from "@/components/carousel/SlideCard";
import { cn } from "@/lib/cn";
import type {
  CarouselResponse,
  CarouselSlide,
  CarouselStyle,
  CarouselTheme
} from "@/types/carousel";

const EditableSlideCanvas = dynamic(
  () =>
    import("@/components/editor/EditableSlideCanvas").then(
      (mod) => mod.EditableSlideCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-[4/5] w-full rounded-[24px] border border-brand-border bg-brand-surface" />
    )
  }
);

type CarouselPreviewProps = {
  carousel: CarouselResponse;
  style: CarouselStyle;
  theme: CarouselTheme;
  selectedSlideId?: string;
  selectedElementId?: string | null;
  selectedImageId?: string | null;
  onSelectSlide: (id: string) => void;
  onSelectElement: (id: string | null) => void;
  onSelectImage: (id: string | null) => void;
  onChangeSlide: (slide: CarouselSlide) => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onMoveSlide: (id: string, direction: "left" | "right") => void;
  slideRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
};

export function CarouselPreview({
  carousel,
  style,
  theme,
  selectedSlideId,
  selectedElementId,
  selectedImageId,
  onSelectSlide,
  onSelectElement,
  onSelectImage,
  onChangeSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
  slideRefs
}: CarouselPreviewProps) {
  const selectedSlide =
    carousel.slides.find((slide) => slide.id === selectedSlideId) ??
    carousel.slides[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(360px,560px)_minmax(360px,1fr)]">
        <div className="mx-auto w-full max-w-[560px]">
          <EditableSlideCanvas
            format={carousel.format}
            onChangeSlide={onChangeSlide}
            onSelectElement={onSelectElement}
            onSelectImage={onSelectImage}
            selectedElementId={selectedElementId}
            selectedImageId={selectedImageId}
            slide={selectedSlide}
            theme={theme}
          />
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {carousel.title}
              </h2>
              <p className="text-sm text-brand-muted">
                {carousel.slides.length} slides
              </p>
            </div>
            <FormatPreviewBadge format={carousel.format} />
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
            {carousel.slides.map((slide, index) => {
              const isSelected = slide.id === selectedSlide.id;

              return (
                <div
                  className={cn(
                    "rounded-[20px] border bg-white/[0.035] p-2.5 transition duration-200 hover:-translate-y-px hover:bg-white/[0.055]",
                    isSelected
                      ? "border-brand-accent/70 bg-brand-accent/[0.08] shadow-[0_18px_45px_rgba(124,92,255,0.18)]"
                      : "border-white/10"
                  )}
                  key={slide.id}
                >
                  <button
                    aria-label={`Select slide ${slide.slideNumber}`}
                    className="block w-full rounded-[14px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    onClick={() => onSelectSlide(slide.id)}
                    type="button"
                  >
                    <SlideCard
                      format={carousel.format}
                      slide={slide}
                      style={style}
                      theme={theme}
                    />
                  </button>

                  <div className="mt-2 grid grid-cols-4 gap-2">
                    <ThumbAction
                      disabled={index === 0}
                      label="Move left"
                      onClick={() => onMoveSlide(slide.id, "left")}
                    >
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    </ThumbAction>
                    <ThumbAction
                      disabled={index === carousel.slides.length - 1}
                      label="Move right"
                      onClick={() => onMoveSlide(slide.id, "right")}
                    >
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </ThumbAction>
                    <ThumbAction
                      label="Duplicate slide"
                      onClick={() => onDuplicateSlide(slide.id)}
                    >
                      <Copy className="h-5 w-5" aria-hidden="true" />
                    </ThumbAction>
                    <ThumbAction
                      disabled={carousel.slides.length <= 3}
                      label="Delete slide"
                      onClick={() => onDeleteSlide(slide.id)}
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                    </ThumbAction>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10000px] top-0 z-[-1] w-[432px]"
      >
        {carousel.slides.map((slide) => (
          <div
            className="mb-6 w-[432px]"
            key={`export-${slide.id}`}
            ref={(node) => {
              slideRefs.current[slide.id] = node;
            }}
          >
            <SlideCard
              format={carousel.format}
              slide={slide}
              style={style}
              theme={theme}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ThumbAction({
  children,
  disabled = false,
  label,
  onClick
}: {
  children: ReactNode;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="flex h-11 items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.05] text-white/60 transition hover:border-brand-accent/60 hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
