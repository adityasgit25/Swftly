"use client";

import { useMemo, useRef, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { SwftlyMark, SwftlyWordmark } from "@/components/brand/SwftlyMark";
import { CarouselPreview } from "@/components/carousel/CarouselPreview";
import { CaptionEditor } from "@/components/editor/CaptionEditor";
import { CarouselForm } from "@/components/editor/CarouselForm";
import { CarouselThemePanel } from "@/components/editor/CarouselThemePanel";
import { SlideEditor } from "@/components/editor/SlideEditor";
import { ExportActions } from "@/components/export/ExportActions";
import { Alert } from "@/components/ui/Alert";
import {
  DEFAULT_CAROUSEL_THEME,
  duplicateSlide,
  ensureEditableCarousel,
  renumberSlides
} from "@/lib/carousel-defaults";
import type {
  CarouselResponse,
  CarouselTheme,
  GenerateCarouselApiResponse,
  GenerateCarouselInput
} from "@/types/carousel";
import { BRAND_COPY } from "@/styles/tokens";

export default function Home() {
  const [carousel, setCarousel] = useState<CarouselResponse | null>(null);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState<CarouselTheme>(
    DEFAULT_CAROUSEL_THEME
  );
  const slideRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const selectedSlide = useMemo(() => {
    if (!carousel) {
      return null;
    }

    return (
      carousel.slides.find((slide) => slide.id === selectedSlideId) ??
      carousel.slides[0]
    );
  }, [carousel, selectedSlideId]);

  async function handleGenerate(input: GenerateCarouselInput) {
    setLoading(true);
    setError(null);
    setRetryNotice(null);
    setSelectedImageId(null);
    setSelectedElementId(null);
    setCurrentTheme((theme) => ({ ...theme, style: input.style }));

    try {
      const generatedCarousel = await requestCarouselWithRetry(input, setRetryNotice);
      const editableCarousel = ensureEditableCarousel(generatedCarousel);

      setCarousel(editableCarousel);
      setCurrentTheme(editableCarousel.theme);
      setSelectedSlideId(editableCarousel.slides[0]?.id ?? null);
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Something went wrong while generating the carousel."
      );
    } finally {
      setLoading(false);
      setRetryNotice(null);
    }
  }

  function handleSlideChange(updatedSlide: NonNullable<typeof selectedSlide>) {
    setCarousel((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        slides: current.slides.map((slide) =>
          slide.id === updatedSlide.id ? updatedSlide : slide
        )
      };
    });
  }

  function handleThemeChange(theme: CarouselTheme) {
    setCurrentTheme(theme);
    setCarousel((current) => (current ? { ...current, theme } : current));
  }

  function selectSlide(slideId: string) {
    setSelectedSlideId(slideId);
    setSelectedImageId(null);
    setSelectedElementId(null);
  }

  function duplicateSlideById(slideId: string) {
    setCarousel((current) => {
      if (!current || current.slides.length >= 12) {
        return current;
      }

      const index = current.slides.findIndex((slide) => slide.id === slideId);

      if (index === -1) {
        return current;
      }

      const copy = duplicateSlide(current.slides[index], index + 1);
      const slides = [
        ...current.slides.slice(0, index + 1),
        copy,
        ...current.slides.slice(index + 1)
      ];

      setSelectedSlideId(copy.id);
      setSelectedImageId(null);
      setSelectedElementId(null);
      return { ...current, slides: renumberSlides(slides) };
    });
  }

  function deleteSlideById(slideId: string) {
    setCarousel((current) => {
      if (!current || current.slides.length <= 3) {
        setError("A carousel needs at least 3 slides.");
        return current;
      }

      const slides = current.slides.filter((slide) => slide.id !== slideId);
      const nextSlides = renumberSlides(slides);

      if (selectedSlideId === slideId) {
        setSelectedSlideId(nextSlides[0]?.id ?? null);
        setSelectedImageId(null);
        setSelectedElementId(null);
      }

      return { ...current, slides: nextSlides };
    });
  }

  function moveSlide(slideId: string, direction: "left" | "right") {
    setCarousel((current) => {
      if (!current) {
        return current;
      }

      const index = current.slides.findIndex((slide) => slide.id === slideId);
      const nextIndex = direction === "left" ? index - 1 : index + 1;

      if (
        index === -1 ||
        nextIndex < 0 ||
        nextIndex >= current.slides.length
      ) {
        return current;
      }

      const slides = [...current.slides];
      const [slide] = slides.splice(index, 1);
      slides.splice(nextIndex, 0, slide);

      return { ...current, slides: renumberSlides(slides) };
    });
  }

  function updateCaption(caption: string) {
    setCarousel((current) => (current ? { ...current, caption } : current));
  }

  function updateHashtags(hashtags: string[]) {
    setCarousel((current) => (current ? { ...current, hashtags } : current));
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-brand-background text-white">
      <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
        <div className="mx-auto max-w-[1600px] rounded-[30px] bg-[linear-gradient(135deg,rgba(124,92,255,0.22),rgba(91,140,255,0.08)_44%,rgba(255,255,255,0.08))] p-px shadow-[0_18px_65px_rgba(0,0,0,0.32)] backdrop-blur-2xl">
          <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-[29px] bg-[#0a0a0b]/78 px-4 py-3 sm:px-5">
            <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,255,255,0.07),transparent_38%,rgba(124,92,255,0.08))]" />
            <div className="relative flex items-center gap-3">
              <SwftlyMark className="h-12 w-12 rounded-[20px]" />
              <div>
                <SwftlyWordmark />
                <p className="mt-1 text-sm leading-none text-white/[0.56]">
                  {BRAND_COPY.tagline}
                </p>
              </div>
            </div>
            <div className="relative hidden items-center gap-2 md:flex">
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/70">
                AI carousel studio
              </span>
              <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/[0.48]">
                Instagram + LinkedIn
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(390px,500px)_minmax(0,1fr)] xl:gap-6">
        <section className="space-y-4 lg:sticky lg:top-[104px] lg:max-h-[calc(100vh-124px)] lg:overflow-y-auto lg:pr-1">
          <div className="brand-panel rounded-[28px] border p-4 sm:p-5">
            <CarouselForm loading={loading} onSubmit={handleGenerate} />
          </div>

          {carousel && selectedSlide ? (
            <div className="brand-panel rounded-[28px] border p-4 sm:p-5">
              <SlideEditor
                format={carousel.format}
                onChange={handleSlideChange}
                onSelectElement={setSelectedElementId}
                onSelectImage={setSelectedImageId}
                selectedElementId={selectedElementId}
                selectedImageId={selectedImageId}
                slide={selectedSlide}
              />
            </div>
          ) : null}

          {carousel ? (
            <div className="brand-panel rounded-[28px] border p-4 sm:p-5">
              <CarouselThemePanel
                onChange={handleThemeChange}
                theme={currentTheme}
              />
            </div>
          ) : null}

          {carousel ? (
            <div className="brand-panel rounded-[28px] border p-4 sm:p-5">
              <CaptionEditor
                caption={carousel.caption}
                hashtags={carousel.hashtags}
                onCaptionChange={updateCaption}
                onHashtagsChange={updateHashtags}
              />
            </div>
          ) : null}
        </section>

        <section className="min-w-0 space-y-5">
          {error ? <Alert tone="error">{error}</Alert> : null}

          {loading ? (
            <div className="brand-panel surface-grid relative flex min-h-[560px] items-center justify-center overflow-hidden rounded-[32px] border p-8 text-center">
              <div className="relative space-y-4">
                <Loader2
                  className="mx-auto h-8 w-8 animate-spin text-brand-accent"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    Generating swipe-worthy slides...
                  </h2>
                  <p className="mt-1 max-w-md text-sm leading-6 text-brand-muted">
                    Swftly is shaping your ideas into creator-ready carousel
                    storytelling.
                  </p>
                  {retryNotice ? (
                    <p className="mt-3 rounded-full border border-brand-accent/[0.28] bg-brand-accent/10 px-3 py-1.5 text-xs font-semibold text-[#ded8ff]">
                      {retryNotice}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : carousel ? (
            <>
              <div className="brand-panel rounded-[28px] border p-4">
                <CarouselPreview
                  carousel={carousel}
                  onChangeSlide={handleSlideChange}
                  onDeleteSlide={deleteSlideById}
                  onDuplicateSlide={duplicateSlideById}
                  onMoveSlide={moveSlide}
                  onSelectElement={setSelectedElementId}
                  onSelectImage={setSelectedImageId}
                  onSelectSlide={selectSlide}
                  selectedElementId={selectedElementId}
                  selectedImageId={selectedImageId}
                  selectedSlideId={selectedSlideId ?? undefined}
                  slideRefs={slideRefs}
                  style={currentTheme.style}
                  theme={currentTheme}
                />
              </div>
              <div className="brand-panel rounded-[28px] border p-4">
                <ExportActions
                  carousel={carousel}
                  selectedSlideId={selectedSlideId ?? undefined}
                  slideRefs={slideRefs}
                />
              </div>
            </>
          ) : (
            <SwftlyEmptyPreview />
          )}
        </section>
      </div>
    </main>
  );
}

const GENERATION_API_MAX_ATTEMPTS = 3;
const GENERATION_API_BASE_DELAY_MS = 1200;
const GENERATION_API_JITTER_MS = 500;
const RETRYABLE_GENERATION_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const RETRYABLE_GENERATION_ERROR_CODES = new Set([
  "RATE_LIMITED",
  "PROVIDER_ERROR",
  "INVALID_JSON",
  "INVALID_SCHEMA",
  "INVALID_SLIDE_COUNT",
  "UNEXPECTED_ERROR"
]);

async function requestCarouselWithRetry(
  input: GenerateCarouselInput,
  onRetry: (message: string) => void
): Promise<CarouselResponse> {
  for (let attempt = 1; attempt <= GENERATION_API_MAX_ATTEMPTS; attempt += 1) {
    let response: Response;
    let payload: GenerateCarouselApiResponse;

    try {
      response = await fetch("/api/generate-carousel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(input)
      });

      payload = (await response.json()) as GenerateCarouselApiResponse;
    } catch (requestError) {
      if (attempt < GENERATION_API_MAX_ATTEMPTS) {
        await waitBeforeGenerationRetry(attempt, onRetry);
        continue;
      }

      throw requestError;
    }

    if (payload.ok) {
      return payload.data;
    }

    if (
      attempt < GENERATION_API_MAX_ATTEMPTS &&
      shouldRetryGenerationRequest(response.status, payload.error.code)
    ) {
      await waitBeforeGenerationRetry(attempt, onRetry);
      continue;
    }

    throw new Error(payload.error.message);
  }

  throw new Error("Gemini is temporarily overloaded. Please try again.");
}

function shouldRetryGenerationRequest(status: number, code: string) {
  return (
    RETRYABLE_GENERATION_STATUSES.has(status) &&
    RETRYABLE_GENERATION_ERROR_CODES.has(code)
  );
}

async function waitBeforeGenerationRetry(
  attempt: number,
  onRetry: (message: string) => void
) {
  const delayMs =
    GENERATION_API_BASE_DELAY_MS * 2 ** (attempt - 1) +
    Math.random() * GENERATION_API_JITTER_MS;

  onRetry(
    `Gemini is busy. Retrying request ${attempt + 1}/${GENERATION_API_MAX_ATTEMPTS} in ${Math.ceil(
      delayMs / 1000
    )}s...`
  );

  await sleep(delayMs);
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function SwftlyEmptyPreview() {
  const mockSlides = [
    {
      title: "Hook",
      body: "Make the first slide impossible to ignore.",
      accent: "bg-brand-accent"
    },
    {
      title: "Story",
      body: "Turn raw notes into a clean narrative arc.",
      accent: "bg-[#00c2ff]"
    },
    {
      title: "Export",
      body: "Ship polished slides for every feed format.",
      accent: "bg-[#35d49b]"
    }
  ];

  return (
    <div className="brand-panel surface-grid relative min-h-[calc(100vh-132px)] overflow-hidden rounded-[32px] border p-5 shadow-brand sm:p-8 lg:min-h-[660px]">
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-accent/70 to-transparent" />
      <div className="relative grid min-h-[560px] items-center gap-8 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="max-w-md space-y-6 text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/75">
            <Sparkles className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
            AI storytelling studio
          </span>
          <div className="space-y-4">
            <h2 className="brand-gradient-text font-display text-4xl font-bold leading-tight tracking-normal sm:text-5xl">
              Turn ideas into swipe-worthy carousels.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-brand-muted sm:text-base">
              Paste a draft and Swftly will shape it into a polished,
              editable carousel for Instagram or LinkedIn.
            </p>
          </div>
          <div className="grid max-w-sm grid-cols-3 gap-2">
            {mockSlides.map((slide) => (
              <div
                className="rounded-[18px] border border-white/10 bg-white/[0.045] p-3"
                key={slide.title}
              >
                <span className={`mb-3 block h-1 w-8 rounded-full ${slide.accent}`} />
                <p className="text-xs font-semibold text-white">{slide.title}</p>
                <p className="mt-1 text-[11px] leading-4 text-white/[0.52]">
                  {slide.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto h-[520px] w-full max-w-[660px]">
          <div className="absolute left-4 top-16 h-[360px] w-[260px] -rotate-6 rounded-[30px] border border-white/[0.35] bg-[#fbefef] p-6 text-[#111214] opacity-70 shadow-[0_32px_80px_rgba(0,0,0,0.36)] sm:left-10 sm:w-[300px]">
            <MockSlideContent label="01" title="From long read" muted />
          </div>
          <div className="absolute right-2 top-8 h-[385px] w-[270px] rotate-6 rounded-[30px] border border-white/[0.35] bg-[#eef4ff] p-6 text-[#111214] opacity-80 shadow-[0_32px_80px_rgba(0,0,0,0.36)] sm:right-12 sm:w-[315px]">
            <MockSlideContent label="02" title="To clear story" muted />
          </div>
          <div className="absolute left-1/2 top-1/2 h-[430px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-white/70 bg-[#fff8f3] p-7 text-[#111214] shadow-[0_46px_120px_rgba(7,8,12,0.62)] sm:w-[350px]">
            <div className="mb-12 flex items-center justify-between">
              <span className="rounded-full bg-[#111214] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                Swftly
              </span>
              <span className="text-xs font-bold text-[#7c5cff]">03</span>
            </div>
            <h3 className="font-display text-4xl font-bold leading-[1.02] tracking-normal">
              Swipe-worthy in minutes.
            </h3>
            <p className="mt-5 max-w-[230px] text-sm leading-6 text-[#4a4e57]">
              Strong hooks, clean pacing, and editable slides ready for your feed.
            </p>
            <div className="absolute bottom-7 left-7 right-7 space-y-2">
              <span className="block h-1.5 w-full rounded-full bg-[#111214]/12" />
              <span className="block h-1.5 w-3/4 rounded-full bg-[#111214]/12" />
              <span className="brand-gradient mt-5 block h-2 w-20 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MockSlideContent({
  label,
  title,
  muted = false
}: {
  label: string;
  title: string;
  muted?: boolean;
}) {
  return (
    <>
      <div className="mb-14 flex items-center justify-between">
        <span className="brand-gradient h-2 w-8 rounded-full" />
        <span className="text-xs font-bold text-[#7c5cff]">{label}</span>
      </div>
      <h3 className="font-display text-3xl font-bold leading-tight tracking-normal">
        {title}
      </h3>
      <div className="mt-7 space-y-3">
        <span className="block h-1.5 w-full rounded-full bg-[#111214]/12" />
        <span className="block h-1.5 w-5/6 rounded-full bg-[#111214]/12" />
        <span className="block h-1.5 w-2/3 rounded-full bg-[#111214]/12" />
      </div>
      <span
        className={`absolute bottom-6 left-6 h-8 w-8 rounded-full ${
          muted ? "bg-[#111214]/10" : "brand-gradient"
        }`}
      />
    </>
  );
}
