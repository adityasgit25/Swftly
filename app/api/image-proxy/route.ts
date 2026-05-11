import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const rawUrl = requestUrl.searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json(
      { ok: false, error: "Missing image URL." },
      { status: 400 }
    );
  }

  let imageUrl: URL;

  try {
    imageUrl = new URL(rawUrl);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid image URL." },
      { status: 400 }
    );
  }

  if (!isAllowedRemoteImageUrl(imageUrl)) {
    return NextResponse.json(
      { ok: false, error: "Image URL is not allowed." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8"
      },
      signal: AbortSignal.timeout(10_000)
    });

    if (!response.ok || !isImageResponse(response)) {
      return NextResponse.json(
        { ok: false, error: "Remote image could not be loaded." },
        { status: 502 }
      );
    }

    const contentLength = response.headers.get("content-length");

    if (contentLength && Number(contentLength) > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Remote image is too large." },
        { status: 413 }
      );
    }

    const bytes = await response.arrayBuffer();

    if (bytes.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Remote image is too large." },
        { status: 413 }
      );
    }

    return new NextResponse(bytes, {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "Content-Type": response.headers.get("content-type") ?? "image/jpeg"
      }
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Remote image could not be loaded." },
      { status: 502 }
    );
  }
}

function isAllowedRemoteImageUrl(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return false;
  }

  const hostname = url.hostname.toLowerCase();

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "0.0.0.0" ||
    hostname === "::1"
  ) {
    return false;
  }

  if (
    /^127\./.test(hostname) ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^169\.254\./.test(hostname)
  ) {
    return false;
  }

  const private172 = hostname.match(/^172\.(\d{1,2})\./);

  if (private172) {
    const secondOctet = Number(private172[1]);

    if (secondOctet >= 16 && secondOctet <= 31) {
      return false;
    }
  }

  return true;
}

function isImageResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.toLowerCase().startsWith("image/");
}
