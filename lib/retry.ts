const TRANSIENT_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

const TRANSIENT_MESSAGE_FRAGMENTS = [
  "timeout",
  "timed out",
  "network",
  "fetch failed",
  "econnreset",
  "etimedout",
  "socket hang up",
  "overloaded",
  "unavailable",
  "service unavailable",
  "resource exhausted",
  "rate limit",
  "rate limited",
  "too many requests",
  "429",
  "503"
];

const OVERLOAD_MESSAGE_FRAGMENTS = [
  "overloaded",
  "resource exhausted",
  "rate limit",
  "rate limited",
  "too many requests",
  "429",
  "503"
];

type RetryOptions = {
  maxAttempts?: number;
  baseDelayMs?: number;
  jitterMs?: number;
  shouldRetry?: (error: unknown) => boolean;
};

export async function withExponentialRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    baseDelayMs = 500,
    jitterMs = 250,
    shouldRetry = isTransientGeminiError
  } = options;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt >= maxAttempts || !shouldRetry(error)) {
        throw error;
      }

      const delay =
        baseDelayMs * 2 ** (attempt - 1) + Math.random() * jitterMs;
      await sleep(delay);
    }
  }

  throw lastError;
}

export function isTransientGeminiError(error: unknown) {
  const status = getStatusCode(error);

  if (status !== undefined) {
    return TRANSIENT_STATUS_CODES.has(status);
  }

  const message = getErrorMessage(error).toLowerCase();
  return TRANSIENT_MESSAGE_FRAGMENTS.some((fragment) =>
    message.includes(fragment)
  );
}

export function isGeminiOverloadedError(error: unknown) {
  const status = getStatusCode(error);

  if (status === 429 || status === 503) {
    return true;
  }

  const message = getErrorMessage(error).toLowerCase();
  return OVERLOAD_MESSAGE_FRAGMENTS.some((fragment) =>
    message.includes(fragment)
  );
}

export function getStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const candidates = [
    (error as { status?: unknown }).status,
    (error as { statusCode?: unknown }).statusCode,
    (error as { code?: unknown }).code,
    (error as { response?: { status?: unknown } }).response?.status
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "number") {
      return candidate;
    }

    if (typeof candidate === "string" && /^\d+$/.test(candidate)) {
      return Number(candidate);
    }
  }

  return undefined;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
