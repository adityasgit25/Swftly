"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-[16px] border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white outline-none transition placeholder:text-white/[0.35] hover:border-white/20 focus:border-brand-accent/70 focus:bg-white/[0.06] focus:ring-2 focus:ring-brand-accent/20",
        className
      )}
      {...props}
    />
  );
}
