import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { writeAuditLog } from "../../../../lib/server/database";
import { joinPartnerProgram } from "../../../../lib/server/partner";

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const partner = await joinPartnerProgram(auth.user._id);
  await writeAuditLog({
    actorId: auth.user._id,
    action: "partner.join",
    entity: "partners",
    entityId: String(partner._id),
  });

  return NextResponse.json(
    {
      partner: {
        id: String(partner._id),
        status: partner.status,
        referralCode: partner.referralCode,
      },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
