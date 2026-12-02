import {
  campaignStatuses,
  campaignTargetTypes,
  type AdvertiserCampaignModel,
  type CampaignStatus,
  type CampaignTargetType,
} from "../models/advertiser-campaign";
import { getCollection } from "./database";

type CampaignPatch = {
  name?: string;
  status?: CampaignStatus;
  budget?: number;
  currency?: string;
  targetType?: CampaignTargetType | null;
  targetId?: string | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
};

export type CampaignParseResult =
  | { ok: true; value: CampaignPatch }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDate(value: unknown): Date | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string" || !value.trim()) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function parseCampaignPayload(
  payload: unknown,
  { partial }: { partial: boolean },
): CampaignParseResult {
  if (!isRecord(payload)) {
    return { ok: false, error: "Treść żądania musi być obiektem JSON." };
  }
  const allowed = new Set([
    "name",
    "status",
    "budget",
    "currency",
    "targetType",
    "targetId",
    "startsAt",
    "endsAt",
  ]);
  if (Object.keys(payload).some((key) => !allowed.has(key))) {
    return { ok: false, error: "Żądanie zawiera nieobsługiwane pola." };
  }

  const patch: CampaignPatch = {};

  if ("name" in payload) {
    if (
      typeof payload.name !== "string" ||
      payload.name.trim().length < 2 ||
      payload.name.trim().length > 160
    ) {
      return { ok: false, error: "Nazwa kampanii musi mieć od 2 do 160 znaków." };
    }
    patch.name = payload.name.trim();
  } else if (!partial) {
    return { ok: false, error: "Nazwa kampanii jest wymagana." };
  }

  if ("budget" in payload) {
    if (
      typeof payload.budget !== "number" ||
      !Number.isFinite(payload.budget) ||
      payload.budget < 0 ||
      payload.budget > 100_000_000
    ) {
      return { ok: false, error: "Budżet musi być nieujemną liczbą." };
    }
    patch.budget = Math.round(payload.budget * 100) / 100;
  }

  if ("currency" in payload) {
    if (
      typeof payload.currency !== "string" ||
      !/^[A-Za-z]{3}$/.test(payload.currency)
    ) {
      return { ok: false, error: "Waluta musi być trzyliterowym kodem ISO." };
    }
    patch.currency = payload.currency.toUpperCase();
  }

  if ("status" in payload) {
    if (
      typeof payload.status !== "string" ||
      !(campaignStatuses as readonly string[]).includes(payload.status)
    ) {
      return { ok: false, error: "Nieprawidłowy status kampanii." };
    }
    patch.status = payload.status as CampaignStatus;
  }

  if ("targetType" in payload) {
    if (payload.targetType === null) {
      patch.targetType = null;
    } else if (
      typeof payload.targetType !== "string" ||
      !(campaignTargetTypes as readonly string[]).includes(payload.targetType)
    ) {
      return { ok: false, error: "Nieprawidłowy typ promowanego obiektu." };
    } else {
      patch.targetType = payload.targetType as CampaignTargetType;
    }
  }

  if ("targetId" in payload) {
    if (payload.targetId === null || payload.targetId === "") {
      patch.targetId = null;
    } else if (
      typeof payload.targetId !== "string" ||
      payload.targetId.length > 120
    ) {
      return { ok: false, error: "Identyfikator promowanego obiektu jest nieprawidłowy." };
    } else {
      patch.targetId = payload.targetId.trim();
    }
  }

  for (const key of ["startsAt", "endsAt"] as const) {
    if (key in payload) {
      const date = parseDate(payload[key]);
      if (date === undefined) {
        return { ok: false, error: "Daty kampanii muszą być prawidłowymi datami." };
      }
      patch[key] = date;
    }
  }

  if (patch.startsAt && patch.endsAt && patch.endsAt < patch.startsAt) {
    return { ok: false, error: "Data zakończenia nie może być wcześniejsza niż rozpoczęcia." };
  }
  if (patch.targetId && !patch.targetType) {
    return { ok: false, error: "Wskaż typ promowanego obiektu razem z jego identyfikatorem." };
  }

  return { ok: true, value: patch };
}

export async function getAdvertiserCampaigns(advertiserId: string) {
  const collection = await getCollection<AdvertiserCampaignModel>("campaigns");
  return collection
    .find({ advertiserId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function getAdvertiserAnalytics(advertiserId: string) {
  const campaigns = await getAdvertiserCampaigns(advertiserId);
  const byStatus: Record<CampaignStatus, number> = {
    draft: 0,
    active: 0,
    paused: 0,
    completed: 0,
  };
  const targets = { product: 0, store: 0, company: 0, none: 0 };
  let budgetTotal = 0;
  let budgetActive = 0;

  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 29);
  const timeline = new Map<string, number>();
  for (let index = 0; index < 30; index += 1) {
    const day = new Date(since);
    day.setUTCDate(since.getUTCDate() + index);
    timeline.set(day.toISOString().slice(0, 10), 0);
  }

  for (const campaign of campaigns) {
    byStatus[campaign.status] += 1;
    budgetTotal += campaign.budget;
    if (campaign.status === "active") budgetActive += campaign.budget;
    if (campaign.targetType) targets[campaign.targetType] += 1;
    else targets.none += 1;
    const day = campaign.createdAt.toISOString().slice(0, 10);
    if (timeline.has(day)) timeline.set(day, (timeline.get(day) ?? 0) + 1);
  }

  return {
    totals: {
      campaigns: campaigns.length,
      byStatus,
      budgetTotal: Math.round(budgetTotal * 100) / 100,
      budgetActive: Math.round(budgetActive * 100) / 100,
    },
    targets,
    timeline: [...timeline].map(([date, created]) => ({ date, created })),
  };
}
