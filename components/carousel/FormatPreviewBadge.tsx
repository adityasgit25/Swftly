import { PLATFORM_PRESETS } from "@/lib/platform-presets";
import type { CarouselFormat } from "@/types/carousel";

type FormatPreviewBadgeProps = {
  format: CarouselFormat;
};

export function FormatPreviewBadge({ format }: FormatPreviewBadgeProps) {
  const platform = PLATFORM_PRESETS[format.platform];

  return (
    <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-elevated px-3 py-1 text-xs font-semibold text-brand-muted">
      {platform.label} | {format.width} x {format.height} |{" "}
      {format.aspectRatio}
    </span>
  );
}
