import { list, put } from "@vercel/blob";
import { bundledImageId } from "@/lib/bundled-image";
import { garmentById, modelPhoto } from "@/lib/catalog";
import { createTryOn, getTryOn } from "@/lib/clothsy";
import { CLOSING, LIMIT, matches, pollTicket, PREFIX, reserve } from "@/lib/judge";

export const runtime = "nodejs";
export const maxDuration = 90;

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  const secret = process.env.FITWISE_JUDGE_CODE;
  const key = process.env.FITWISE_JUDGE_API_KEY;
  if (!secret || !key || !process.env.BLOB_READ_WRITE_TOKEN || Date.now() >= CLOSING)
    return fail("Live judging is closed. The saved examples are available.", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("JSON required.", 415);
  const data = await req.json().catch(() => null);
  if (!matches(data?.code, secret)) return fail("Check your private judging code.", 403);
  try {
    if (data.action === "poll") {
      if (typeof data.id !== "string" || !matches(data.ticket, pollTicket(data.id, key)))
        return fail("Invalid try-on ticket.", 403);
      const { status, resultUrl } = await getTryOn(data.id, key);
      return Response.json({ status, resultUrl });
    }
    if (data.action !== "start" || data.consent !== true) return fail("Confirm the demo model first.", 400);
    const garment = garmentById(data.garmentId);
    if (!garment) return fail("Select a catalog item.", 400);
    const { blobs } = await list({ prefix: PREFIX, limit: LIMIT + 1 });
    const slot = await reserve(new Set(blobs.map(blob => blob.pathname)), async path => {
      await put(path, "reserved", { access: "private", addRandomSuffix: false, allowOverwrite: false });
    });
    if (!slot) return fail("Live attempts are used up. Explore all 40 saved examples instead.", 429);
    const photo = modelPhoto(garment);
    const [personImageId, garmentImageId] = await Promise.all([
      bundledImageId("judge:" + photo, photo, key),
      bundledImageId("judge:" + garment.id, garment.image, key),
    ]);
    const { id } = await createTryOn({
      personImageId, garmentImageId, title: garment.title,
      idempotencyKey: "fitwise_htf26_judge_" + slot,
    }, key);
    return Response.json({ id, ticket: pollTicket(id, key) });
  } catch {
    return fail("Live try-on is temporarily unavailable. You can still use the saved examples.", 503);
  }
}
