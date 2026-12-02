import type { Document, ObjectId } from "mongodb";

export const campaignStatuses = [
  "draft",
  "active",
  "paused",
  "completed",
] as const;
export type CampaignStatus = (typeof campaignStatuses)[number];

export const campaignTargetTypes = ["product", "store", "company"] as const;
export type CampaignTargetType = (typeof campaignTargetTypes)[number];

export interface AdvertiserCampaignModel extends Document {
  _id?: ObjectId;
  name: string;
  advertiserId: string;
  status: CampaignStatus;
  budget: number;
  currency: string;
  targetType?: CampaignTargetType | null;
  targetId?: string | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdvertiserCampaignView {
  id: string;
  name: string;
  status: CampaignStatus;
  budget: number;
  currency: string;
  targetType: CampaignTargetType | null;
  targetId: string | null;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toCampaignView(
  campaign: AdvertiserCampaignModel & { _id: unknown },
): AdvertiserCampaignView {
  return {
    id: String(campaign._id),
    name: campaign.name,
    status: campaign.status,
    budget: campaign.budget,
    currency: campaign.currency,
    targetType: campaign.targetType ?? null,
    targetId: campaign.targetId ?? null,
    startsAt: campaign.startsAt ? campaign.startsAt.toISOString() : null,
    endsAt: campaign.endsAt ? campaign.endsAt.toISOString() : null,
    createdAt: campaign.createdAt.toISOString(),
    updatedAt: campaign.updatedAt.toISOString(),
  };
}
