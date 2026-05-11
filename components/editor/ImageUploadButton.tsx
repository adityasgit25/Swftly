"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { CarouselFormat, SlideImage } from "@/types/carousel";

type ImageUploadButtonProps = {
  disabled?: boolean;
  format: CarouselFormat;
  zIndex: number;
  onUpload: (image: SlideImage) => void;
};

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

export function ImageUploadButton({
  disabled = false,
  format,
  zIndex,
  onUpload
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(file: File | undefined) {
    setError(null);

    if (!file) {
      return;
    }

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Use a PNG, JPEG, or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Images must be 5 MB or smaller.");
      return;
    }

    setLoading(true);

    try {
      const src = await readCompressedDataUrl(file);

      onUpload({
        id: createId(),
        src,
        name: file.name,
        mimeType: file.type,
        x: Math.round(format.width * 0.13),
        y: Math.round(format.height * 0.22),
        width: Math.round(format.width * 0.74),
        height: Math.round(format.height * 0.37),
        rotation: 0,
        opacity: 1,
        borderRadius: 32,
        fit: "cover",
        zIndex
      });
    } catch {
      setError("Could not read that image.");
    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
        type="file"
      />

      <Button
        className="w-full"
        disabled={disabled || loading}
        onClick={() => inputRef.current?.click()}
        type="button"
        variant="secondary"
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        {loading ? "Adding image..." : "Upload image"}
      </Button>

      <p className="text-xs leading-5 text-white/40">
        Uploaded images are stored only in this browser session.
      </p>

      {error ? <Alert tone="error">{error}</Alert> : null}
    </div>
  );
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readCompressedDataUrl(file: File) {
  const originalDataUrl = await readFileAsDataUrl(file);

  try {
    const image = await loadImage(originalDataUrl);
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / image.naturalWidth,
      MAX_IMAGE_DIMENSION / image.naturalHeight
    );

    if (scale >= 1) {
      return originalDataUrl;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const context = canvas.getContext("2d");

    if (!context) {
      return originalDataUrl;
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL(file.type, 0.85);
  } catch {
    return originalDataUrl;
  }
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

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image), { once: true });
    image.addEventListener("error", () => reject(new Error("Invalid image.")), {
      once: true
    });
    image.src = src;
  });
}
