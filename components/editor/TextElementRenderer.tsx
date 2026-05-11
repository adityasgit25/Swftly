"use client";

import { Group, Rect, Text } from "react-konva";
import type { TextElement } from "@/types/slide-elements";
import { getElementFontFamily } from "@/types/slide-elements";

export function TextElementRenderer({ element }: { element: TextElement }) {
  const backgroundOpacity = element.style.backgroundOpacity ?? 0;
  const shadow = element.style.shadow;

  return (
    <Group opacity={element.opacity}>
      {element.style.backgroundColor && backgroundOpacity > 0 ? (
        <Rect
          cornerRadius={element.style.borderRadius ?? 0}
          fill={element.style.backgroundColor}
          height={element.height}
          opacity={backgroundOpacity}
          width={element.width}
        />
      ) : null}
      <Text
        align={element.style.align}
        fill={element.style.color}
        fontFamily={getElementFontFamily(element.style.fontFamily)}
        fontSize={element.style.fontSize}
        fontStyle={String(element.style.fontWeight)}
        height={element.height}
        letterSpacing={element.style.letterSpacing}
        lineHeight={element.style.lineHeight}
        shadowBlur={shadow?.enabled ? shadow.blur : 0}
        shadowColor={shadow?.enabled ? shadow.color : undefined}
        shadowOffsetX={shadow?.enabled ? shadow.offsetX : 0}
        shadowOffsetY={shadow?.enabled ? shadow.offsetY : 0}
        shadowOpacity={shadow?.enabled ? shadow.opacity : 0}
        text={transformText(element.content, element.style.textTransform)}
        verticalAlign="top"
        width={element.width}
        wrap="word"
      />
    </Group>
  );
}

function transformText(content: string, transform: TextElement["style"]["textTransform"]) {
  switch (transform) {
    case "uppercase":
      return content.toUpperCase();
    case "lowercase":
      return content.toLowerCase();
    case "titlecase":
      return content.replace(/\w\S*/g, (word) =>
        `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`
      );
    case "none":
    default:
      return content;
  }
}
