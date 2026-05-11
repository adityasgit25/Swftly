"use client";

import { useEffect, useRef } from "react";
import type Konva from "konva";
import { Group, Transformer } from "react-konva";
import { DecorationElementRenderer } from "@/components/editor/DecorationElementRenderer";
import { ImageElementRenderer } from "@/components/editor/ImageElementRenderer";
import { ShapeElementRenderer } from "@/components/editor/ShapeElementRenderer";
import { TextElementRenderer } from "@/components/editor/TextElementRenderer";
import type { SlideElement } from "@/types/slide-elements";

type SlideElementRendererProps = {
  canvasHeight: number;
  canvasWidth: number;
  element: SlideElement;
  selected: boolean;
  slideNumber: number;
  onChange: (element: SlideElement) => void;
  onSelect: () => void;
};

export function SlideElementRenderer({
  canvasHeight,
  canvasWidth,
  element,
  selected,
  slideNumber,
  onChange,
  onSelect
}: SlideElementRendererProps) {
  const groupRef = useRef<Konva.Group>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (!selected || !groupRef.current || !transformerRef.current) {
      return;
    }

    transformerRef.current.nodes([groupRef.current]);
    transformerRef.current.getLayer()?.batchDraw();
  }, [selected]);

  if (!element.visible) {
    return null;
  }

  return (
    <>
      <Group
        ref={groupRef}
        draggable={!element.locked}
        height={element.height}
        onClick={(event) => {
          event.cancelBubble = true;
          onSelect();
        }}
        onDragEnd={(event) => {
          onChange({
            ...element,
            x: clamp(event.target.x(), 0, canvasWidth - element.width),
            y: clamp(event.target.y(), 0, canvasHeight - element.height)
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
          const nextWidth = Math.max(32, element.width * scaleX);
          const nextHeight = Math.max(24, element.height * scaleY);

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            ...element,
            x: clamp(node.x(), 0, canvasWidth - nextWidth),
            y: clamp(node.y(), 0, canvasHeight - nextHeight),
            width: nextWidth,
            height: nextHeight,
            rotation: Math.round(node.rotation())
          });
        }}
        rotation={element.rotation}
        width={element.width}
        x={element.x}
        y={element.y}
      >
        {element.type === "text" ? (
          <TextElementRenderer element={element} />
        ) : null}
        {element.type === "image" ? (
          <ImageElementRenderer element={element} />
        ) : null}
        {element.type === "shape" ? (
          <ShapeElementRenderer element={element} />
        ) : null}
        {element.type === "decoration" ? (
          <DecorationElementRenderer
            element={element}
            slideNumber={slideNumber}
          />
        ) : null}
      </Group>
      {selected && !element.locked ? (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 32 || newBox.height < 24) {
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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
