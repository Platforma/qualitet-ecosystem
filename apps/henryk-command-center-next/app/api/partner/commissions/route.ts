import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { listPartnerCommissions } from "../../../../lib/server/partner";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const commissions = await listPartnerCommissions(auth.user._id);
  return NextResponse.json(
    { commissions },
    { headers: { "Cache-Control": "no-store" } },
  );
}
