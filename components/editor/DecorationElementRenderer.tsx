"use client";

import { Circle, Group, Line, Rect, Star, Text } from "react-konva";
import type { DecorationElement } from "@/types/slide-elements";

export function DecorationElementRenderer({
  element,
  slideNumber
}: {
  element: DecorationElement;
  slideNumber: number;
}) {
  const strokeWidth = element.strokeWidth ?? 6;

  switch (element.decoration) {
    case "arrow":
      return (
        <Group opacity={element.opacity}>
          <Rect
            cornerRadius={14}
            fill={element.color}
            height={element.height}
            width={element.width}
          />
          <Text
            align="center"
            fill="#0a0a0a"
            fontSize={Math.max(24, element.height * 0.52)}
            fontStyle="900"
            height={element.height}
            text=">"
            verticalAlign="middle"
            width={element.width}
          />
        </Group>
      );
    case "sparkle":
      return (
        <Star
          fill={element.color}
          innerRadius={Math.min(element.width, element.height) * 0.18}
          numPoints={5}
          opacity={element.opacity}
          outerRadius={Math.min(element.width, element.height) * 0.45}
          x={element.width / 2}
          y={element.height / 2}
        />
      );
    case "quote-mark":
      return (
        <Text
          fill={element.color}
          fontSize={element.height}
          fontStyle="900"
          height={element.height}
          opacity={element.opacity}
          text={'"'}
          width={element.width}
        />
      );
    case "circle-highlight":
      return (
        <Circle
          opacity={element.opacity}
          radius={Math.min(element.width, element.height) / 2 - strokeWidth}
          stroke={element.color}
          strokeWidth={strokeWidth}
          x={element.width / 2}
          y={element.height / 2}
        />
      );
    case "checkmark":
      return (
        <Text
          align="center"
          fill={element.color}
          fontSize={element.height * 0.56}
          fontStyle="900"
          height={element.height}
          opacity={element.opacity}
          text="OK"
          verticalAlign="middle"
          width={element.width}
        />
      );
    case "warning":
      return (
        <Text
          align="center"
          fill={element.color}
          fontSize={element.height * 0.7}
          fontStyle="900"
          height={element.height}
          opacity={element.opacity}
          text="!"
          verticalAlign="middle"
          width={element.width}
        />
      );
    case "badge":
      return (
        <Group opacity={element.opacity}>
          <Rect
            cornerRadius={12}
            fill={element.color}
            height={element.height}
            width={element.width}
          />
          <Text
            align="center"
            fill="#0a0a0a"
            fontSize={Math.max(22, element.height * 0.38)}
            fontStyle="900"
            height={element.height}
            text={String(slideNumber).padStart(2, "0")}
            verticalAlign="middle"
            width={element.width}
          />
        </Group>
      );
    case "underline":
    default:
      return (
        <Line
          opacity={element.opacity}
          points={[0, element.height / 2, element.width, element.height / 2]}
          stroke={element.color}
          strokeWidth={strokeWidth}
        />
      );
  }
}
