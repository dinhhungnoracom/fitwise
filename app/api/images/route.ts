import { NextRequest, NextResponse } from "next/server";

import { uploadImage } from "@/lib/clothsy";
import { badRequest, errorResponse } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * The browser posts the photo here; only our server ever sees the API key.
 * Uploading is free, so a rejected photo (wrong type, too large) costs nothing.
 */
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return badRequest("Send the photo as a multipart 'file' field.", "NO_FILE");
    }

    const image = await uploadImage(file);
    return NextResponse.json(image, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
