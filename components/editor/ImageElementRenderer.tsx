"use client";

import { useMemo } from "react";
import { Group, Image as KonvaImage, Rect } from "react-konva";
import useImage from "use-image";
import type { ImageElement } from "@/types/slide-elements";

export function ImageElementRenderer({ element }: { element: ImageElement }) {
  const [image] = useImage(element.src, "anonymous");
  const imageSize = useMemo(
    () =>
      image
        ? getFittedImageConfig({
            boxHeight: element.height,
            boxWidth: element.width,
            fit: element.fit,
            imageHeight: image.naturalHeight || image.height,
            imageWidth: image.naturalWidth || image.width
          })
        : null,
    [element.fit, element.height, element.width, image]
  );

  return (
    <Group
      clipFunc={(context) =>
        roundedRect(
          context,
          0,
          0,
          element.width,
          element.height,
          element.borderRadius
        )
      }
      opacity={element.opacity}
    >
      <Rect fill="rgba(0,0,0,0.18)" height={element.height} width={element.width} />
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
  fit: ImageElement["fit"];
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
