import { NextResponse } from "next/server";
import { generateCarouselWithGemini, CarouselGenerationError } from "@/lib/gemini";
import { generateCarouselRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";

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

  const parsed = generateCarouselRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Please check the carousel input."
        }
      },
      { status: 400 }
    );
  }

  try {
    const data = await generateCarouselWithGemini(parsed.data);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    if (error instanceof CarouselGenerationError) {
      console.error("[generate-carousel]", {
        code: error.code,
        cause:
          error.cause instanceof Error
            ? error.cause.message
            : error.cause ?? undefined
      });

      return NextResponse.json(
        {
          ok: false,
          error: {
            code: error.code,
            message: error.message
          }
        },
        { status: error.status }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "UNEXPECTED_ERROR",
          message: "Something went wrong while generating the carousel."
        }
      },
      { status: 500 }
    );
  }
}
