"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
};

const variants = {
  primary:
    "border-transparent brand-gradient text-white shadow-[0_16px_45px_rgba(124,92,255,0.24)] hover:brightness-110 focus-visible:outline-brand-accent",
  secondary:
    "border-white/10 bg-white/[0.055] text-brand-text hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline-brand-accent",
  ghost:
    "border-transparent bg-transparent text-brand-muted hover:bg-white/[0.06] hover:text-white focus-visible:outline-brand-accent"
};

export function Button({
  className,
  variant = "secondary",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] border px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-px disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
