"use client";

import { Palette } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import type {
  BackgroundType,
  CarouselStyle,
  CarouselTheme,
  ColorPalette,
  FontPreset
} from "@/types/carousel";

type CarouselThemePanelProps = {
  theme: CarouselTheme;
  onChange: (theme: CarouselTheme) => void;
};

const styles: Array<{ value: CarouselStyle; label: string }> = [
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
  { value: "creator", label: "Creator" },
  { value: "startup", label: "Startup" },
  { value: "luxury", label: "Luxury" }
];

const palettes: Array<{ value: ColorPalette; label: string }> = [
  { value: "midnight", label: "Midnight" },
  { value: "cream", label: "Cream" },
  { value: "electric", label: "Electric" },
  { value: "forest", label: "Forest" },
  { value: "rose", label: "Rose" },
  { value: "mono", label: "Mono" },
  { value: "sunset", label: "Sunset" }
];

const fonts: Array<{ value: FontPreset; label: string }> = [
  { value: "inter", label: "Inter" },
  { value: "space-grotesk", label: "Space Grotesk" },
  { value: "playfair", label: "Playfair" },
  { value: "poppins", label: "Poppins" },
  { value: "dm-sans", label: "DM Sans" }
];

const backgrounds: Array<{ value: BackgroundType; label: string }> = [
  { value: "solid", label: "Solid" },
  { value: "gradient", label: "Gradient" },
  { value: "grid", label: "Grid" },
  { value: "noise", label: "Noise" },
  { value: "blob", label: "Soft wash" },
  { value: "minimal-pattern", label: "Minimal Pattern" }
];

export function CarouselThemePanel({
  theme,
  onChange
}: CarouselThemePanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
        <Palette className="h-4 w-4 text-brand-accent" aria-hidden="true" />
        Theme
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Style" htmlFor="themeStyle">
          <Select
            id="themeStyle"
            value={theme.style}
            onChange={(event) =>
              onChange({ ...theme, style: event.target.value as CarouselStyle })
            }
          >
            {styles.map((style) => (
              <option key={style.value} value={style.value}>
                {style.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Palette" htmlFor="themePalette">
          <Select
            id="themePalette"
            value={theme.palette}
            onChange={(event) =>
              onChange({
                ...theme,
                palette: event.target.value as ColorPalette
              })
            }
          >
            {palettes.map((palette) => (
              <option key={palette.value} value={palette.value}>
                {palette.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Font" htmlFor="themeFont">
          <Select
            id="themeFont"
            value={theme.font}
            onChange={(event) =>
              onChange({ ...theme, font: event.target.value as FontPreset })
            }
          >
            {fonts.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Background" htmlFor="themeBackground">
          <Select
            id="themeBackground"
            value={theme.background}
            onChange={(event) =>
              onChange({
                ...theme,
                background: event.target.value as BackgroundType
              })
            }
          >
            {backgrounds.map((background) => (
              <option key={background.value} value={background.value}>
                {background.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Text size" htmlFor="themeTextSize">
        <Select
          id="themeTextSize"
          value={theme.textSize}
          onChange={(event) =>
            onChange({
              ...theme,
              textSize: event.target.value as CarouselTheme["textSize"]
            })
          }
        >
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </Select>
      </Field>
    </div>
  );
}
