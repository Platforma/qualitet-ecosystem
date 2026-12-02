import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { getAdvertiserAnalytics } from "../../../../lib/server/advertiser";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const analytics = await getAdvertiserAnalytics(auth.user._id);
  return NextResponse.json(analytics, {
    headers: { "Cache-Control": "no-store" },
  });
}
