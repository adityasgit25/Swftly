"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { ChevronDown, FileText, ImagePlus } from "lucide-react";
import {
  getDefaultLayoutForType,
  getDefaultVisualElementForType
} from "@/lib/carousel-defaults";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { ImageUploadButton } from "@/components/editor/ImageUploadButton";
import {
  ImageControlsPanel,
  type ImageLayerAction
} from "@/components/editor/ImageControlsPanel";
import { ElementToolbar } from "@/components/editor/ElementToolbar";
import { LayersPanel } from "@/components/editor/LayersPanel";
import { TextStylePanel } from "@/components/editor/TextStylePanel";
import { PLATFORM_TEXT_LIMITS } from "@/lib/platform-presets";
import {
  applyLayerAction,
  createUserImageElement,
  duplicateElement,
  updateElementsOnSlide,
  updateTextRoleOnSlide
} from "@/lib/slide-migrations";
import type {
  CarouselFormat,
  CarouselImageFocalPoint,
  CarouselImagePlacement,
  CarouselSlide,
  CarouselSlideType,
  SlideImage,
  SlideLayout,
  VisualElement
} from "@/types/carousel";
import type {
  DecorationElement,
  ImageElement,
  LayerAction,
  ShapeElement,
  SlideElement
} from "@/types/slide-elements";

type SlideEditorProps = {
  slide: CarouselSlide;
  format: CarouselFormat;
  selectedElementId?: string | null;
  selectedImageId?: string | null;
  onSelectElement?: (elementId: string | null) => void;
  onSelectImage?: (imageId: string | null) => void;
  onChange: (slide: CarouselSlide) => void;
};

type ResolveImageResponse =
  | {
      ok: true;
      data: Pick<
        CarouselSlide,
        "imageUrl" | "imageAlt" | "imageCredit" | "imageSourceUrl"
      >;
    }
  | {
      ok: false;
      error: {
        message: string;
      };
    };

const slideTypeOptions: Array<{ value: CarouselSlideType; label: string }> = [
  { value: "hook", label: "Hook" },
  { value: "problem", label: "Problem" },
  { value: "insight", label: "Insight" },
  { value: "steps", label: "Steps" },
  { value: "example", label: "Example" },
  { value: "quote", label: "Quote" },
  { value: "stat", label: "Stat" },
  { value: "summary", label: "Summary" },
  { value: "cta", label: "CTA" }
];

const layoutOptions: Array<{ value: SlideLayout; label: string }> = [
  { value: "centered", label: "Centered" },
  { value: "split", label: "Split" },
  { value: "top-heavy", label: "Top Heavy" },
  { value: "big-number", label: "Big Number" },
  { value: "quote", label: "Quote" },
  { value: "checklist", label: "Checklist" },
  { value: "stat-highlight", label: "Stat Highlight" },
  { value: "before-after", label: "Before / After" },
  { value: "image-focus", label: "Image Focus" },
  { value: "text-over-image", label: "Text Over Image" },
  { value: "cta", label: "CTA" }
];

const visualElementOptions: Array<{ value: VisualElement; label: string }> = [
  { value: "none", label: "None" },
  { value: "number-badge", label: "Number Badge" },
  { value: "quote-mark", label: "Quote Mark" },
  { value: "arrow", label: "Arrow" },
  { value: "checkmarks", label: "Checkmarks" },
  { value: "warning", label: "Warning" },
  { value: "sparkle", label: "Sparkle" },
  { value: "circle-highlight", label: "Circle Highlight" },
  { value: "underline", label: "Underline" },
  { value: "divider", label: "Divider" }
];

export function SlideEditor({
  format,
  slide,
  selectedElementId,
  selectedImageId,
  onSelectElement,
  onSelectImage,
  onChange
}: SlideEditorProps) {
  const [resolvingImage, setResolvingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const selectedImage = slide.images.find((image) => image.id === selectedImageId);
  const selectedElement =
    slide.elements.find((element) => element.id === selectedElementId) ?? null;
  const hasElements = slide.elements.length > 0;
  const readabilityWarnings = getReadabilityWarnings(slide, format);
  const textLimits = PLATFORM_TEXT_LIMITS[format.platform];
  const nextImageZIndex = hasElements
    ? Math.max(12, ...slide.elements.map((element) => element.zIndex)) + 1
    : Math.max(12, ...slide.images.map((image) => image.zIndex)) + 1;

  async function handleResolveImage() {
    const query = slide.imageQuery?.trim();

    if (!query) {
      setImageError("Enter an image query first.");
      return;
    }

    setResolvingImage(true);
    setImageError(null);

    try {
      const response = await fetch("/api/resolve-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query })
      });
      const payload = (await response.json()) as ResolveImageResponse;

      if (!payload.ok) {
        throw new Error(payload.error.message);
      }

      const nextSlide = {
        ...slide,
        ...payload.data,
        imagePlacement: slide.imagePlacement ?? defaultPlacementFor(slide.type),
        imageFocalPoint: slide.imageFocalPoint ?? "center"
      };

      if (hasElements && payload.data.imageUrl) {
        onChange(
          updateElementsOnSlide(
            nextSlide,
            slide.elements.map((element) =>
              element.type === "image" && element.source === "ai"
                ? {
                    ...element,
                    src: payload.data.imageUrl ?? element.src,
                    alt: payload.data.imageAlt ?? element.alt,
                    name: payload.data.imageCredit ?? element.name
                  }
                : element
            )
          )
        );
        return;
      }

      onChange(nextSlide);
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : "Could not resolve an image for this query."
      );
    } finally {
      setResolvingImage(false);
    }
  }

  function handleTypeChange(type: CarouselSlideType) {
    onChange({
      ...slide,
      type,
      layout: getDefaultLayoutForType(type),
      visualElement: getDefaultVisualElementForType(type)
    });
  }

  function handleUpload(image: SlideImage) {
    if (!hasElements && slide.images.length >= 3) {
      setImageError("Each slide can have up to 3 uploaded images.");
      return;
    }

    if (hasElements) {
      const element = createUserImageElement({
        fileName: image.name,
        format,
        mimeType: image.mimeType,
        src: image.src,
        zIndex: nextImageZIndex
      });

      onChange(updateElementsOnSlide(slide, [...slide.elements, element]));
      onSelectElement?.(element.id);
      onSelectImage?.(null);
      return;
    }

    onChange({ ...slide, images: [...slide.images, image] });
    onSelectImage?.(image.id);
  }

  function updateElement(element: SlideElement) {
    onChange(
      updateElementsOnSlide(
        slide,
        slide.elements.map((item) => (item.id === element.id ? element : item))
      )
    );
  }

  function deleteElement(elementId = selectedElementId ?? undefined) {
    if (!elementId) {
      return;
    }

    onChange(
      updateElementsOnSlide(
        slide,
        slide.elements.filter((element) => element.id !== elementId)
      )
    );
    onSelectElement?.(null);
  }

  function duplicateSelectedElement() {
    if (!selectedElement) {
      return;
    }

    const copy = duplicateElement(selectedElement);
    onChange(updateElementsOnSlide(slide, [...slide.elements, copy]));
    onSelectElement?.(copy.id);
  }

  function handleElementLayerAction(action: LayerAction) {
    if (!selectedElement) {
      return;
    }

    onChange(
      updateElementsOnSlide(
        slide,
        applyLayerAction(slide.elements, selectedElement.id, action)
      )
    );
  }

  function toggleElementVisible(elementId: string) {
    onChange(
      updateElementsOnSlide(
        slide,
        slide.elements.map((element) =>
          element.id === elementId
            ? { ...element, visible: !element.visible }
            : element
        )
      )
    );
  }

  function toggleElementLocked(elementId: string) {
    onChange(
      updateElementsOnSlide(
        slide,
        slide.elements.map((element) =>
          element.id === elementId ? { ...element, locked: !element.locked } : element
        )
      )
    );
  }

  function moveElementLayer(elementId: string, direction: "up" | "down") {
    onChange(
      updateElementsOnSlide(
        slide,
        applyLayerAction(
          slide.elements,
          elementId,
          direction === "up" ? "bring-forward" : "send-backward"
        )
      )
    );
  }

  async function replaceSelectedImage(file: File | undefined) {
    if (!file || !selectedElement || selectedElement.type !== "image") {
      return;
    }

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setImageError("Use a PNG, JPEG, or WebP image.");
      return;
    }

    const src = await readFileAsDataUrl(file);

    updateElement({
      ...selectedElement,
      src,
      source: "user",
      name: file.name,
      mimeType: file.type
    });
  }

  function updateLegacyText(
    field: "headline" | "body" | "visualCue",
    value: string
  ) {
    if (!hasElements) {
      onChange({ ...slide, [field]: value });
      return;
    }

    const role =
      field === "headline" ? "headline" : field === "body" ? "body" : "label";

    onChange(updateTextRoleOnSlide({ ...slide, [field]: value }, role, value));
  }

  function updateSelectedImage(image: SlideImage) {
    onChange({
      ...slide,
      images: slide.images.map((item) => (item.id === image.id ? image : item))
    });
  }

  function deleteSelectedImage() {
    if (!selectedImage) {
      return;
    }

    onChange({
      ...slide,
      images: slide.images.filter((image) => image.id !== selectedImage.id)
    });
    onSelectImage?.(null);
  }

  function duplicateSelectedImage() {
    if (!selectedImage || slide.images.length >= 3) {
      setImageError("Each slide can have up to 3 uploaded images.");
      return;
    }

    const copy = {
      ...selectedImage,
      id: createId(),
      x: clamp(selectedImage.x + 40, 0, format.width - selectedImage.width),
      y: clamp(selectedImage.y + 40, 0, format.height - selectedImage.height),
      zIndex: nextImageZIndex
    };

    onChange({ ...slide, images: [...slide.images, copy] });
    onSelectImage?.(copy.id);
  }

  function handleLayerChange(action: ImageLayerAction) {
    if (!selectedImage) {
      return;
    }

    const zIndexes = slide.images.map((image) => image.zIndex);
    const minZ = Math.min(...zIndexes);
    const maxZ = Math.max(...zIndexes);
    const nextZIndex = {
      forward: selectedImage.zIndex + 1,
      backward: selectedImage.zIndex - 1,
      front: maxZ + 1,
      back: minZ - 1,
      "behind-text": 8,
      "above-text": 18
    }[action];

    updateSelectedImage({ ...selectedImage, zIndex: nextZIndex });
  }

  function resetSelectedImage() {
    if (!selectedImage) {
      return;
    }

    updateSelectedImage({
      ...selectedImage,
      x: Math.round(format.width * 0.13),
      y: Math.round(format.height * 0.22),
      width: Math.round(format.width * 0.74),
      height: Math.round(format.height * 0.37),
      rotation: 0
    });
  }

  function resetSlideToOriginal() {
    if (!slide.original) {
      return;
    }

    onChange({
      ...slide,
      headline: slide.original.headline,
      body: slide.original.body,
      visualCue: slide.original.visualCue,
      images: slide.original.images ?? []
    });
    onSelectImage?.(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-white/[0.035] px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] text-white shadow-glow">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-white">
              Slide {slide.slideNumber}
            </h2>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/40">
              {slide.type}
            </p>
          </div>
        </div>
        {slide.original ? (
          <Button
            className="min-h-9 px-3"
            onClick={resetSlideToOriginal}
            type="button"
            variant="ghost"
          >
            Reset
          </Button>
        ) : null}
      </div>

      {hasElements ? (
        <ElementEditingPanel
          elements={slide.elements}
          selectedElement={selectedElement}
          selectedElementId={selectedElementId ?? null}
          onChangeElement={updateElement}
          onDeleteElement={deleteElement}
          onDuplicateElement={duplicateSelectedElement}
          onLayerAction={handleElementLayerAction}
          onMoveLayer={moveElementLayer}
          onReplaceImage={replaceSelectedImage}
          onSelectElement={(id) => onSelectElement?.(id)}
          onToggleLocked={toggleElementLocked}
          onToggleVisible={toggleElementVisible}
        />
      ) : null}

      <ControlSection
        defaultOpen={!hasElements}
        meta={hasElements ? "legacy fields" : undefined}
        title="Slide Content"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Slide type" htmlFor="slideType">
            <Select
              id="slideType"
              value={slide.type}
              onChange={(event) =>
                handleTypeChange(event.target.value as CarouselSlideType)
              }
            >
              {slideTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Layout" htmlFor="slideLayout">
            <Select
              id="slideLayout"
              value={slide.layout}
              onChange={(event) =>
                onChange({
                  ...slide,
                  layout: event.target.value as SlideLayout
                })
              }
            >
              {layoutOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Visual element" htmlFor="slideVisualElement">
          <Select
            id="slideVisualElement"
            value={slide.visualElement}
            onChange={(event) =>
              onChange({
                ...slide,
                visualElement: event.target.value as VisualElement
              })
            }
          >
            {visualElementOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Headline"
          htmlFor="slideHeadline"
          hint={`${slide.headline.length}/${textLimits.headlineMax}`}
        >
          <Input
            id="slideHeadline"
            value={slide.headline}
            onChange={(event) =>
              updateLegacyText("headline", event.target.value)
            }
          />
        </Field>

        <Field
          label="Body"
          htmlFor="slideBody"
          hint={`${slide.body.length}/${textLimits.bodyMax}`}
        >
          <Textarea
            id="slideBody"
            className="min-h-24"
            value={slide.body}
            onChange={(event) => updateLegacyText("body", event.target.value)}
          />
        </Field>

        <Field
          label="Visual cue"
          htmlFor="slideVisualCue"
          hint={`${slide.visualCue.length}/${textLimits.visualCueMax}`}
        >
          <Input
            id="slideVisualCue"
            value={slide.visualCue}
            onChange={(event) =>
              updateLegacyText("visualCue", event.target.value)
            }
          />
        </Field>
      </ControlSection>

      {readabilityWarnings.length > 0 ? (
        <Alert tone="info">{readabilityWarnings.join(" ")}</Alert>
      ) : null}

      <ControlSection defaultOpen={!hasElements} title="AI Image Source">
        <Field label="Image query" htmlFor="slideImageQuery">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Input
              id="slideImageQuery"
              value={slide.imageQuery ?? ""}
              onChange={(event) =>
                onChange({ ...slide, imageQuery: event.target.value })
              }
              placeholder="Search phrase used for the selected image"
            />
            <Button
              className="px-3"
              disabled={resolvingImage}
              onClick={handleResolveImage}
              type="button"
              variant="secondary"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {resolvingImage ? "Finding..." : "Replace"}
            </Button>
          </div>
        </Field>

        {slide.imageUrl ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Placement" htmlFor="slideImagePlacement">
              <Select
                id="slideImagePlacement"
                value={slide.imagePlacement ?? "none"}
                onChange={(event) =>
                  onChange({
                    ...slide,
                    imagePlacement: event.target.value as CarouselImagePlacement
                  })
                }
              >
                <option value="background">Background</option>
                <option value="top">Top</option>
                <option value="side">Side</option>
                <option value="none">None</option>
              </Select>
            </Field>

            <Field label="Focal point" htmlFor="slideImageFocalPoint">
              <Select
                id="slideImageFocalPoint"
                value={slide.imageFocalPoint ?? "center"}
                onChange={(event) =>
                  onChange({
                    ...slide,
                    imageFocalPoint: event.target
                      .value as CarouselImageFocalPoint
                  })
                }
              >
                <option value="center">Center</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </Select>
            </Field>
          </div>
        ) : null}
      </ControlSection>

      <ControlSection
        defaultOpen={!hasElements}
        meta={
          hasElements
            ? `${slide.elements.filter((element) => element.type === "image").length}/6`
            : `${slide.images.length}/3`
        }
        title="Uploads"
      >
        <ImageUploadButton
            disabled={
              hasElements
                ? slide.elements.filter((element) => element.type === "image")
                    .length >= 6
                : slide.images.length >= 3
            }
            format={format}
            onUpload={handleUpload}
            zIndex={nextImageZIndex}
          />
      </ControlSection>

      {imageError ? <Alert tone="error">{imageError}</Alert> : null}

      {selectedImage && !hasElements ? (
        <ImageControlsPanel
          image={selectedImage}
          onChange={updateSelectedImage}
          onDelete={deleteSelectedImage}
          onDuplicate={duplicateSelectedImage}
          onLayerChange={handleLayerChange}
          onReset={resetSelectedImage}
        />
      ) : null}
    </div>
  );
}

function ElementEditingPanel({
  elements,
  selectedElement,
  selectedElementId,
  onChangeElement,
  onDeleteElement,
  onDuplicateElement,
  onLayerAction,
  onMoveLayer,
  onReplaceImage,
  onSelectElement,
  onToggleLocked,
  onToggleVisible
}: {
  elements: SlideElement[];
  selectedElement: SlideElement | null;
  selectedElementId: string | null;
  onChangeElement: (element: SlideElement) => void;
  onDeleteElement: (id?: string) => void;
  onDuplicateElement: () => void;
  onLayerAction: (action: LayerAction) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onReplaceImage: (file: File | undefined) => void;
  onSelectElement: (id: string) => void;
  onToggleLocked: (id: string) => void;
  onToggleVisible: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <ElementToolbar
        element={selectedElement}
        onChange={onChangeElement}
        onDelete={() => onDeleteElement()}
        onDuplicate={onDuplicateElement}
        onLayerAction={onLayerAction}
      />

      {selectedElement?.type === "text" ? (
        <TextStylePanel element={selectedElement} onChange={onChangeElement} />
      ) : null}

      {selectedElement?.type === "image" ? (
        <ImageElementPanel
          element={selectedElement}
          onChange={onChangeElement}
          onReplaceImage={onReplaceImage}
        />
      ) : null}

      {selectedElement?.type === "shape" ? (
        <ShapeElementPanel element={selectedElement} onChange={onChangeElement} />
      ) : null}

      {selectedElement?.type === "decoration" ? (
        <DecorationElementPanel
          element={selectedElement}
          onChange={onChangeElement}
        />
      ) : null}

      <ControlSection
        defaultOpen={false}
        meta={String(elements.length)}
        title="Layers"
      >
        <LayersPanel
          elements={elements}
          selectedElementId={selectedElementId}
          onDelete={onDeleteElement}
          onMoveLayer={onMoveLayer}
          onSelect={onSelectElement}
          onToggleLocked={onToggleLocked}
          onToggleVisible={onToggleVisible}
        />
      </ControlSection>
    </div>
  );
}

function ImageElementPanel({
  element,
  onChange,
  onReplaceImage
}: {
  element: ImageElement;
  onChange: (element: ImageElement) => void;
  onReplaceImage: (file: File | undefined) => void;
}) {
  return (
    <div className="space-y-4 rounded-[22px] border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="text-sm font-semibold text-white">Image Element</h3>

      <Field label="Replace image" htmlFor="replaceElementImage">
        <Input
          accept="image/png,image/jpeg,image/webp"
          id="replaceElementImage"
          onChange={(event) => onReplaceImage(event.target.files?.[0])}
          type="file"
        />
      </Field>

      <Field label="Fit mode" htmlFor="elementImageFit">
        <Select
          id="elementImageFit"
          onChange={(event) =>
            onChange({
              ...element,
              fit: event.target.value as ImageElement["fit"]
            })
          }
          value={element.fit}
        >
          <option value="cover">Cover</option>
          <option value="contain">Contain</option>
          <option value="stretch">Stretch</option>
        </Select>
      </Field>

      <RangeField
        label={`Opacity ${Math.round(element.opacity * 100)}%`}
        max={1}
        min={0.05}
        onChange={(value) => onChange({ ...element, opacity: value })}
        step={0.05}
        value={element.opacity}
      />

      <RangeField
        label={`Radius ${element.borderRadius}px`}
        max={160}
        min={0}
        onChange={(value) => onChange({ ...element, borderRadius: value })}
        step={2}
        value={element.borderRadius}
      />
    </div>
  );
}

function ShapeElementPanel({
  element,
  onChange
}: {
  element: ShapeElement;
  onChange: (element: ShapeElement) => void;
}) {
  return (
    <div className="space-y-4 rounded-[22px] border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="text-sm font-semibold text-white">Shape Element</h3>
      <Field label="Fill" htmlFor="shapeFill">
        <Input
          id="shapeFill"
          onChange={(event) => onChange({ ...element, fill: event.target.value })}
          type="color"
          value={element.fill}
        />
      </Field>
      <RangeField
        label={`Opacity ${Math.round(element.opacity * 100)}%`}
        max={1}
        min={0.05}
        onChange={(value) => onChange({ ...element, opacity: value })}
        step={0.05}
        value={element.opacity}
      />
    </div>
  );
}

function DecorationElementPanel({
  element,
  onChange
}: {
  element: DecorationElement;
  onChange: (element: DecorationElement) => void;
}) {
  return (
    <div className="space-y-4 rounded-[22px] border border-white/10 bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="text-sm font-semibold text-white">
        Decoration Element
      </h3>
      <Field label="Color" htmlFor="decorationColor">
        <Input
          id="decorationColor"
          onChange={(event) => onChange({ ...element, color: event.target.value })}
          type="color"
          value={element.color}
        />
      </Field>
      <RangeField
        label={`Opacity ${Math.round(element.opacity * 100)}%`}
        max={1}
        min={0.05}
        onChange={(value) => onChange({ ...element, opacity: value })}
        step={0.05}
        value={element.opacity}
      />
      <RangeField
        label={`Rotation ${element.rotation} deg`}
        max={180}
        min={-180}
        onChange={(value) => onChange({ ...element, rotation: value })}
        step={1}
        value={element.rotation}
      />
    </div>
  );
}

function RangeField({
  label,
  max,
  min,
  onChange,
  step,
  value
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  value: number;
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

function ControlSection({
  children,
  defaultOpen = true,
  meta,
  title
}: {
  children: ReactNode;
  defaultOpen?: boolean;
  meta?: string;
  title: string;
}) {
  return (
    <details
      className="group overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.035] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
      open={defaultOpen}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-bold text-white marker:hidden">
        <span className="min-w-0 truncate">{title}</span>
        <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-white/40">
          {meta ? <span>{meta}</span> : null}
          <ChevronDown
            className="h-4 w-4 transition group-open:rotate-180"
            aria-hidden="true"
          />
        </span>
      </summary>
      <div className="space-y-4 px-4 pb-4 pt-1">
        {children}
      </div>
    </details>
  );
}

function defaultPlacementFor(
  slideType: CarouselSlide["type"]
): CarouselImagePlacement {
  switch (slideType) {
    case "hook":
    case "cta":
      return "background";
    case "problem":
    case "example":
      return "top";
    case "insight":
    case "stat":
      return "side";
    case "steps":
    case "quote":
    case "summary":
    default:
      return "none";
  }
}

function getReadabilityWarnings(slide: CarouselSlide, format: CarouselFormat) {
  const limits = PLATFORM_TEXT_LIMITS[format.platform];
  const platformLabel = format.platform === "linkedin" ? "LinkedIn" : "Instagram";
  const warnings: string[] = [];

  if (slide.headline.length > limits.headlineMax) {
    warnings.push(`The headline may be too long for ${platformLabel}.`);
  }

  if (slide.body.length > limits.bodyMax) {
    warnings.push("This slide may be too text-heavy. Try shortening the body.");
  }

  if (slide.visualCue.length > limits.visualCueMax) {
    warnings.push("The visual cue is long and may crowd the footer.");
  }

  return warnings;
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file result."));
      }
    });
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
