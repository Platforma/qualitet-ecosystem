import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireUser } from "../../../../../lib/server/auth";
import { parseCampaignPayload } from "../../../../../lib/server/advertiser";
import { getCollection, writeAuditLog } from "../../../../../lib/server/database";
import { readJsonBody } from "../../../../../lib/server/request";
import {
  toCampaignView,
  type AdvertiserCampaignModel,
} from "../../../../../lib/models/advertiser-campaign";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnCampaign(id: string, advertiserId: string) {
  if (!ObjectId.isValid(id)) return null;
  const collection = await getCollection<AdvertiserCampaignModel>("campaigns");
  return collection.findOne({
    _id: new ObjectId(id),
    advertiserId,
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const campaign = await findOwnCampaign(id, auth.user._id);
  if (!campaign) {
    return NextResponse.json(
      { error: "Nie znaleziono kampanii." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = await readJsonBody(request, 16 * 1024);
  if (!parsed.ok) return parsed.response;
  const payload = parseCampaignPayload(parsed.body, { partial: true });
  if (!payload.ok) {
    return NextResponse.json(
      { error: payload.error },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (Object.keys(payload.value).length === 0) {
    return NextResponse.json(
      { error: "Brak pól do aktualizacji." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const now = new Date();
  const collection = await getCollection<AdvertiserCampaignModel>("campaigns");
  await collection.updateOne(
    { _id: campaign._id, advertiserId: auth.user._id },
    { $set: { ...payload.value, updatedAt: now } },
  );
  await writeAuditLog({
    actorId: auth.user._id,
    action: "advertiser.campaign.update",
    entity: "campaigns",
    entityId: id,
  });

  return NextResponse.json(
    {
      campaign: toCampaignView({
        ...campaign,
        ...payload.value,
        updatedAt: now,
      }),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const campaign = await findOwnCampaign(id, auth.user._id);
  if (!campaign) {
    return NextResponse.json(
      { error: "Nie znaleziono kampanii." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const collection = await getCollection<AdvertiserCampaignModel>("campaigns");
  await collection.deleteOne({ _id: campaign._id, advertiserId: auth.user._id });
  await writeAuditLog({
    actorId: auth.user._id,
    action: "advertiser.campaign.delete",
    entity: "campaigns",
    entityId: id,
  });

  return new NextResponse(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
