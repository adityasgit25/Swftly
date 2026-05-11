"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import useImage from "use-image";
import type Konva from "konva";
import {
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
  Transformer
} from "react-konva";
import { SlideElementRenderer } from "@/components/editor/SlideElementRenderer";
import { DEFAULT_CAROUSEL_THEME } from "@/lib/carousel-defaults";
import { updateElementsOnSlide } from "@/lib/slide-migrations";
import type {
  CarouselImagePlacement,
  CarouselFormat,
  CarouselSlide,
  CarouselSlideType,
  CarouselTheme,
  SlideImage
} from "@/types/carousel";
import {
  DEFAULT_CAROUSEL_FORMAT,
  DEFAULT_SLIDE_HEIGHT,
  DEFAULT_SLIDE_WIDTH
} from "@/types/carousel";

type EditableSlideCanvasProps = {
  slide: CarouselSlide;
  format?: CarouselFormat;
  theme?: CarouselTheme;
  selectedElementId?: string | null;
  selectedImageId?: string | null;
  onSelectElement?: (elementId: string | null) => void;
  onSelectImage: (imageId: string | null) => void;
  onChangeSlide: (slide: CarouselSlide) => void;
};

type CanvasPreset = {
  background: string;
  border: string;
  text: string;
  subtle: string;
  accent: string;
  accentText: string;
  chip: string;
  chipText: string;
  line: string;
};

const canvasPresets: Record<CarouselTheme["style"], CanvasPreset> = {
  minimal: {
    background: "#fafafa",
    border: "#d4d4d4",
    text: "#0a0a0a",
    subtle: "#525252",
    accent: "#0a0a0a",
    accentText: "#ffffff",
    chip: "#ffffff",
    chipText: "#404040",
    line: "#d4d4d4"
  },
  bold: {
    background: "#050505",
    border: "#bef264",
    text: "#ffffff",
    subtle: "#d4d4d4",
    accent: "#bef264",
    accentText: "#0a0a0a",
    chip: "#18220c",
    chipText: "#ecfccb",
    line: "#bef264"
  },
  creator: {
    background: "#fff1f2",
    border: "#fecdd3",
    text: "#0a0a0a",
    subtle: "#525252",
    accent: "#f43f5e",
    accentText: "#ffffff",
    chip: "#ffffff",
    chipText: "#be123c",
    line: "#fb7185"
  },
  startup: {
    background: "#050505",
    border: "#155e75",
    text: "#ffffff",
    subtle: "#d4d4d4",
    accent: "#67e8f9",
    accentText: "#0a0a0a",
    chip: "#083344",
    chipText: "#cffafe",
    line: "#67e8f9"
  },
  luxury: {
    background: "#0c0a09",
    border: "#fef3c7",
    text: "#fafaf9",
    subtle: "#d6d3d1",
    accent: "#fef3c7",
    accentText: "#0c0a09",
    chip: "#292524",
    chipText: "#fffbeb",
    line: "#fef3c7"
  }
};

const paletteOverrides: Record<
  CarouselTheme["palette"],
  Partial<CanvasPreset>
> = {
  midnight: {
    accent: "#5eead4",
    line: "#5eead4",
    chip: "#042f2e",
    chipText: "#ccfbf1"
  },
  cream: {
    background: "#faf7ef",
    text: "#1c1917",
    subtle: "#57534e",
    accent: "#1c1917",
    accentText: "#fafaf9",
    chip: "#ffffff",
    chipText: "#292524",
    line: "#44403c"
  },
  electric: {
    accent: "#f0abfc",
    line: "#67e8f9",
    chip: "#164e63",
    chipText: "#ecfeff"
  },
  forest: {
    accent: "#6ee7b7",
    line: "#6ee7b7",
    chip: "#064e3b",
    chipText: "#d1fae5"
  },
  rose: {
    background: "#fff1f2",
    text: "#0a0a0a",
    subtle: "#525252",
    accent: "#fb7185",
    accentText: "#ffffff",
    chip: "#ffe4e6",
    chipText: "#9f1239",
    line: "#fb7185"
  },
  mono: {
    background: "#050505",
    text: "#ffffff",
    subtle: "#d4d4d4",
    accent: "#ffffff",
    accentText: "#000000",
    chip: "#262626",
    chipText: "#ffffff",
    line: "#ffffff"
  },
  sunset: {
    accent: "#fde68a",
    accentText: "#4c0519",
    chip: "#7f1d1d",
    chipText: "#fffbeb",
    line: "#fde68a"
  }
};

const defaultPlacementByType: Record<CarouselSlideType, CarouselImagePlacement> =
  {
    hook: "background",
    problem: "top",
    insight: "side",
    steps: "none",
    example: "top",
    quote: "none",
    stat: "side",
    summary: "none",
    cta: "background"
  };

export function EditableSlideCanvas({
  slide,
  format,
  theme,
  selectedElementId,
  selectedImageId,
  onSelectElement,
  onSelectImage,
  onChangeSlide
}: EditableSlideCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(520);
  const resolvedFormat = format ?? DEFAULT_CAROUSEL_FORMAT;
  const resolvedTheme = theme ?? DEFAULT_CAROUSEL_THEME;
  const preset = getCanvasPreset(resolvedTheme);
  const stageWidth = resolvedFormat.width;
  const stageHeight = resolvedFormat.height;
  const scale = containerWidth / stageWidth;
  const designScaleX = stageWidth / DEFAULT_SLIDE_WIDTH;
  const designScaleY = stageHeight / DEFAULT_SLIDE_HEIGHT;
  const selectedImage = slide.images.find(
    (image) => image.id === selectedImageId
  );
  const placement = getImagePlacement(slide);
  const hasElements = slide.elements.length > 0;

  useEffect(() => {
    const node = containerRef.current;

    if (!node) {
      return;
    }

    const resize = () => {
      setContainerWidth(Math.max(280, Math.min(node.clientWidth, 640)));
    };
    const observer = new ResizeObserver(resize);

    resize();
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function updateImage(image: SlideImage) {
    onChangeSlide({
      ...slide,
      images: slide.images.map((item) => (item.id === image.id ? image : item))
    });
  }

  function updateElement(element: CarouselSlide["elements"][number]) {
    onChangeSlide(
      updateElementsOnSlide(
        slide,
        slide.elements.map((item) => (item.id === element.id ? element : item))
      )
    );
  }

  return (
    <div ref={containerRef} className="w-full">
      <div className="overflow-hidden rounded-[24px] border border-brand-border bg-brand-surface shadow-glow">
        <Stage
          height={stageHeight * scale}
          onMouseDown={(event) => {
            if (event.target === event.target.getStage()) {
              onSelectImage(null);
              onSelectElement?.(null);
            }
          }}
          onTouchStart={(event) => {
            if (event.target === event.target.getStage()) {
              onSelectImage(null);
              onSelectElement?.(null);
            }
          }}
          width={containerWidth}
        >
          <Layer scaleX={scale} scaleY={scale}>
            <SlideBackground
              height={stageHeight}
              placement={placement}
              preset={preset}
              renderLegacyImage={!hasElements}
              slide={slide}
              theme={resolvedTheme}
              width={stageWidth}
              onSelect={() => {
                onSelectImage(null);
                onSelectElement?.(null);
              }}
            />

            {hasElements
              ? [...slide.elements]
                  .sort((first, second) => first.zIndex - second.zIndex)
                  .map((element) => (
                    <SlideElementRenderer
                      canvasHeight={stageHeight}
                      canvasWidth={stageWidth}
                      element={element}
                      key={element.id}
                      onChange={updateElement}
                      onSelect={() => {
                        onSelectImage(null);
                        onSelectElement?.(element.id);
                      }}
                      selected={element.id === selectedElementId}
                      slideNumber={slide.slideNumber}
                    />
                  ))
              : null}

            {!hasElements
              ? renderUploadedImages({
                  canvasHeight: stageHeight,
                  canvasWidth: stageWidth,
                  images: slide.images,
                  maxZIndex: 9,
                  onChangeImage: updateImage,
                  onSelectImage,
                  selectedImageId
                })
              : null}

            {!hasElements ? (
              <Group scaleX={designScaleX} scaleY={designScaleY}>
                <SlideTextLayer
                  placement={placement}
                  preset={preset}
                  selectedImage={selectedImage}
                  slide={slide}
                  theme={resolvedTheme}
                />
              </Group>
            ) : null}

            {!hasElements
              ? renderUploadedImages({
                  canvasHeight: stageHeight,
                  canvasWidth: stageWidth,
                  images: slide.images,
                  minZIndex: 10,
                  onChangeImage: updateImage,
                  onSelectImage,
                  selectedImageId
                })
              : null}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}

function SlideBackground({
  height,
  placement,
  preset,
  renderLegacyImage,
  slide,
  theme,
  width,
  onSelect
}: {
  height: number;
  placement: CarouselImagePlacement;
  preset: CanvasPreset;
  renderLegacyImage: boolean;
  slide: CarouselSlide;
  theme: CarouselTheme;
  width: number;
  onSelect: () => void;
}) {
  const gradient = theme.background === "gradient" || theme.background === "blob";

  return (
    <Group onMouseDown={onSelect} onTouchStart={onSelect}>
      <Rect
        fill={gradient ? undefined : preset.background}
        fillLinearGradientColorStops={
          gradient
            ? [0, "#111827", 0.55, "#0f766e", 1, preset.background]
            : undefined
        }
        fillLinearGradientEndPoint={{ x: width, y: height }}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        height={height}
        stroke={preset.border}
        strokeWidth={3}
        width={width}
      />

      {theme.background === "grid" ? (
        <GridLines height={height} width={width} />
      ) : null}
      {theme.background === "minimal-pattern" ? (
        <PatternLines height={height} width={width} />
      ) : null}
      {theme.background === "noise" ? (
        <Rect
          fill="rgba(255,255,255,0.05)"
          height={height}
          width={width}
        />
      ) : null}

      {renderLegacyImage && placement === "background" && slide.imageUrl ? (
        <>
          <CanvasImageBox
            borderRadius={0}
            fit="cover"
            height={height}
            opacity={1}
            src={slide.imageUrl}
            width={width}
            x={0}
            y={0}
          />
          <Rect fill="rgba(0,0,0,0.62)" height={height} width={width} />
        </>
      ) : null}
    </Group>
  );
}

function GridLines({ height, width }: { height: number; width: number }) {
  const lines = [];

  for (let x = 0; x <= width; x += 88) {
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, 0, x, height]}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={1}
      />
    );
  }

  for (let y = 0; y <= height; y += 88) {
    lines.push(
      <Line
        key={`h-${y}`}
        points={[0, y, width, y]}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={1}
      />
    );
  }

  return <>{lines}</>;
}

function PatternLines({ height, width }: { height: number; width: number }) {
  const count = Math.ceil(width / 72) + 8;

  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Line
          key={index}
          points={[index * 72 - 260, height, index * 72 + 420, 0]}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={2}
        />
      ))}
    </>
  );
}

function SlideTextLayer({
  placement,
  preset,
  selectedImage,
  slide,
  theme
}: {
  placement: CarouselImagePlacement;
  preset: CanvasPreset;
  selectedImage?: SlideImage;
  slide: CarouselSlide;
  theme: CarouselTheme;
}) {
  const isBackground = placement === "background";
  const textColor = isBackground ? "#ffffff" : preset.text;
  const subtleColor = isBackground ? "rgba(255,255,255,0.82)" : preset.subtle;
  const density = getSlideDensity(slide, theme.textSize);
  const headlineSize = getHeadlineSize(slide, density, theme.textSize);
  const bodySize = getBodySize(density, theme.textSize);
  const layout = slide.layout;
  const textX = placement === "side" ? 84 : 86;
  const textY =
    placement === "top" ? 505 : layout === "quote" ? 360 : layout === "cta" ? 430 : 365;
  const textWidth = placement === "side" ? 575 : 900;
  const uploadAboveText = selectedImage && selectedImage.zIndex >= 10;

  return (
    <Group listening={false}>
      <Header preset={preset} slide={slide} subtleColor={subtleColor} />

      {placement === "top" && slide.imageUrl ? (
        <CanvasImageBox
          borderRadius={22}
          fit="cover"
          height={260}
          opacity={1}
          src={slide.imageUrl}
          width={900}
          x={90}
          y={190}
        />
      ) : null}

      {placement === "side" && slide.imageUrl ? (
        <CanvasImageBox
          borderRadius={24}
          fit="cover"
          height={430}
          opacity={1}
          src={slide.imageUrl}
          width={320}
          x={690}
          y={360}
        />
      ) : null}

      <VisualMark preset={preset} slide={slide} x={textX} y={textY - 85} />

      {layout === "quote" || slide.type === "quote" ? (
        <QuoteText
          bodyColor={subtleColor}
          bodySize={bodySize}
          fontFamily={getFontFamily(theme.font)}
          headlineColor={textColor}
          headlineSize={headlineSize}
          preset={preset}
          slide={slide}
        />
      ) : layout === "stat-highlight" || slide.type === "stat" ? (
        <StatText
          bodyColor={subtleColor}
          bodySize={bodySize}
          fontFamily={getFontFamily(theme.font)}
          headlineColor={textColor}
          headlineSize={headlineSize + 8}
          slide={slide}
          x={textX}
          y={textY}
          width={textWidth}
        />
      ) : slide.type === "steps" ||
        slide.type === "summary" ||
        layout === "checklist" ? (
        <ChecklistText
          bodyColor={textColor}
          bodySize={bodySize}
          fontFamily={getFontFamily(theme.font)}
          preset={preset}
          slide={slide}
          x={textX}
          y={textY}
          width={textWidth}
        />
      ) : (
        <StandardText
          bodyColor={subtleColor}
          bodySize={bodySize}
          fontFamily={getFontFamily(theme.font)}
          headlineColor={textColor}
          headlineSize={headlineSize}
          slide={slide}
          x={textX}
          y={textY}
          width={textWidth}
        />
      )}

      <Footer
        accent={preset.accent}
        accentText={preset.accentText}
        color={isBackground ? "rgba(255,255,255,0.82)" : preset.subtle}
        fontFamily={getFontFamily(theme.font)}
        visualCue={slide.visualCue}
      />

      {uploadAboveText ? (
        <Text
          fill="rgba(94,234,212,0.9)"
          fontFamily={getFontFamily(theme.font)}
          fontSize={20}
          fontStyle="700"
          text=""
          x={0}
          y={0}
        />
      ) : null}
    </Group>
  );
}

function Header({
  preset,
  slide,
  subtleColor
}: {
  preset: CanvasPreset;
  slide: CarouselSlide;
  subtleColor: string;
}) {
  return (
    <Group>
      <Rect
        fill={preset.line}
        height={14}
        cornerRadius={7}
        width={14}
        x={86}
        y={86}
      />
      <Line points={[115, 93, 220, 93]} stroke={preset.line} strokeWidth={3} />
      <Text
        align="right"
        fill={subtleColor}
        fontSize={26}
        fontStyle="700"
        text={String(slide.slideNumber).padStart(2, "0")}
        width={90}
        x={904}
        y={78}
      />
    </Group>
  );
}

function VisualMark({
  preset,
  slide,
  x,
  y
}: {
  preset: CanvasPreset;
  slide: CarouselSlide;
  x: number;
  y: number;
}) {
  switch (slide.visualElement) {
    case "number-badge":
      return (
        <Group x={x} y={y - 8}>
          <Rect
            cornerRadius={12}
            fill={preset.accent}
            height={58}
            width={86}
          />
          <Text
            align="center"
            fill={preset.accentText}
            fontSize={30}
            fontStyle="900"
            height={58}
            text={String(slide.slideNumber).padStart(2, "0")}
            verticalAlign="middle"
            width={86}
          />
        </Group>
      );
    case "quote-mark":
      return <Text fill={preset.line} fontSize={72} text={'"'} x={x} y={y - 38} />;
    case "arrow":
      return <Text fill={preset.line} fontSize={54} text=">" x={x} y={y - 22} />;
    case "checkmarks":
      return <Text fill={preset.line} fontSize={40} text="OK" x={x} y={y - 12} />;
    case "warning":
      return <Text fill={preset.line} fontSize={44} text="!" x={x} y={y - 14} />;
    case "sparkle":
      return <Text fill={preset.line} fontSize={42} text="*" x={x} y={y - 16} />;
    case "circle-highlight":
      return (
        <Rect
          cornerRadius={34}
          height={68}
          stroke={preset.line}
          strokeWidth={6}
          width={68}
          x={x}
          y={y - 16}
        />
      );
    case "underline":
      return <Rect cornerRadius={5} fill={preset.line} height={10} width={120} x={x} y={y + 28} />;
    case "divider":
      return <Line points={[x, y + 20, x + 860, y + 20]} stroke={preset.line} strokeWidth={3} />;
    case "none":
    default:
      return null;
  }
}

function StandardText({
  bodyColor,
  bodySize,
  fontFamily,
  headlineColor,
  headlineSize,
  slide,
  width,
  x,
  y
}: {
  bodyColor: string;
  bodySize: number;
  fontFamily: string;
  headlineColor: string;
  headlineSize: number;
  slide: CarouselSlide;
  width: number;
  x: number;
  y: number;
}) {
  return (
    <Group x={x} y={y}>
      <Text
        fill={headlineColor}
        fontFamily={fontFamily}
        fontSize={headlineSize}
        fontStyle="900"
        lineHeight={1.03}
        text={slide.headline}
        width={width}
        wrap="word"
      />
      <Text
        fill={bodyColor}
        fontFamily={fontFamily}
        fontSize={bodySize}
        fontStyle="600"
        lineHeight={1.22}
        text={slide.body}
        width={width * 0.94}
        wrap="word"
        x={0}
        y={headlineSize * 2.3}
      />
    </Group>
  );
}

function QuoteText({
  bodyColor,
  bodySize,
  fontFamily,
  headlineColor,
  headlineSize,
  preset,
  slide
}: {
  bodyColor: string;
  bodySize: number;
  fontFamily: string;
  headlineColor: string;
  headlineSize: number;
  preset: CanvasPreset;
  slide: CarouselSlide;
}) {
  return (
    <Group>
      <Text
        align="center"
        fill={preset.line}
        fontFamily={fontFamily}
        fontSize={92}
        fontStyle="900"
        text={'"'}
        width={920}
        x={80}
        y={250}
      />
      <Text
        align="center"
        fill={headlineColor}
        fontFamily={fontFamily}
        fontSize={headlineSize}
        fontStyle="900"
        lineHeight={1.06}
        text={slide.headline}
        width={880}
        wrap="word"
        x={100}
        y={380}
      />
      <Text
        align="center"
        fill={bodyColor}
        fontFamily={fontFamily}
        fontSize={bodySize}
        fontStyle="600"
        lineHeight={1.24}
        text={slide.body}
        width={820}
        wrap="word"
        x={130}
        y={650}
      />
    </Group>
  );
}

function StatText({
  bodyColor,
  bodySize,
  fontFamily,
  headlineColor,
  headlineSize,
  slide,
  width,
  x,
  y
}: {
  bodyColor: string;
  bodySize: number;
  fontFamily: string;
  headlineColor: string;
  headlineSize: number;
  slide: CarouselSlide;
  width: number;
  x: number;
  y: number;
}) {
  return (
    <Group x={x} y={y}>
      <Text
        fill={headlineColor}
        fontFamily={fontFamily}
        fontSize={headlineSize}
        fontStyle="900"
        lineHeight={0.96}
        text={slide.headline}
        width={width}
        wrap="word"
      />
      <Text
        fill={bodyColor}
        fontFamily={fontFamily}
        fontSize={bodySize + 2}
        fontStyle="700"
        lineHeight={1.22}
        text={slide.body}
        width={width * 0.94}
        wrap="word"
        y={headlineSize * 2.2}
      />
    </Group>
  );
}

function ChecklistText({
  bodyColor,
  bodySize,
  fontFamily,
  preset,
  slide,
  width,
  x,
  y
}: {
  bodyColor: string;
  bodySize: number;
  fontFamily: string;
  preset: CanvasPreset;
  slide: CarouselSlide;
  width: number;
  x: number;
  y: number;
}) {
  const segments = splitSegments(slide.body).slice(0, 3);

  return (
    <Group x={x} y={y - 40}>
      <Text
        fill={bodyColor}
        fontFamily={fontFamily}
        fontSize={56}
        fontStyle="900"
        lineHeight={1.03}
        text={slide.headline}
        width={width}
        wrap="word"
      />
      {segments.map((segment, index) => (
        <Group key={`${segment}-${index}`} y={220 + index * 150}>
          <Rect
            cornerRadius={18}
            fill={preset.chip}
            height={112}
            stroke={preset.border}
            strokeWidth={2}
            width={width}
          />
          <Rect
            cornerRadius={12}
            fill={preset.accent}
            height={58}
            width={58}
            x={24}
            y={26}
          />
          <Text
            align="center"
            fill={preset.accentText}
            fontFamily={fontFamily}
            fontSize={26}
            fontStyle="900"
            height={58}
            text={String(index + 1)}
            verticalAlign="middle"
            width={58}
            x={24}
            y={26}
          />
          <Text
            fill={preset.chipText}
            fontFamily={fontFamily}
            fontSize={Math.max(24, bodySize - 2)}
            fontStyle="700"
            lineHeight={1.15}
            text={segment}
            width={width - 128}
            wrap="word"
            x={104}
            y={24}
          />
        </Group>
      ))}
    </Group>
  );
}

function Footer({
  accent,
  accentText,
  color,
  fontFamily,
  visualCue
}: {
  accent: string;
  accentText: string;
  color: string;
  fontFamily: string;
  visualCue: string;
}) {
  return (
    <Group y={1204}>
      <Text
        fill={color}
        fontFamily={fontFamily}
        fontSize={23}
        fontStyle="700"
        lineHeight={1.15}
        text={visualCue}
        width={760}
        wrap="word"
        x={86}
      />
      <Rect cornerRadius={14} fill={accent} height={64} width={64} x={930} />
      <Text
        align="center"
        fill={accentText}
        fontFamily={fontFamily}
        fontSize={34}
        fontStyle="900"
        height={64}
        text=">"
        verticalAlign="middle"
        width={64}
        x={930}
      />
    </Group>
  );
}

function renderUploadedImages({
  canvasHeight,
  canvasWidth,
  images,
  maxZIndex,
  minZIndex,
  onChangeImage,
  onSelectImage,
  selectedImageId
}: {
  canvasHeight: number;
  canvasWidth: number;
  images: SlideImage[];
  minZIndex?: number;
  maxZIndex?: number;
  onChangeImage: (image: SlideImage) => void;
  onSelectImage: (imageId: string | null) => void;
  selectedImageId?: string | null;
}) {
  return [...images]
    .filter((image) => {
      const aboveMin = minZIndex === undefined || image.zIndex >= minZIndex;
      const belowMax = maxZIndex === undefined || image.zIndex <= maxZIndex;
      return aboveMin && belowMax;
    })
    .sort((first, second) => first.zIndex - second.zIndex)
    .map((image) => (
      <EditableCanvasImage
        canvasHeight={canvasHeight}
        canvasWidth={canvasWidth}
        image={image}
        key={image.id}
        onChange={onChangeImage}
        onSelect={() => onSelectImage(image.id)}
        selected={image.id === selectedImageId}
      />
    ));
}

function EditableCanvasImage({
  canvasHeight,
  canvasWidth,
  image,
  onChange,
  onSelect,
  selected
}: {
  canvasHeight: number;
  canvasWidth: number;
  image: SlideImage;
  onChange: (image: SlideImage) => void;
  onSelect: () => void;
  selected: boolean;
}) {
  const groupRef = useRef<Konva.Group>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (!selected || !groupRef.current || !transformerRef.current) {
      return;
    }

    transformerRef.current.nodes([groupRef.current]);
    transformerRef.current.getLayer()?.batchDraw();
  }, [selected]);

  return (
    <>
      <Group
        ref={groupRef}
        draggable={!image.locked}
        height={image.height}
        onClick={onSelect}
        onDragEnd={(event) => {
          onChange({
            ...image,
            x: clamp(event.target.x(), 0, canvasWidth - image.width),
            y: clamp(event.target.y(), 0, canvasHeight - image.height)
          });
        }}
        onMouseDown={(event) => {
          event.cancelBubble = true;
          onSelect();
        }}
        onTap={onSelect}
        onTransformEnd={() => {
          const node = groupRef.current;

          if (!node) {
            return;
          }

          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          const nextWidth = Math.max(90, image.width * scaleX);
          const nextHeight = Math.max(90, image.height * scaleY);

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            ...image,
            x: clamp(node.x(), 0, canvasWidth - nextWidth),
            y: clamp(node.y(), 0, canvasHeight - nextHeight),
            width: nextWidth,
            height: nextHeight,
            rotation: Math.round(node.rotation())
          });
        }}
        opacity={image.opacity}
        rotation={image.rotation}
        width={image.width}
        x={image.x}
        y={image.y}
      >
        <CanvasImageBox
          borderRadius={image.borderRadius}
          fit={image.fit}
          height={image.height}
          opacity={1}
          src={image.src}
          width={image.width}
          x={0}
          y={0}
        />
      </Group>
      {selected && !image.locked ? (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 90 || newBox.height < 90) {
              return oldBox;
            }

            return newBox;
          }}
          enabledAnchors={[
            "top-left",
            "top-right",
            "bottom-left",
            "bottom-right",
            "middle-left",
            "middle-right",
            "top-center",
            "bottom-center"
          ]}
          keepRatio={false}
          rotateEnabled
        />
      ) : null}
    </>
  );
}

function CanvasImageBox({
  borderRadius,
  fit,
  height,
  opacity,
  src,
  width,
  x,
  y
}: {
  borderRadius: number;
  fit: SlideImage["fit"];
  height: number;
  opacity: number;
  src: string;
  width: number;
  x: number;
  y: number;
}) {
  const [image] = useImage(src, "anonymous");
  const imageSize = useMemo(
    () =>
      image
        ? getFittedImageConfig({
            boxHeight: height,
            boxWidth: width,
            fit,
            imageHeight: image.naturalHeight || image.height,
            imageWidth: image.naturalWidth || image.width
          })
        : null,
    [fit, height, image, width]
  );

  return (
    <Group
      clipFunc={(context) => roundedRect(context, 0, 0, width, height, borderRadius)}
      height={height}
      opacity={opacity}
      width={width}
      x={x}
      y={y}
    >
      <Rect fill="rgba(0,0,0,0.18)" height={height} width={width} />
      {image && imageSize ? (
        <KonvaImage
          crop={imageSize.crop}
          height={imageSize.height}
          image={image}
          width={imageSize.width}
          x={imageSize.x}
          y={imageSize.y}
        />
      ) : null}
    </Group>
  );
}

function getFittedImageConfig({
  boxHeight,
  boxWidth,
  fit,
  imageHeight,
  imageWidth
}: {
  boxHeight: number;
  boxWidth: number;
  fit: SlideImage["fit"];
  imageHeight: number;
  imageWidth: number;
}) {
  if (fit === "stretch") {
    return {
      crop: undefined,
      height: boxHeight,
      width: boxWidth,
      x: 0,
      y: 0
    };
  }

  if (fit === "contain") {
    const scale = Math.min(boxWidth / imageWidth, boxHeight / imageHeight);
    const width = imageWidth * scale;
    const height = imageHeight * scale;

    return {
      crop: undefined,
      height,
      width,
      x: (boxWidth - width) / 2,
      y: (boxHeight - height) / 2
    };
  }

  const boxRatio = boxWidth / boxHeight;
  const imageRatio = imageWidth / imageHeight;
  let cropX = 0;
  let cropY = 0;
  let cropWidth = imageWidth;
  let cropHeight = imageHeight;

  if (imageRatio > boxRatio) {
    cropWidth = imageHeight * boxRatio;
    cropX = (imageWidth - cropWidth) / 2;
  } else {
    cropHeight = imageWidth / boxRatio;
    cropY = (imageHeight - cropHeight) / 2;
  }

  return {
    crop: {
      height: cropHeight,
      width: cropWidth,
      x: cropX,
      y: cropY
    },
    height: boxHeight,
    width: boxWidth,
    x: 0,
    y: 0
  };
}

function roundedRect(
  context: RoundedRectContext,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const size = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + size, y);
  context.lineTo(x + width - size, y);
  context.quadraticCurveTo(x + width, y, x + width, y + size);
  context.lineTo(x + width, y + height - size);
  context.quadraticCurveTo(x + width, y + height, x + width - size, y + height);
  context.lineTo(x + size, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - size);
  context.lineTo(x, y + size);
  context.quadraticCurveTo(x, y, x + size, y);
  context.closePath();
}

type RoundedRectContext = {
  beginPath: () => void;
  moveTo: (x: number, y: number) => void;
  lineTo: (x: number, y: number) => void;
  quadraticCurveTo: (
    cpx: number,
    cpy: number,
    x: number,
    y: number
  ) => void;
  closePath: () => void;
};

function getImagePlacement(slide: CarouselSlide): CarouselImagePlacement {
  if (!slide.imageUrl) {
    return "none";
  }

  return slide.imagePlacement ?? defaultPlacementByType[slide.type];
}

function getCanvasPreset(theme: CarouselTheme) {
  return {
    ...canvasPresets[theme.style],
    ...paletteOverrides[theme.palette]
  };
}

function getFontFamily(font: CarouselTheme["font"]) {
  switch (font) {
    case "space-grotesk":
      return "Space Grotesk";
    case "playfair":
      return "Playfair Display";
    case "poppins":
      return "Poppins";
    case "dm-sans":
      return "DM Sans";
    case "inter":
    default:
      return "Inter";
  }
}

function getHeadlineSize(
  slide: CarouselSlide,
  density: "spacious" | "balanced" | "dense",
  textSize: CarouselTheme["textSize"]
) {
  const base = slide.type === "hook" || slide.type === "cta" ? 84 : 70;
  const densityOffset = density === "dense" ? -18 : density === "balanced" ? -8 : 0;
  const sizeOffset = textSize === "large" ? 10 : textSize === "small" ? -8 : 0;

  return base + densityOffset + sizeOffset;
}

function getBodySize(
  density: "spacious" | "balanced" | "dense",
  textSize: CarouselTheme["textSize"]
) {
  const base = density === "dense" ? 25 : density === "balanced" ? 29 : 34;
  const sizeOffset = textSize === "large" ? 4 : textSize === "small" ? -3 : 0;

  return base + sizeOffset;
}

function getSlideDensity(
  slide: CarouselSlide,
  textSize: CarouselTheme["textSize"]
) {
  const weightedLength =
    slide.headline.length * 1.7 +
    slide.body.length +
    slide.visualCue.length +
    (slide.imageUrl ? 30 : 0) +
    (slide.images?.length ?? 0) * 30 +
    (textSize === "large" ? -45 : textSize === "small" ? 45 : 0);

  if (weightedLength > 260) {
    return "dense";
  }

  if (weightedLength > 185) {
    return "balanced";
  }

  return "spacious";
}

function splitSegments(body: string) {
  const byLine = body
    .split(/\n|\u2022|-/)
    .map((segment) => segment.replace(/^\d+[.)]\s*/, "").trim())
    .filter(Boolean);

  if (byLine.length > 1) {
    return byLine;
  }

  return body
    .split(/(?<=[.!?])\s+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
