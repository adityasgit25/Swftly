"use client";

import { cn } from "@/lib/cn";
import { PLATFORM_PRESETS } from "@/lib/platform-presets";
import type { Platform } from "@/types/carousel";

type PlatformSelectorProps = {
  value: Platform;
  onChange: (platform: Platform) => void;
};

export function PlatformSelector({ value, onChange }: PlatformSelectorProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-white/[0.58]">
        Where will you post this?
      </legend>
      <div className="grid grid-cols-1 gap-2 rounded-[22px] border border-white/10 bg-black/20 p-1.5 sm:grid-cols-2">
        {(Object.keys(PLATFORM_PRESETS) as Platform[]).map((platform) => {
          const preset = PLATFORM_PRESETS[platform];
          const selected = value === platform;
          const Icon = platform === "instagram" ? InstagramGlyph : LinkedInGlyph;
          const iconBackground =
            platform === "instagram"
              ? "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_6%,#fd5949_44%,#d6249f_62%,#285AEB_92%)]"
              : "bg-[#0a66c2]";

          return (
            <button
              className={cn(
                "min-h-[108px] rounded-[18px] border px-3 py-3 text-left transition duration-200 hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent",
                selected
                  ? "border-white/[0.12] bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_45px_rgba(124,92,255,0.16)]"
                  : "border-transparent bg-transparent hover:bg-white/[0.045]"
              )}
              key={platform}
              onClick={() => onChange(platform)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-[12px] text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)]",
                    selected
                      ? iconBackground
                      : "bg-white/[0.06] text-white/[0.62]"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-brand-text">
                  {preset.label}
                </span>
              </span>
              <span className="mt-3 block text-xs leading-5 text-white/[0.58]">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        height="15"
        rx="4.2"
        stroke="currentColor"
        strokeWidth="2"
        width="15"
        x="4.5"
        y="4.5"
      />
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="16.7" cy="7.3" fill="currentColor" r="1.2" />
    </svg>
  );
}

function LinkedInGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <circle cx="6.8" cy="6.8" r="2.1" />
      <path d="M5 10h3.6v9H5zM11 10h3.45v1.25c.52-.78 1.42-1.55 3.02-1.55 2.35 0 4.03 1.5 4.03 4.73V19h-3.6v-4.08c0-1.3-.48-2.18-1.62-2.18-.88 0-1.4.6-1.64 1.18-.08.2-.08.48-.08.78V19H11z" />
    </svg>
  );
}
