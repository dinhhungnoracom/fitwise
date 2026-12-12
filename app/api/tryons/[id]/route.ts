import { NextRequest, NextResponse } from "next/server";

import { clearFailedResult, keyForId, setResult } from "@/lib/cache";
import { getTryOn } from "@/lib/clothsy";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/**
 * Poll target for the browser. The UI asks every 2.5 s; a finished result is
 * written back into the in-memory cache so reopening the same look is free.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const state = await getTryOn(id);

    if (state.status === "success" && state.resultUrl) {
      const key = keyForId(id);
      if (key) setResult(key, { id, status: "success", resultUrl: state.resultUrl });
    }
    if (state.status === "failed") clearFailedResult(id);

    return NextResponse.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err);
  }
}
