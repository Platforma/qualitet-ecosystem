import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { getPartnerSummary } from "../../../../lib/server/partner";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const summary = await getPartnerSummary(auth.user._id);
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}
