import { NextRequest, NextResponse } from "next/server";

import { bundledImageId } from "@/lib/bundled-image";
import { attemptKey, cacheKey, clearFailedResult, getResult, setResult } from "@/lib/cache";
import { garmentById, modelPhoto } from "@/lib/catalog";
import { syncTryOn } from "@/lib/clothsy";
import { demoPersonImageId } from "@/lib/demo";
import { badRequest, errorResponse } from "@/lib/http";
import { sanitiseShopper } from "@/lib/shopper";
import { verdictFor, type Shopper } from "@/lib/sizing";

export const runtime = "nodejs";
/** The sync endpoint can hold the request for ~45 s, so give the function room. */
export const maxDuration = 90;

type Body = { personImageId?: string; garmentId?: string; shopper?: Shopper; consent?: boolean };

/**
 * The store-side widget: one request in, one finished try-on plus the verdict
 * out. This is the call a shop would put behind an "Add to cart" button.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Body | null;
    if (!body) return badRequest("Expected a JSON body.");
    if (body.consent !== true) return badRequest("Confirm that the image is an adult demo or an adult who agreed to the try-on.", "CONSENT_REQUIRED");

    const garment = garmentById(String(body.garmentId || ""));
    if (!garment) return badRequest("Unknown garment.", "UNKNOWN_GARMENT");

    const shopper = sanitiseShopper(body.shopper);
    if (!shopper) {
      return badRequest("Send shopper.heightCm, weightKg and usualSize.", "INVALID_SHOPPER");
    }

    const verdict = verdictFor(garment, shopper);

    const supplied = body.personImageId ? String(body.personImageId) : null;
    if (supplied && (!supplied.startsWith("img_") || supplied.length > 256)) {
      return badRequest("Upload the photo first: personImageId must be an img_… id.", "INVALID_IMAGE_ID");
    }
    const personImageId = supplied ?? (await demoPersonImageId(modelPhoto(garment)));
    const key = cacheKey([personImageId, garment.id, "widget"]);

    const hit = getResult(key);
    if (hit?.status === "pending" || (hit?.status === "success" && hit.resultUrl)) {
      return NextResponse.json({ ...hit, cached: true, verdict, demoPhoto: !supplied }, { status: hit.status === "pending" ? 202 : 200 });
    }

    const state = await syncTryOn({
      personImageId,
      garmentImageId: await bundledImageId(`garment:${garment.id}`, garment.image),
      title: garment.title,
      idempotencyKey: attemptKey(key),
      timeoutMs: 75_000,
    });

    setResult(key, { id: state.id, status: state.status, resultUrl: state.status === "success" ? state.resultUrl : null });
    if (state.status === "failed") clearFailedResult(state.id);

    return NextResponse.json({ ...state, cached: false, verdict, demoPhoto: !supplied }, { status: state.status === "pending" ? 202 : 200 });
  } catch (err) {
    return errorResponse(err);
  }
}

