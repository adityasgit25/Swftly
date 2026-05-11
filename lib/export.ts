import { toPng } from "html-to-image";
import JSZip from "jszip";
import type { CarouselSlide, Platform } from "@/types/carousel";

export async function downloadSlideAsPng(
  node: HTMLElement,
  fileName: string
) {
  await waitForFonts();
  await waitForImages(node);

  const dataUrl = await toPng(node, {
    cacheBust: true,
    pixelRatio: 2.5,
    backgroundColor: "#050505"
  });

  downloadDataUrl(dataUrl, fileName);
}

export async function downloadSlidesAsZip(
  slides: CarouselSlide[],
  nodesById: Record<string, HTMLElement | null>,
  platform: Platform = "instagram",
  zipName = `${platform}-carousel-slides.zip`
) {
  const zip = new JSZip();

  for (const slide of slides) {
    const node = nodesById[slide.id];

    if (!node) {
      throw new Error(`Slide ${slide.slideNumber} is not ready to export.`);
    }

    await waitForFonts();
    await waitForImages(node);

    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 2.5,
      backgroundColor: "#050505"
    });
    const base64 = dataUrl.split(",")[1];

    zip.file(slideFileName(slide.slideNumber, platform), base64, {
      base64: true
    });
  }

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, zipName);
}

export function slideFileName(
  slideNumber: number,
  platform: Platform = "instagram"
) {
  return `${platform}-carousel-slide-${String(slideNumber).padStart(2, "0")}.png`;
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.click();
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function waitForImages(node: HTMLElement) {
  const images = Array.from(node.querySelectorAll("img"));

  await Promise.all(
    images.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) {
        await decodeImage(image);
        return;
      }

      await new Promise<void>((resolve) => {
        const timeout = window.setTimeout(resolve, 5000);

        const finish = () => {
          window.clearTimeout(timeout);
          resolve();
        };

        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
      });

      await decodeImage(image);
    })
  );
}

async function waitForFonts() {
  if (!("fonts" in document)) {
    return;
  }

  await document.fonts.ready;
}

async function decodeImage(image: HTMLImageElement) {
  if (!image.decode) {
    return;
  }

  try {
    await image.decode();
  } catch {
    // A failed decode should not block export; html-to-image can still capture
    // the rest of the slide.
  }
}
