import { NextRequest, NextResponse } from "next/server";

import { bundledImageId } from "@/lib/bundled-image";
import { attemptKey, cacheKey, getResult, once, setResult } from "@/lib/cache";
import { garmentById } from "@/lib/catalog";
import { createTryOn } from "@/lib/clothsy";
import { badRequest, errorResponse } from "@/lib/http";
import { sanitiseShopper } from "@/lib/shopper";
import { verdictFor, type Shopper } from "@/lib/sizing";

export const runtime = "nodejs";
export const maxDuration = 100;

type Body = {
  personImageId?: string;
  garmentId?: string;
  shopper?: Shopper;
  consent?: boolean;
};

/**
 * Starts one try-on and answers straight away with the id to poll, plus the
 * size verdict. Repeat calls for the same (photo, garment) are served from
 * memory and never spend a second credit.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Body | null;
    if (!body) return badRequest("Expected a JSON body.");
    if (body.consent !== true) return badRequest("Confirm that the photo is of an adult who agreed to the try-on.", "CONSENT_REQUIRED");

    const personImageId = String(body.personImageId || "");
    if (!personImageId.startsWith("img_") || personImageId.length > 256) {
      return badRequest("Upload the photo first: personImageId must be an img_… id.", "INVALID_IMAGE_ID");
    }

    const garment = garmentById(String(body.garmentId || ""));
    if (!garment) return badRequest("Unknown garment.", "UNKNOWN_GARMENT");

    const shopper = sanitiseShopper(body.shopper);
    if (!shopper) return badRequest("Send heightCm, weightKg and usualSize for the size verdict.", "INVALID_SHOPPER");

    const verdict = verdictFor(garment, shopper);
    const key = cacheKey([personImageId, garment.id]);

    const hit = getResult(key);
    if (hit) {
      return NextResponse.json(
        { id: hit.id, status: hit.status, resultUrl: hit.resultUrl, cached: true, verdict },
        { status: 200 },
      );
    }

    const id = await once(key, async () => {
      const alreadyStarted = getResult(key);
      if (alreadyStarted) return alreadyStarted.id;
      const garmentImageId = await bundledImageId(`garment:${garment.id}`, garment.image);
      const created = await createTryOn({
        personImageId,
        garmentImageId,
        title: garment.title,
        idempotencyKey: attemptKey(key),
      });
      setResult(key, { id: created.id, status: created.status, resultUrl: null });
      return created.id;
    });

    return NextResponse.json({ id, status: "pending", cached: false, verdict }, { status: 202 });
  } catch (err) {
    return errorResponse(err);
  }
}

