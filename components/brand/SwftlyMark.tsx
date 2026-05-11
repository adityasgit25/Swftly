"use client";

import { cn } from "@/lib/cn";

type SwftlyMarkProps = {
  className?: string;
  glyphClassName?: string;
};

export function SwftlyMark({ className, glyphClassName }: SwftlyMarkProps) {
  return (
    <span
      className={cn(
        "brand-gradient relative inline-flex items-center justify-center overflow-hidden rounded-[18px] text-white shadow-[0_18px_55px_rgba(124,92,255,0.26)]",
        className
      )}
    >
      <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.32),transparent_44%)]" />
      <span className="absolute -right-4 -top-5 h-12 w-12 rounded-full bg-white/20 blur-xl" />
      <svg
        aria-hidden="true"
        className={cn("relative h-7 w-7", glyphClassName)}
        fill="none"
        viewBox="0 0 32 32"
      >
        <rect
          height="18"
          rx="4"
          stroke="currentColor"
          strokeWidth="2.4"
          width="16"
          x="7"
          y="7"
        />
        <path
          d="M11 12h8M11 16h6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.2"
        />
        <path
          d="M19 22h6m0 0-3-3m3 3-3 3"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.4"
        />
      </svg>
    </span>
  );
}

export function SwftlyWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-[1.7rem] font-black leading-none tracking-normal text-white",
        className
      )}
    >
      Sw
      <span className="brand-gradient-text">ft</span>
      ly
    </span>
  );
}
