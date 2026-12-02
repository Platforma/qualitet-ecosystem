import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { hasRole, requireUser } from "../../../../lib/server/auth";
import { getCollection, writeAuditLog } from "../../../../lib/server/database";
import { recordCommission } from "../../../../lib/server/partner";
import { readJsonBody } from "../../../../lib/server/request";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  if (!hasRole(auth.user, ["owner"])) {
    return NextResponse.json(
      { error: "Wymagane są uprawnienia właściciela." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const commissions = await getCollection("commissions")
    .then((collection) =>
      collection.find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    )
    .catch(() => []);

  return NextResponse.json(
    {
      commissions: commissions.map((commission) => ({
        id: String(commission._id),
        partnerId: String(commission.partnerId ?? ""),
        orderId: typeof commission.orderId === "string" ? commission.orderId : null,
        amount: typeof commission.amount === "number" ? commission.amount : 0,
        currency: typeof commission.currency === "string" ? commission.currency : "PLN",
        status: typeof commission.status === "string" ? commission.status : "pending",
        createdAt:
          commission.createdAt instanceof Date
            ? commission.createdAt.toISOString()
            : String(commission.createdAt ?? ""),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  if (!hasRole(auth.user, ["owner"])) {
    return NextResponse.json(
      { error: "Wymagane są uprawnienia właściciela." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = await readJsonBody(request, 8 * 1024);
  if (!parsed.ok) return parsed.response;
  if (!isRecord(parsed.body)) {
    return NextResponse.json(
      { error: "Treść żądania musi być obiektem JSON." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const partnerId = parsed.body.partnerId;
  const amount = parsed.body.amount;
  const currency =
    typeof parsed.body.currency === "string"
      ? parsed.body.currency.toUpperCase()
      : "PLN";
  if (typeof partnerId !== "string" || !ObjectId.isValid(partnerId)) {
    return NextResponse.json(
      { error: "Podaj prawidłowy identyfikator partnera." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !/^[A-Z]{3}$/.test(currency)
  ) {
    return NextResponse.json(
      { error: "Podaj prawidłową kwotę i walutę prowizji." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const partner = await getCollection("partners").then((partners) =>
    partners.findOne({ _id: new ObjectId(partnerId) }, { projection: { _id: 1 } }),
  );
  if (!partner) {
    return NextResponse.json(
      { error: "Nie znaleziono partnera." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const status =
    parsed.body.status === "approved" ||
    parsed.body.status === "paid" ||
    parsed.body.status === "reversed"
      ? parsed.body.status
      : "pending";
  const commissionId = await recordCommission({
    partnerId,
    orderId:
      typeof parsed.body.orderId === "string" ? parsed.body.orderId : undefined,
    amount,
    currency,
    rate: typeof parsed.body.rate === "number" ? parsed.body.rate : undefined,
    status,
  });
  await writeAuditLog({
    actorId: auth.user._id,
    action: "owner.commission.record",
    entity: "commissions",
    entityId: commissionId,
  });

  return NextResponse.json(
    { commission: { id: commissionId, status } },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
