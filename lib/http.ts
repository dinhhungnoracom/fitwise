import { NextResponse } from "next/server";
import { ClothsyError } from "./clothsy";

/**
 * One place where an upstream failure becomes a reply the UI can act on.
 * `code` is stable; the message is for humans.
 */
export function errorResponse(err: unknown) {
  if (err instanceof ClothsyError) {
    return NextResponse.json(err.toJSON(), {
      status: err.status >= 400 && err.status <= 599 ? err.status : 500,
      headers: err.retryAfter ? { "Retry-After": String(err.retryAfter) } : undefined,
    });
  }

  const message = err instanceof Error ? err.message : "Unexpected error.";
  return NextResponse.json({ error: message, code: "INTERNAL", status: 500 }, { status: 500 });
}

export function badRequest(message: string, code = "BAD_REQUEST") {
  return NextResponse.json({ error: message, code, status: 400 }, { status: 400 });
}
