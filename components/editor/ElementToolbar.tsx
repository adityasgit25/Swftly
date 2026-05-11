"use client";

import {
  ChevronsDown,
  ChevronsUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Unlock
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { LayerAction, SlideElement } from "@/types/slide-elements";

type ElementToolbarProps = {
  element: SlideElement | null;
  onChange: (element: SlideElement) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayerAction: (action: LayerAction) => void;
};

export function ElementToolbar({
  element,
  onChange,
  onDelete,
  onDuplicate,
  onLayerAction
}: ElementToolbarProps) {
  if (!element) {
    return (
      <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4 text-sm leading-6 text-white/[0.62] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        Select a slide element to edit style, layer, or visibility.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-[22px] border border-white/10 bg-white/[0.035] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white">
            {element.name ?? labelForElement(element)}
          </h3>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/[0.38]">
            {element.source} {element.type}
          </p>
        </div>
        <Button
          className="min-h-10 px-3"
          onClick={() => onChange({ ...element, locked: !element.locked })}
          type="button"
          variant="ghost"
        >
          {element.locked ? (
            <Lock className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Unlock className="h-5 w-5" aria-hidden="true" />
          )}
          {element.locked ? "Unlock" : "Lock"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={() => onChange({ ...element, visible: !element.visible })}
          type="button"
          variant="secondary"
        >
          {element.visible ? (
            <EyeOff className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Eye className="h-5 w-5" aria-hidden="true" />
          )}
          {element.visible ? "Hide" : "Show"}
        </Button>
        <Button onClick={onDuplicate} type="button" variant="secondary">
          <Copy className="h-5 w-5" aria-hidden="true" />
          Duplicate
        </Button>
        <Button
          onClick={() => onLayerAction("send-to-back")}
          type="button"
          variant="secondary"
        >
          <ChevronsDown className="h-5 w-5" aria-hidden="true" />
          Back
        </Button>
        <Button
          onClick={() => onLayerAction("bring-to-front")}
          type="button"
          variant="secondary"
        >
          <ChevronsUp className="h-5 w-5" aria-hidden="true" />
          Front
        </Button>
      </div>

      <Button className="w-full" onClick={onDelete} type="button" variant="ghost">
        <Trash2 className="h-5 w-5" aria-hidden="true" />
        Delete element
      </Button>
    </div>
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
