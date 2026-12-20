/**
 * Thin server-only client for the Clothsy AI try-on API.
 *
 * Docs: https://clothsyai.fabricvton.com/docs/api
 * Every call happens on the server: the API key must never reach the browser.
 */

const DEFAULT_BASE = "https://api.clothsyai.fabricvton.com/api/v1";
const DEFAULT_TRYON_BASE = "https://api.clothsyai.fabricvton.com/api/v1";

export function apiBase(): string {
  return (process.env.CLOTHSY_API_BASE || DEFAULT_BASE).replace(/\/+$/, "");
}

export function tryOnBase(): string {
  return (process.env.CLOTHSY_TRYON_BASE || DEFAULT_TRYON_BASE).replace(/\/+$/, "");
}

export function apiKey(): string {
  const key = process.env.CLOTHSY_API_KEY;
  if (!key) {
    throw new ClothsyError(500, "CONFIG_MISSING", "CLOTHSY_API_KEY is not set on the server.");
  }
  return key;
}

export class ClothsyError extends Error {
  status: number;
  code: string;
  retryAfter?: number;

  constructor(status: number, code: string, message: string, retryAfter?: number) {
    super(message);
    this.name = "ClothsyError";
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }

  /** Errors the caller may retry with the same Idempotency-Key. */
  get retryable(): boolean {
    return this.status === 429 || this.status === 500 || this.status === 502 || this.status === 503;
  }

  toJSON() {
    return { error: this.message, code: this.code, status: this.status, retryAfter: this.retryAfter ?? null };
  }
}

type RequestOptions = {
  serverKey?: string;
  method?: "GET" | "POST";
  body?: BodyInit;
  headers?: Record<string, string>;
  /** Milliseconds before we give up on the socket. */
  timeoutMs?: number;
};

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, timeoutMs = 20_000 } = opts;
  const key = opts.serverKey ?? apiKey();

  let res: Response;
  try {
    res = await fetch(`${path.startsWith("/tryons") ? tryOnBase() : apiBase()}${path}`, {
      method,
      body,
      headers: {
        Authorization: `Bearer ${key}`,
        ...headers,
      },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (err) {
    const aborted = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    throw new ClothsyError(
      503,
      aborted ? "UPSTREAM_TIMEOUT" : "NETWORK_ERROR",
      aborted
        ? "Clothsy did not answer in time. Retry with the same request key."
        : "Could not reach Clothsy. Check the network and retry.",
    );
  }

  const text = await res.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const shape = (payload ?? {}) as { error?: string; code?: string };
    const retryAfter = Number(res.headers.get("retry-after"));
    throw new ClothsyError(
      res.status,
      shape.code || `HTTP_${res.status}`,
      shape.error || `Clothsy returned HTTP ${res.status}.`,
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    );
  }

  return payload as T;
}

/* ------------------------------------------------------------------ types */

export type UploadedImage = { id: string; expiresAt: string };

export type TryOnInput = {
  personImageId?: string;
  personImageUrl?: string;
  garmentImageId?: string;
  garmentImageUrl?: string;
  title?: string;
  idempotencyKey: string;
};

export type TryOnCreated = { id: string; status: "pending"; pollUrl: string };

export type TryOnState = {
  id: string;
  status: "pending" | "success" | "failed";
  resultUrl: string | null;
  message?: string;
};

export type Account = { credits: number; scope: "account" | "key" };

/* ------------------------------------------------------------------- calls */

/** Uploading is free — no credit is used. The id stays usable for 24 hours. */
export async function uploadImage(file: File, serverKey?: string): Promise<UploadedImage> {
  if (!/^image\/(jpeg|png)$/.test(file.type)) {
    throw new ClothsyError(400, "UNSUPPORTED_IMAGE", "Only JPEG or PNG images are supported.");
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new ClothsyError(413, "IMAGE_TOO_LARGE", "That image is larger than 4 MB. Resize it to about 1600 px.");
  }

  const form = new FormData();
  form.append("file", file, file.name || "photo.jpg");

  return request<UploadedImage>("/images", {
    serverKey,
    method: "POST",
    body: form,
    timeoutMs: 30_000,
  });
}

export async function createTryOn(input: TryOnInput, serverKey?: string): Promise<TryOnCreated> {
  assertInput(input);
  return retryTryOn(() => request<TryOnCreated>("/tryons", {
    serverKey,
    method: "POST",
    body: JSON.stringify({
      ...(input.personImageId ? { personImageId: input.personImageId } : { personImageUrl: input.personImageUrl }),
      ...(input.garmentImageId ? { garmentImageId: input.garmentImageId } : { garmentImageUrl: input.garmentImageUrl }),
      ...(input.title ? { title: input.title.slice(0, 120) } : {}),
      consent: true,
    }),
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": input.idempotencyKey,
    },
    timeoutMs: 25_000,
  }), [1000, 2000, 4000]);
}

/** Blocking variant: answers with a finished (or failed) try-on in one call. */
export async function syncTryOn(input: TryOnInput & { timeoutMs?: number }): Promise<TryOnState> {
  assertInput(input);
  return request<TryOnState>("/tryons/sync", {
    method: "POST",
    body: JSON.stringify({
      ...(input.personImageId ? { personImageId: input.personImageId } : { personImageUrl: input.personImageUrl }),
      ...(input.garmentImageId ? { garmentImageId: input.garmentImageId } : { garmentImageUrl: input.garmentImageUrl }),
      ...(input.title ? { title: input.title.slice(0, 120) } : {}),
      consent: true,
    }),
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": input.idempotencyKey,
    },
    // Docs: set the client timeout to at least 70 s; 202 means "keep polling".
    timeoutMs: input.timeoutMs ?? 75_000,
  });
}

async function retryTryOn<T>(call: () => Promise<T>, delays: number[]): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (!(error instanceof ClothsyError) || !error.retryable || attempt >= delays.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, Math.max(delays[attempt], (error.retryAfter ?? 0) * 1000)));
    }
  }
}

export async function getTryOn(id: string, serverKey?: string): Promise<TryOnState> {
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(id)) {
    throw new ClothsyError(400, "INVALID_ID", "That try-on id is not valid.");
  }
  return request<TryOnState>(`/tryons/${id}`, { serverKey });
}

export async function getAccount(): Promise<Account> {
  return request<Account>("/account", { timeoutMs: 10_000 });
}

function assertInput(input: TryOnInput) {
  const person = Boolean(input.personImageId) !== Boolean(input.personImageUrl);
  const garment = Boolean(input.garmentImageId) !== Boolean(input.garmentImageUrl);
  if (!person) {
    throw new ClothsyError(400, "BAD_INPUT", "Send exactly one of personImageId or personImageUrl.");
  }
  if (!garment) {
    throw new ClothsyError(400, "BAD_INPUT", "Send exactly one of garmentImageId or garmentImageUrl.");
  }
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(input.idempotencyKey || "")) {
    throw new ClothsyError(400, "MISSING_IDEMPOTENCY_KEY", "Idempotency-Key must be 8-128 letters, digits, _ or -.");
  }
}
