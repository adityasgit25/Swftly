"use client";

import type { ReactNode } from "react";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type {
  ElementFontWeight,
  TextAlign,
  TextElement,
  TextTransform
} from "@/types/slide-elements";
import { FONT_PRESETS } from "@/types/slide-elements";

type TextStylePanelProps = {
  element: TextElement;
  onChange: (element: TextElement) => void;
};

const weightOptions: Array<{ value: ElementFontWeight; label: string }> = [
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
  { value: 700, label: "Bold" },
  { value: 800, label: "Extra Bold" },
  { value: 900, label: "Black" }
];

export function TextStylePanel({ element, onChange }: TextStylePanelProps) {
  function updateStyle(style: Partial<TextElement["style"]>) {
    onChange({
      ...element,
      style: {
        ...element.style,
        ...style
      }
    });
  }

  return (
    <div className="space-y-3 rounded-[22px] border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="text-sm font-bold text-white">Text Style</h3>

      <Field label="Content" htmlFor="elementContent">
        <Textarea
          className="min-h-20"
          id="elementContent"
          onChange={(event) =>
            onChange({ ...element, content: event.target.value })
          }
          value={element.content}
        />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Font" htmlFor="elementFont">
          <Select
            id="elementFont"
            onChange={(event) =>
              updateStyle({
                fontFamily: event.target.value as TextElement["style"]["fontFamily"]
              })
            }
            value={element.style.fontFamily}
          >
            {FONT_PRESETS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Weight" htmlFor="elementWeight">
          <Select
            id="elementWeight"
            onChange={(event) =>
              updateStyle({
                fontWeight: Number(event.target.value) as ElementFontWeight
              })
            }
            value={element.style.fontWeight}
          >
            {weightOptions.map((weight) => (
              <option key={weight.value} value={weight.value}>
                {weight.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Size" htmlFor="elementFontSize">
          <Input
            id="elementFontSize"
            max={180}
            min={12}
            onChange={(event) =>
              updateStyle({ fontSize: Number(event.target.value) })
            }
            type="number"
            value={element.style.fontSize}
          />
        </Field>

        <Field label="Color" htmlFor="elementColor">
          <Input
            id="elementColor"
            onChange={(event) => updateStyle({ color: event.target.value })}
            type="color"
            value={element.style.color}
          />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <AlignButton
          align="left"
          current={element.style.align}
          label="Left"
          onClick={() => updateStyle({ align: "left" })}
        >
          <AlignLeft className="h-5 w-5" aria-hidden="true" />
        </AlignButton>
        <AlignButton
          align="center"
          current={element.style.align}
          label="Center"
          onClick={() => updateStyle({ align: "center" })}
        >
          <AlignCenter className="h-5 w-5" aria-hidden="true" />
        </AlignButton>
        <AlignButton
          align="right"
          current={element.style.align}
          label="Right"
          onClick={() => updateStyle({ align: "right" })}
        >
          <AlignRight className="h-5 w-5" aria-hidden="true" />
        </AlignButton>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Line height" htmlFor="elementLineHeight">
          <Input
            id="elementLineHeight"
            max={2}
            min={0.9}
            onChange={(event) =>
              updateStyle({ lineHeight: Number(event.target.value) })
            }
            step={0.05}
            type="number"
            value={element.style.lineHeight}
          />
        </Field>
        <Field label="Spacing" htmlFor="elementLetterSpacing">
          <Input
            id="elementLetterSpacing"
            max={8}
            min={-2}
            onChange={(event) =>
              updateStyle({ letterSpacing: Number(event.target.value) })
            }
            step={0.5}
            type="number"
            value={element.style.letterSpacing}
          />
        </Field>
      </div>

      <Field label="Transform" htmlFor="elementTransform">
        <Select
          id="elementTransform"
          onChange={(event) =>
            updateStyle({ textTransform: event.target.value as TextTransform })
          }
          value={element.style.textTransform}
        >
          <option value="none">None</option>
          <option value="uppercase">Uppercase</option>
          <option value="lowercase">Lowercase</option>
          <option value="titlecase">Title Case</option>
        </Select>
      </Field>

      <label className="flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-3 text-sm font-medium text-white/70">
        <input
          checked={Boolean(element.style.shadow?.enabled)}
          className="h-4 w-4 accent-brand-accent"
          onChange={(event) =>
            updateStyle({
              shadow: {
                enabled: event.target.checked,
                color: element.style.shadow?.color ?? "#000000",
                blur: element.style.shadow?.blur ?? 12,
                offsetX: element.style.shadow?.offsetX ?? 0,
                offsetY: element.style.shadow?.offsetY ?? 4,
                opacity: element.style.shadow?.opacity ?? 0.35
              }
            })
          }
          type="checkbox"
        />
        Shadow
      </label>
    </div>
  );
}

function AlignButton({
  align,
  children,
  current,
  label,
  onClick
}: {
  align: TextAlign;
  children: ReactNode;
  current: TextAlign;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      className={current === align ? "border-brand-accent text-[#ded8ff]" : ""}
      onClick={onClick}
      type="button"
      variant="secondary"
    >
      {children}
      {label}
    </Button>
  );
}
