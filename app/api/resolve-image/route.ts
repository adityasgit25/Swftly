import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveSlideImage } from "@/lib/images";

export const runtime = "nodejs";

const resolveImageRequestSchema = z.object({
  query: z.string().trim().min(2).max(120)
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON."
        }
      },
      { status: 400 }
    );
  }

  const parsed = resolveImageRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please enter at least 2 characters for the image query."
        }
      },
      { status: 400 }
    );
  }

  const image = await resolveSlideImage(parsed.data.query);

  if (!image) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "IMAGE_NOT_FOUND",
          message: "No relevant image was found for that query."
        }
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    data: image
  });
}
