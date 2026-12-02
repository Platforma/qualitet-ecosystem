import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { writeAuditLog } from "../../../../lib/server/database";
import { getPartnerSummary, requestPayout } from "../../../../lib/server/partner";
import { readJsonBody } from "../../../../lib/server/request";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const summary = await getPartnerSummary(auth.user._id);
  return NextResponse.json(
    { payouts: summary.payouts, balances: summary.balances },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const parsed = await readJsonBody(request, 8 * 1024);
  if (!parsed.ok) return parsed.response;

  const result = await requestPayout(auth.user._id, parsed.body);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  await writeAuditLog({
    actorId: auth.user._id,
    action: "partner.payout.request",
    entity: "payouts",
    entityId: result.payout.id,
  });

  return NextResponse.json(
    { payout: result.payout },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
