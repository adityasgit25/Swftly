"use client";

import {
  ChevronsDown,
  ChevronsUp,
  Copy,
  Lock,
  RotateCcw,
  Trash2,
  Unlock
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import type { ImageFitMode, SlideImage } from "@/types/carousel";

export type ImageLayerAction =
  | "forward"
  | "backward"
  | "front"
  | "back"
  | "behind-text"
  | "above-text";

type ImageControlsPanelProps = {
  image: SlideImage;
  onChange: (image: SlideImage) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayerChange: (action: ImageLayerAction) => void;
  onReset: () => void;
};

export function ImageControlsPanel({
  image,
  onChange,
  onDelete,
  onDuplicate,
  onLayerChange,
  onReset
}: ImageControlsPanelProps) {
  return (
    <div className="space-y-4 rounded-[22px] border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white">
            Image Controls
          </h3>
          {image.name ? (
            <p className="mt-1 truncate text-xs text-neutral-500">
              {image.name}
            </p>
          ) : null}
        </div>
        <Button
          className="min-h-9 px-3"
          onClick={() => onChange({ ...image, locked: !image.locked })}
          type="button"
          variant="ghost"
        >
          {image.locked ? (
            <Lock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Unlock className="h-4 w-4" aria-hidden="true" />
          )}
          {image.locked ? "Unlock" : "Lock"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={onDuplicate} type="button" variant="secondary">
          <Copy className="h-4 w-4" aria-hidden="true" />
          Duplicate
        </Button>
        <Button onClick={onDelete} type="button" variant="ghost">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={() => onLayerChange("back")}
          type="button"
          variant="secondary"
        >
          <ChevronsDown className="h-4 w-4" aria-hidden="true" />
          Back
        </Button>
        <Button
          onClick={() => onLayerChange("front")}
          type="button"
          variant="secondary"
        >
          <ChevronsUp className="h-4 w-4" aria-hidden="true" />
          Front
        </Button>
        <Button
          onClick={() => onLayerChange("behind-text")}
          type="button"
          variant="secondary"
        >
          Behind text
        </Button>
        <Button
          onClick={() => onLayerChange("above-text")}
          type="button"
          variant="secondary"
        >
          Above text
        </Button>
        <Button
          onClick={() => onLayerChange("backward")}
          type="button"
          variant="secondary"
        >
          Send back
        </Button>
        <Button
          onClick={() => onLayerChange("forward")}
          type="button"
          variant="secondary"
        >
          Bring forward
        </Button>
      </div>

      <Field label="Fit mode" htmlFor="imageFit">
        <Select
          id="imageFit"
          value={image.fit}
          onChange={(event) =>
            onChange({ ...image, fit: event.target.value as ImageFitMode })
          }
        >
          <option value="cover">Cover</option>
          <option value="contain">Contain</option>
          <option value="stretch">Stretch</option>
        </Select>
      </Field>

      <RangeField
        label={`Opacity ${Math.round(image.opacity * 100)}%`}
        max={1}
        min={0.1}
        step={0.05}
        value={image.opacity}
        onChange={(value) => onChange({ ...image, opacity: value })}
      />

      <RangeField
        label={`Radius ${image.borderRadius}px`}
        max={120}
        min={0}
        step={2}
        value={image.borderRadius}
        onChange={(value) => onChange({ ...image, borderRadius: value })}
      />

      <RangeField
        label={`Rotation ${image.rotation} deg`}
        max={30}
        min={-30}
        step={1}
        value={image.rotation}
        onChange={(value) => onChange({ ...image, rotation: value })}
      />

      <Button className="w-full" onClick={onReset} type="button" variant="ghost">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Reset position
      </Button>
    </div>
  );
}

function RangeField({
  label,
  min,
  max,
  step,
  value,
  onChange
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-[13px] font-semibold text-white/70">{label}</span>
      <input
        className="w-full accent-brand-accent"
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        step={step}
        type="range"
        value={value}
      />
    </label>
  );
}
