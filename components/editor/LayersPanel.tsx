"use client";

import type { ReactNode } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Unlock
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { SlideElement } from "@/types/slide-elements";

type LayersPanelProps = {
  elements: SlideElement[];
  selectedElementId: string | null;
  onDelete: (id: string) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onSelect: (id: string) => void;
  onToggleLocked: (id: string) => void;
  onToggleVisible: (id: string) => void;
};

export function LayersPanel({
  elements,
  selectedElementId,
  onDelete,
  onMoveLayer,
  onSelect,
  onToggleLocked,
  onToggleVisible
}: LayersPanelProps) {
  return (
    <div className="space-y-3 rounded-[22px] border border-white/10 bg-black/20 p-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-white">
          Slide Elements
        </h3>
        <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs font-semibold text-white/50">
          {elements.length}
        </span>
      </div>
      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {[...elements]
          .sort((first, second) => second.zIndex - first.zIndex)
          .map((element) => {
            const selected = element.id === selectedElementId;

            return (
              <div
                className={cn(
                  "rounded-[16px] border p-3 transition",
                  selected
                    ? "border-brand-accent/60 bg-brand-accent/[0.12] shadow-[0_14px_34px_rgba(124,92,255,0.12)]"
                    : "border-white/10 bg-white/[0.035] hover:bg-white/[0.055]"
                )}
                key={element.id}
              >
                <button
                  className="block min-w-0 text-left"
                  onClick={() => onSelect(element.id)}
                  type="button"
                >
                  <span className="block truncate text-sm font-semibold text-white">
                    {element.name ?? labelForElement(element)}
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/[0.38]">
                    {element.source} {element.type}
                  </span>
                </button>

                <div className="mt-3 grid grid-cols-5 gap-1.5">
                  <MiniButton
                    label={element.visible ? "Hide" : "Show"}
                    onClick={() => onToggleVisible(element.id)}
                  >
                    {element.visible ? (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </MiniButton>
                  <MiniButton
                    label={element.locked ? "Unlock" : "Lock"}
                    onClick={() => onToggleLocked(element.id)}
                  >
                    {element.locked ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Unlock className="h-4 w-4" aria-hidden="true" />
                    )}
                  </MiniButton>
                  <MiniButton
                    label="Move up"
                    onClick={() => onMoveLayer(element.id, "up")}
                  >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </MiniButton>
                  <MiniButton
                    label="Move down"
                    onClick={() => onMoveLayer(element.id, "down")}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </MiniButton>
                  <MiniButton label="Delete" onClick={() => onDelete(element.id)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </MiniButton>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}

function MiniButton({
  children,
  label,
  onClick
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={label}
      className="min-h-9 w-full rounded-[12px] px-0"
      onClick={onClick}
      type="button"
      variant="ghost"
    >
      {children}
    </Button>
  );
}

function labelForElement(element: SlideElement) {
  if (element.type === "text") {
    return `${element.role} text`;
  }

  if (element.type === "image") {
    return element.source === "ai" ? "AI Image" : "Image";
  }

  if (element.type === "shape") {
    return `${element.shape} shape`;
  }

  return `${element.decoration} decoration`;
}
