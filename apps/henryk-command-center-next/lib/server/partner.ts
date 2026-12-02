import { randomBytes } from "node:crypto";
import type { Document } from "mongodb";
import { getCollection } from "./database";

export type PartnerCommission = {
  id: string;
  orderId: string | null;
  amount: number;
  currency: string;
  rate: number | null;
  status: string;
  createdAt: string;
};

export type PartnerPayout = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  requestedAt: string;
  processedAt: string | null;
};

export type PartnerSummary = {
  partner: {
    id: string;
    status: string;
    referralCode: string;
    createdAt: string;
  } | null;
  referralLink: string | null;
  commissions: PartnerCommission[];
  payouts: PartnerPayout[];
  balances: { currency: string; available: number; paid: number }[];
  ranking: {
    position: number | null;
    totalPartners: number;
    top: { position: number; total: number; isCurrent: boolean }[];
  };
};

function asDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function siteBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.PUBLIC_SITE_URL?.trim() ||
    "https://qualitet-market.com"
  ).replace(/\/+$/, "");
}

async function createReferralCode() {
  const partners = await getCollection("partners");
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = randomBytes(5).toString("hex").toUpperCase().slice(0, 8);
    const exists = await partners.findOne(
      { referralCode: code },
      { projection: { _id: 1 } },
    );
    if (!exists) return code;
  }
  throw new Error("Nie udało się wygenerować unikalnego kodu polecającego.");
}

export async function joinPartnerProgram(userId: string) {
  const partners = await getCollection("partners");
  const existing = await partners.findOne({ userId });
  if (existing) return existing;

  const now = new Date();
  const referralCode = await createReferralCode();
  const partner = {
    userId,
    status: "pending" as const,
    referralCode,
    commissionRate: 0,
    createdAt: now,
    updatedAt: now,
  };
  const result = await partners.insertOne(partner);
  return { ...partner, _id: result.insertedId };
}

export async function getPartnerSummary(userId: string): Promise<PartnerSummary> {
  const partner = await getCollection("partners").then((partners) =>
    partners.findOne({ userId }),
  );
  if (!partner) {
    return {
      partner: null,
      referralLink: null,
      commissions: [],
      payouts: [],
      balances: [],
      ranking: { position: null, totalPartners: 0, top: [] },
    };
  }

  const partnerId = String(partner._id);
  const [commissionDocs, payoutDocs, rankingRows] = await Promise.all([
    getCollection("commissions")
      .then((collection) =>
        collection
          .find({ partnerId })
          .sort({ createdAt: -1 })
          .limit(100)
          .toArray(),
      )
      .catch(() => []),
    getCollection("payouts")
      .then((collection) =>
        collection
          .find({ partnerId })
          .sort({ requestedAt: -1 })
          .limit(100)
          .toArray(),
      )
      .catch(() => []),
    getCollection("commissions")
      .then((collection) =>
        collection
          .aggregate<{ _id: string; total: number }>([
            { $match: { status: { $in: ["approved", "paid"] } } },
            { $group: { _id: "$partnerId", total: { $sum: "$amount" } } },
            { $sort: { total: -1 } },
            { $limit: 20 },
          ])
          .toArray(),
      )
      .catch(() => []),
  ]);

  const totals = new Map<string, { available: number; paid: number }>();
  for (const commission of commissionDocs) {
    const currency = typeof commission.currency === "string" ? commission.currency : "PLN";
    const amount = typeof commission.amount === "number" ? commission.amount : 0;
    const entry = totals.get(currency) ?? { available: 0, paid: 0 };
    if (commission.status === "approved") entry.available += amount;
    if (commission.status === "paid") entry.paid += amount;
    totals.set(currency, entry);
  }
  for (const payout of payoutDocs) {
    if (!["pending", "processing", "paid"].includes(String(payout.status))) continue;
    const currency = typeof payout.currency === "string" ? payout.currency : "PLN";
    const amount = typeof payout.amount === "number" ? payout.amount : 0;
    const entry = totals.get(currency) ?? { available: 0, paid: 0 };
    entry.available -= amount;
    totals.set(currency, entry);
  }

  const position = rankingRows.findIndex((row) => row._id === partnerId);
  const top = rankingRows.map((row, index) => ({
    position: index + 1,
    total: row.total,
    isCurrent: row._id === partnerId,
  }));

  return {
    partner: {
      id: partnerId,
      status: typeof partner.status === "string" ? partner.status : "pending",
      referralCode:
        typeof partner.referralCode === "string" ? partner.referralCode : "",
      createdAt:
        asDate(partner.createdAt)?.toISOString() ?? new Date().toISOString(),
    },
    referralLink:
      typeof partner.referralCode === "string" && partner.referralCode
        ? `${siteBaseUrl()}/?ref=${encodeURIComponent(partner.referralCode)}`
        : null,
    commissions: commissionDocs.map((commission) => ({
      id: String(commission._id),
      orderId: typeof commission.orderId === "string" ? commission.orderId : null,
      amount: typeof commission.amount === "number" ? commission.amount : 0,
      currency: typeof commission.currency === "string" ? commission.currency : "PLN",
      rate: typeof commission.rate === "number" ? commission.rate : null,
      status: typeof commission.status === "string" ? commission.status : "pending",
      createdAt:
        asDate(commission.createdAt)?.toISOString() ?? new Date().toISOString(),
    })),
    payouts: payoutDocs.map((payout) => ({
      id: String(payout._id),
      amount: typeof payout.amount === "number" ? payout.amount : 0,
      currency: typeof payout.currency === "string" ? payout.currency : "PLN",
      status: typeof payout.status === "string" ? payout.status : "pending",
      requestedAt:
        asDate(payout.requestedAt)?.toISOString() ?? new Date().toISOString(),
      processedAt: asDate(payout.processedAt)?.toISOString() ?? null,
    })),
    balances: [...totals].map(([currency, entry]) => ({
      currency,
      available: Math.round(entry.available * 100) / 100,
      paid: Math.round(entry.paid * 100) / 100,
    })),
    ranking: {
      position: position >= 0 ? position + 1 : null,
      totalPartners: rankingRows.length,
      top,
    },
  };
}

export type PayoutResult =
  | { ok: true; payout: PartnerPayout }
  | { ok: false; error: string; status: number };

export async function requestPayout(
  userId: string,
  payload: unknown,
): Promise<PayoutResult> {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { ok: false, error: "Treść żądania musi być obiektem JSON.", status: 400 };
  }
  const body = payload as Record<string, unknown>;
  const amount = body.amount;
  const currency =
    typeof body.currency === "string" ? body.currency.toUpperCase() : "PLN";
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !/^[A-Z]{3}$/.test(currency)
  ) {
    return { ok: false, error: "Podaj prawidłową kwotę i walutę wypłaty.", status: 400 };
  }

  const partner = await getCollection("partners").then((partners) =>
    partners.findOne({ userId }),
  );
  if (!partner) {
    return { ok: false, error: "Najpierw dołącz do programu partnerskiego.", status: 403 };
  }
  if (partner.status !== "active") {
    return {
      ok: false,
      error: "Wypłaty są dostępne po aktywacji konta partnera.",
      status: 403,
    };
  }

  const summary = await getPartnerSummary(userId);
  const balance = summary.balances.find((entry) => entry.currency === currency);
  if (!balance || amount > balance.available) {
    return { ok: false, error: "Kwota przekracza dostępne saldo.", status: 400 };
  }

  const now = new Date();
  const payout = {
    partnerId: String(partner._id),
    userId,
    amount: Math.round(amount * 100) / 100,
    currency,
    status: "pending" as const,
    requestedAt: now,
    createdAt: now,
  };
  const result = await getCollection("payouts").then((collection) =>
    collection.insertOne(payout),
  );

  return {
    ok: true,
    payout: {
      id: String(result.insertedId),
      amount: payout.amount,
      currency,
      status: "pending",
      requestedAt: now.toISOString(),
      processedAt: null,
    },
  };
}

export async function listPartnerCommissions(userId: string) {
  const summary = await getPartnerSummary(userId);
  return summary.commissions;
}

export async function recordCommission(input: {
  partnerId: string;
  orderId?: string;
  amount: number;
  currency: string;
  rate?: number;
  status?: "pending" | "approved" | "paid" | "reversed";
}) {
  const now = new Date();
  const document = {
    partnerId: input.partnerId,
    orderId: input.orderId ?? null,
    amount: Math.round(input.amount * 100) / 100,
    currency: input.currency.toUpperCase(),
    rate: input.rate ?? null,
    status: input.status ?? "pending",
    createdAt: now,
    updatedAt: now,
  } satisfies Document;
  const result = await getCollection("commissions").then((collection) =>
    collection.insertOne(document),
  );
  return String(result.insertedId);
}
