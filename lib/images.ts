import type {
  CarouselImageFocalPoint,
  CarouselImagePlacement,
  CarouselResponse,
  CarouselSlide,
  CarouselSlideType
} from "@/types/carousel";

type OpenverseImage = {
  id?: string;
  title?: string;
  url?: string;
  thumbnail?: string;
  creator?: string;
  license?: string;
  foreign_landing_url?: string;
};

type OpenverseSearchResponse = {
  results?: OpenverseImage[];
};

export type ResolvedSlideImage = {
  imageUrl: string;
  imageAlt: string;
  imageCredit?: string;
  imageSourceUrl?: string;
};

const OPENVERSE_IMAGE_ENDPOINT =
  process.env.OPENVERSE_IMAGE_ENDPOINT || "https://api.openverse.org/v1/images/";

const DEFAULT_PLACEMENT_BY_TYPE: Record<
  CarouselSlideType,
  CarouselImagePlacement
> = {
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

const FALLBACK_IMAGE_QUERIES_BY_TYPE: Record<CarouselSlideType, string[]> = {
  hook: ["person using smartphone", "professional working laptop"],
  problem: ["frustrated person laptop", "confused user laptop"],
  insight: ["team planning whiteboard", "software dashboard analytics"],
  steps: ["notebook checklist desk", "team planning whiteboard"],
  example: ["office team meeting", "software dashboard analytics"],
  quote: ["person speaking microphone", "open notebook desk"],
  stat: ["software dashboard analytics", "business chart laptop"],
  summary: ["notebook checklist desk", "office team collaboration"],
  cta: ["person using smartphone", "social media smartphone"]
};

export async function enrichCarouselWithImages(
  carousel: CarouselResponse
): Promise<CarouselResponse> {
  const slides = await Promise.all(
    carousel.slides.map(async (slide) => {
      const placement = getEffectiveImagePlacement(slide);

      if (placement === "none") {
        return {
          ...slide,
          imagePlacement: placement,
          imageUrl: undefined
        };
      }

      const imageQueries = buildImageQueries(slide);

      if (imageQueries.length === 0) {
        return {
          ...slide,
          imagePlacement: "none" as const,
          imageUrl: undefined
        };
      }

      const resolvedImage = await resolveFirstOpenverseImage(imageQueries);

      if (!resolvedImage) {
        return {
          ...slide,
          imageQuery: imageQueries[0],
          imagePlacement: "none" as const,
          imageUrl: undefined
        };
      }

      return {
        ...slide,
        ...resolvedImage.image,
        imageQuery: resolvedImage.query,
        imagePlacement: placement,
        imageFocalPoint: normalizeFocalPoint(slide.imageFocalPoint)
      };
    })
  );

  return {
    ...carousel,
    slides
  };
}

async function resolveFirstOpenverseImage(queries: string[]) {
  for (const query of queries) {
    const image = await resolveOpenverseImage(query);

    if (image) {
      return { image, query };
    }
  }

  return null;
}

async function resolveOpenverseImage(
  query: string
): Promise<ResolvedSlideImage | null> {
  const url = new URL(OPENVERSE_IMAGE_ENDPOINT);
  url.searchParams.set("q", query);
  url.searchParams.set("page_size", "8");
  url.searchParams.set("mature", "false");
  url.searchParams.set("license", "cc0,pdm,by,by-sa");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "InstagramCarouselGenerator/0.1"
      },
      next: {
        revalidate: 60 * 60 * 24
      }
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as OpenverseSearchResponse;
    const result = payload.results?.find((image) =>
      Boolean(getBestImageUrl(image))
    );

    if (!result) {
      return null;
    }

    const bestImageUrl = getBestImageUrl(result);

    if (!bestImageUrl) {
      return null;
    }

    return {
      imageUrl: `/api/image-proxy?url=${encodeURIComponent(bestImageUrl)}`,
      imageAlt: result.title?.trim() || query,
      imageCredit: buildImageCredit(result),
      imageSourceUrl: result.foreign_landing_url
    };
  } catch {
    return null;
  }
}

export async function resolveSlideImage(
  query: string
): Promise<ResolvedSlideImage | null> {
  const normalizedQuery = query
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 8)
    .join(" ");

  if (normalizedQuery.length < 2) {
    return null;
  }

  return resolveOpenverseImage(normalizedQuery);
}

function getBestImageUrl(image: OpenverseImage) {
  return normalizeImageUrl(image.url) ?? normalizeImageUrl(image.thumbnail);
}

function normalizeImageUrl(value: string | undefined) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function buildImageQueries(slide: CarouselSlide) {
  const queries = [
    slide.imageQuery,
    `${slide.headline} ${slide.visualCue}`,
    ...FALLBACK_IMAGE_QUERIES_BY_TYPE[slide.type]
  ]
    .map(normalizeImageQuery)
    .filter(Boolean);

  return Array.from(new Set(queries));
}

function normalizeImageQuery(value: string | undefined) {
  if (!value) {
    return "";
  }

  return value
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 8)
    .join(" ");
}

function buildImageCredit(image: OpenverseImage) {
  const parts = [image.creator, image.license]
    .map((part) => part?.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts.join(" / ") : undefined;
}

function getEffectiveImagePlacement(slide: CarouselSlide): CarouselImagePlacement {
  const defaultPlacement = DEFAULT_PLACEMENT_BY_TYPE[slide.type];
  const requestedPlacement = slide.imagePlacement ?? defaultPlacement;

  if (requestedPlacement === "none" && defaultPlacement !== "none") {
    return defaultPlacement;
  }

  return requestedPlacement;
}

function normalizeFocalPoint(
  value: CarouselImageFocalPoint | undefined
): CarouselImageFocalPoint {
  return value ?? "center";
}
