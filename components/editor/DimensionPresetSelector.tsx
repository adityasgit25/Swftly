"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { getDimensionPresetsForPlatform } from "@/lib/platform-presets";
import type { DimensionPresetId, Platform } from "@/types/carousel";

type DimensionPresetSelectorProps = {
  platform: Platform;
  value: DimensionPresetId;
  onChange: (dimensionPresetId: DimensionPresetId) => void;
};

export function DimensionPresetSelector({
  platform,
  value,
  onChange
}: DimensionPresetSelectorProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
        Choose size
      </legend>
      <div className="grid grid-cols-1 gap-2">
        {getDimensionPresetsForPlatform(platform).map((preset) => {
          const selected = value === preset.id;

          return (
            <button
              className={cn(
                "relative flex items-center justify-between gap-3 overflow-hidden rounded-[18px] border px-3 py-3 text-left transition duration-200 hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent",
                selected
                  ? "border-brand-accent/[0.45] bg-white/[0.08] shadow-[0_16px_42px_rgba(124,92,255,0.14)]"
                  : "border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.055]"
              )}
              key={preset.id}
              onClick={() => onChange(preset.id)}
              type="button"
            >
              {selected ? (
                <span className="brand-gradient absolute bottom-3 left-0 top-3 w-1 rounded-r-full" />
              ) : null}
              <span>
                <span className="block text-sm font-semibold text-brand-text">
                  {preset.recommended ? "Recommended: " : ""}
                  {preset.name.replace(/^Instagram |^LinkedIn /, "")}
                </span>
                <span className="mt-1 block text-xs text-brand-muted">
                  {preset.width} x {preset.height} ({preset.aspectRatio})
                </span>
              </span>
              {selected ? (
                <span className="brand-gradient flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white shadow-glow">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
              ) : preset.recommended ? (
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-white/70">
                  Best
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
