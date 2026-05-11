"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-36 w-full resize-y rounded-[16px] border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/[0.35] hover:border-white/20 focus:border-brand-accent/70 focus:bg-white/[0.06] focus:ring-2 focus:ring-brand-accent/20",
        className
      )}
      {...props}
    />
  );
}
