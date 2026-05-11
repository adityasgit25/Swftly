"use client";

import { Circle, Line, Rect } from "react-konva";
import type { ShapeElement } from "@/types/slide-elements";

export function ShapeElementRenderer({ element }: { element: ShapeElement }) {
  if (element.shape === "circle") {
    return (
      <Circle
        fill={element.fill}
        opacity={element.opacity}
        radius={Math.min(element.width, element.height) / 2}
        stroke={element.stroke}
        strokeWidth={element.strokeWidth}
        x={element.width / 2}
        y={element.height / 2}
      />
    );
  }

  if (element.shape === "line" || element.shape === "divider") {
    return (
      <Line
        opacity={element.opacity}
        points={[0, element.height / 2, element.width, element.height / 2]}
        stroke={element.stroke ?? element.fill}
        strokeWidth={element.strokeWidth ?? element.height}
      />
    );
  }

  return (
    <Rect
      cornerRadius={element.borderRadius ?? 0}
      fill={element.fill}
      height={element.height}
      opacity={element.opacity}
      stroke={element.stroke}
      strokeWidth={element.strokeWidth}
      width={element.width}
    />
  );
}
