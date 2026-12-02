import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import {
  getAdvertiserCampaigns,
  parseCampaignPayload,
} from "../../../../lib/server/advertiser";
import { getCollection, writeAuditLog } from "../../../../lib/server/database";
import { readJsonBody } from "../../../../lib/server/request";
import {
  toCampaignView,
  type AdvertiserCampaignModel,
} from "../../../../lib/models/advertiser-campaign";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const campaigns = await getAdvertiserCampaigns(auth.user._id);
  return NextResponse.json(
    { campaigns: campaigns.map(toCampaignView) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  const parsed = await readJsonBody(request, 16 * 1024);
  if (!parsed.ok) return parsed.response;
  const payload = parseCampaignPayload(parsed.body, { partial: false });
  if (!payload.ok) {
    return NextResponse.json(
      { error: payload.error },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const now = new Date();
  const campaign: AdvertiserCampaignModel = {
    name: payload.value.name ?? "Kampania",
    advertiserId: auth.user._id,
    status: payload.value.status ?? "draft",
    budget: payload.value.budget ?? 0,
    currency: payload.value.currency ?? "PLN",
    ...(payload.value.targetType ? { targetType: payload.value.targetType } : {}),
    ...(payload.value.targetId ? { targetId: payload.value.targetId } : {}),
    ...(payload.value.startsAt ? { startsAt: payload.value.startsAt } : {}),
    ...(payload.value.endsAt ? { endsAt: payload.value.endsAt } : {}),
    createdAt: now,
    updatedAt: now,
  };

  const collection = await getCollection<AdvertiserCampaignModel>("campaigns");
  const result = await collection.insertOne(campaign);
  await writeAuditLog({
    actorId: auth.user._id,
    action: "advertiser.campaign.create",
    entity: "campaigns",
    entityId: String(result.insertedId),
  });

  return NextResponse.json(
    { campaign: toCampaignView({ ...campaign, _id: result.insertedId }) },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
