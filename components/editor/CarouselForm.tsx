"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Alert } from "@/components/ui/Alert";
import { DimensionPresetSelector } from "@/components/editor/DimensionPresetSelector";
import { PlatformSelector } from "@/components/editor/PlatformSelector";
import {
  clampSlideCountForPlatform,
  getDefaultDimensionForPlatform,
  getDefaultStyleForPlatform,
  getDefaultToneForPlatform,
  getPlatformPreset
} from "@/lib/platform-presets";
import type {
  CarouselStyle,
  CarouselTone,
  DimensionPresetId,
  GenerateCarouselInput,
  Platform
} from "@/types/carousel";

type CarouselFormProps = {
  onSubmit: (input: GenerateCarouselInput) => void;
  loading: boolean;
};

const toneOptions: Array<{ value: CarouselTone; label: string }> = [
  { value: "educational", label: "Educational" },
  { value: "bold", label: "Bold" },
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "inspirational", label: "Inspirational" },
  { value: "witty", label: "Witty" }
];

const styleOptions: Array<{ value: CarouselStyle; label: string }> = [
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
  { value: "creator", label: "Creator" },
  { value: "startup", label: "Startup" },
  { value: "luxury", label: "Luxury" }
];

export function CarouselForm({ onSubmit, loading }: CarouselFormProps) {
  const [sourceText, setSourceText] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [dimensionPresetId, setDimensionPresetId] =
    useState<DimensionPresetId>("instagram-portrait");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState<CarouselTone>(
    getDefaultToneForPlatform("instagram")
  );
  const [slideCount, setSlideCount] = useState(7);
  const [slideCountTouched, setSlideCountTouched] = useState(false);
  const [toneTouched, setToneTouched] = useState(false);
  const [styleTouched, setStyleTouched] = useState(false);
  const [style, setStyle] = useState<CarouselStyle>(
    getDefaultStyleForPlatform("instagram")
  );
  const [includeCaption, setIncludeCaption] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [touched, setTouched] = useState(false);

  const characterCount = sourceText.trim().length;
  const validationMessage = useMemo(() => {
    if (!touched) {
      return null;
    }

    if (characterCount < 200) {
      return "Please paste at least 200 characters.";
    }

    return null;
  }, [characterCount, touched]);

  const platformPreset = getPlatformPreset(platform);

  function handlePlatformChange(nextPlatform: Platform) {
    const nextPreset = getPlatformPreset(nextPlatform);

    setPlatform(nextPlatform);
    setDimensionPresetId(getDefaultDimensionForPlatform(nextPlatform).id);
    setSlideCount((current) =>
      slideCountTouched
        ? clampSlideCountForPlatform(current, nextPlatform)
        : nextPreset.recommendedSlideCount.default
    );

    if (!toneTouched) {
      setTone(getDefaultToneForPlatform(nextPlatform));
    }

    if (!styleTouched) {
      setStyle(getDefaultStyleForPlatform(nextPlatform));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);

    if (characterCount < 200) {
      return;
    }

    onSubmit({
      sourceText,
      platform,
      dimensionPresetId,
      audience: audience.trim() || undefined,
      tone,
      slideCount,
      style,
      includeCaption,
      includeHashtags
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-accent">
            Create
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-normal text-white">
            Build a carousel
          </h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-white/[0.65]">
          AI draft
        </span>
      </div>

      <PlatformSelector value={platform} onChange={handlePlatformChange} />

      <DimensionPresetSelector
        onChange={setDimensionPresetId}
        platform={platform}
        value={dimensionPresetId}
      />

      <Field
        label="Source text"
        htmlFor="sourceText"
        hint={`${characterCount}/200`}
      >
        <Textarea
          id="sourceText"
          value={sourceText}
          onBlur={() => setTouched(true)}
          onChange={(event) => setSourceText(event.target.value)}
          placeholder="Paste an article, newsletter, transcript, or draft..."
          rows={6}
        />
      </Field>

      {validationMessage ? (
        <Alert tone="error">{validationMessage}</Alert>
      ) : null}

      <Field label="Target audience" htmlFor="audience">
        <Input
          id="audience"
          value={audience}
          onChange={(event) => setAudience(event.target.value)}
          placeholder="Founders, creators, product teams..."
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Tone" htmlFor="tone">
          <Select
            id="tone"
            value={tone}
            onChange={(event) => {
              setTone(event.target.value as CarouselTone);
              setToneTouched(true);
            }}
          >
            {toneOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Style" htmlFor="style">
          <Select
            id="style"
            value={style}
            onChange={(event) => {
              setStyle(event.target.value as CarouselStyle);
              setStyleTouched(true);
            }}
          >
            {styleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Slide count"
        htmlFor="slideCount"
        hint={`${platformPreset.recommendedSlideCount.min}-${platformPreset.recommendedSlideCount.max}`}
      >
        <Input
          id="slideCount"
          type="number"
          min={platformPreset.recommendedSlideCount.min}
          max={platformPreset.recommendedSlideCount.max}
          value={slideCount}
          onChange={(event) => {
            setSlideCount(
              clampSlideCountForPlatform(Number(event.target.value), platform)
            );
            setSlideCountTouched(true);
          }}
        />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.035] px-3 py-3 text-sm font-medium text-white/70 transition hover:bg-white/[0.055]">
          <input
            type="checkbox"
            checked={includeCaption}
            onChange={(event) => setIncludeCaption(event.target.checked)}
            className="h-4 w-4 accent-brand-accent"
          />
          Caption
        </label>
        <label className="flex items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.035] px-3 py-3 text-sm font-medium text-white/70 transition hover:bg-white/[0.055]">
          <input
            type="checkbox"
            checked={includeHashtags}
            onChange={(event) => setIncludeHashtags(event.target.checked)}
            className="h-4 w-4 accent-brand-accent"
          />
          Hashtags
        </label>
      </div>

      <Button
        className="w-full"
        disabled={loading}
        type="submit"
        variant="primary"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {loading ? "Generating..." : "Generate Carousel"}
      </Button>
    </form>
  );
}
