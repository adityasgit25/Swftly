"use client";

import { useState } from "react";
import type { MutableRefObject } from "react";
import { Download, PackageOpen } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  downloadSlideAsPng,
  downloadSlidesAsZip,
  slideFileName
} from "@/lib/export";
import type { CarouselResponse } from "@/types/carousel";

type ExportActionsProps = {
  carousel: CarouselResponse;
  selectedSlideId?: string;
  slideRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
};

export function ExportActions({
  carousel,
  selectedSlideId,
  slideRefs
}: ExportActionsProps) {
  const [pending, setPending] = useState<"single" | "all" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedSlide =
    carousel.slides.find((slide) => slide.id === selectedSlideId) ??
    carousel.slides[0];

  async function handleDownloadSelected() {
    setError(null);
    setPending("single");

    try {
      const node = slideRefs.current[selectedSlide.id];

      if (!node) {
        throw new Error("Selected slide is not ready to export.");
      }

      await downloadSlideAsPng(
        node,
        slideFileName(selectedSlide.slideNumber, carousel.format.platform)
      );
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Could not export the selected slide."
      );
    } finally {
      setPending(null);
    }
  }

  async function handleDownloadAll() {
    setError(null);
    setPending("all");

    try {
      await downloadSlidesAsZip(
        carousel.slides,
        slideRefs.current,
        carousel.format.platform
      );
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Could not export all slides."
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="flex-1"
          disabled={pending !== null}
          onClick={handleDownloadSelected}
          type="button"
          variant="primary"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {pending === "single" ? "Exporting..." : "Download selected"}
        </Button>
        <Button
          className="flex-1"
          disabled={pending !== null}
          onClick={handleDownloadAll}
          type="button"
        >
          <PackageOpen className="h-4 w-4" aria-hidden="true" />
          {pending === "all" ? "Exporting..." : "Download all"}
        </Button>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
    </div>
  );
}
