import { NextResponse } from "next/server";

import { getAccount } from "@/lib/clothsy";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Credits left on the key — free to call, so the UI can show an honest budget. */
export async function GET() {
  try {
    const account = await getAccount();
    return NextResponse.json(account, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err);
  }
}
