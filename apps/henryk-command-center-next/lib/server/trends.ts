import type { Document } from "mongodb";
import { getCollection } from "./database";

export type TrendRow = {
  id: string;
  label: string;
  value: number;
  detail: string | null;
};

export type TrendCenter = {
  checkedAt: string;
  global: {
    products30: number;
    companies30: number;
    categories30: number;
    orders30: number;
    productsGrowth: number | null;
    companiesGrowth: number | null;
  };
  fastestGrowingProducts: TrendRow[];
  topCompanies: TrendRow[];
  categoryTrends: TrendRow[];
  localTrends: TrendRow[];
  mostSearched: TrendRow[];
};

const paidOrderStatuses = ["paid", "processing", "fulfilled"];

function daysAgo(days: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

function growth(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function asDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function countBetween(documents: Document[], from: Date, to: Date) {
  return documents.filter((document) => {
    const created = asDate(document.createdAt);
    return created !== null && created >= from && created < to;
  }).length;
}

export async function getTrendCenter(): Promise<TrendCenter> {
  const since30 = daysAgo(30);
  const since60 = daysAgo(60);
  const now = new Date();

  const [products, companies, categories, orders, searchRows] = await Promise.all([
    getCollection("products")
      .then((collection) =>
        collection
          .find(
            { archivedAt: { $exists: false } },
            { projection: { name: 1, createdAt: 1, supplierCompanyId: 1 } },
          )
          .sort({ createdAt: -1 })
          .limit(2_000)
          .toArray(),
      )
      .catch(() => []),
    getCollection("companies")
      .then((collection) =>
        collection
          .find(
            {},
            {
              projection: {
                name: 1,
                country: 1,
                createdAt: 1,
                productsCount: 1,
                salesCount: 1,
              },
            },
          )
          .limit(2_000)
          .toArray(),
      )
      .catch(() => []),
    getCollection("categories")
      .then((collection) =>
        collection
          .find({}, { projection: { name: 1, parentId: 1, createdAt: 1 } })
          .sort({ createdAt: -1 })
          .limit(1_000)
          .toArray(),
      )
      .catch(() => []),
    getCollection("orders")
      .then((collection) =>
        collection
          .find(
            {
              createdAt: { $gte: since60 },
              status: { $in: paidOrderStatuses },
            },
            { projection: { items: 1, createdAt: 1 } },
          )
          .limit(5_000)
          .toArray(),
      )
      .catch(() => []),
    getCollection("search_events")
      .then((collection) =>
        collection
          .aggregate<{ _id: string; count: number }>([
            { $match: { createdAt: { $gte: since30 } } },
            { $group: { _id: "$query", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
          ])
          .toArray(),
      )
      .catch(() => []),
  ]);

  const products30 = countBetween(products, since30, now);
  const productsPrev30 = countBetween(products, since60, since30);
  const companies30 = countBetween(companies, since30, now);
  const companiesPrev30 = countBetween(companies, since60, since30);
  const categories30 = countBetween(categories, since30, now);
  const orders30 = orders.filter((order) => {
    const created = asDate(order.createdAt);
    return created !== null && created >= since30;
  }).length;

  const productNames = new Map(
    products.map((product) => [
      String(product._id),
      typeof product.name === "string" ? product.name : "Produkt",
    ]),
  );

  const soldNow = new Map<string, number>();
  const soldBefore = new Map<string, number>();
  for (const order of orders) {
    const created = asDate(order.createdAt);
    if (!created || !Array.isArray(order.items)) continue;
    const target = created >= since30 ? soldNow : soldBefore;
    for (const item of order.items) {
      if (typeof item !== "object" || item === null) continue;
      const productId = String((item as { productId?: unknown }).productId ?? "");
      const quantity = Number((item as { quantity?: unknown }).quantity ?? 0);
      if (!productId || !Number.isFinite(quantity) || quantity <= 0) continue;
      target.set(productId, (target.get(productId) ?? 0) + quantity);
    }
  }

  const fastestGrowingProducts: TrendRow[] = [...soldNow]
    .map(([productId, quantity]) => {
      const before = soldBefore.get(productId) ?? 0;
      return {
        id: productId,
        label: productNames.get(productId) ?? "Produkt",
        value: quantity,
        detail: growth(quantity, before) === null ? null : `${growth(quantity, before)}%`,
      };
    })
    .sort((left, right) => right.value - left.value)
    .slice(0, 10);

  const topCompanies: TrendRow[] = [...companies]
    .sort((left, right) => {
      const leftScore =
        (typeof left.salesCount === "number" ? left.salesCount : 0) * 10 +
        (typeof left.productsCount === "number" ? left.productsCount : 0);
      const rightScore =
        (typeof right.salesCount === "number" ? right.salesCount : 0) * 10 +
        (typeof right.productsCount === "number" ? right.productsCount : 0);
      return rightScore - leftScore;
    })
    .slice(0, 10)
    .map((company) => ({
      id: String(company._id),
      label: typeof company.name === "string" ? company.name : "Firma",
      value:
        (typeof company.salesCount === "number" ? company.salesCount : 0) +
        (typeof company.productsCount === "number" ? company.productsCount : 0),
      detail: `${typeof company.productsCount === "number" ? company.productsCount : 0} produktów · ${
        typeof company.salesCount === "number" ? company.salesCount : 0
      } sprzedaży`,
    }));

  const categoryTrends: TrendRow[] = categories
    .filter((category) => {
      const created = asDate(category.createdAt);
      return created !== null && created >= since30;
    })
    .slice(0, 10)
    .map((category) => ({
      id: String(category._id),
      label: typeof category.name === "string" ? category.name : "Kategoria",
      value: 1,
      detail: typeof category.parentId === "string" ? "podkategoria" : "kategoria główna",
    }));

  const countryStats = new Map<string, { total: number; recent: number }>();
  for (const company of companies) {
    const country =
      typeof company.country === "string" && company.country.trim()
        ? company.country.trim().toUpperCase()
        : "PL";
    const entry = countryStats.get(country) ?? { total: 0, recent: 0 };
    entry.total += 1;
    const created = asDate(company.createdAt);
    if (created !== null && created >= since30) entry.recent += 1;
    countryStats.set(country, entry);
  }
  const localTrends: TrendRow[] = [...countryStats]
    .sort((left, right) => right[1].total - left[1].total)
    .slice(0, 10)
    .map(([country, stats]) => ({
      id: country,
      label: country,
      value: stats.total,
      detail: `+${stats.recent} w 30 dni`,
    }));

  return {
    checkedAt: new Date().toISOString(),
    global: {
      products30,
      companies30,
      categories30,
      orders30,
      productsGrowth: growth(products30, productsPrev30),
      companiesGrowth: growth(companies30, companiesPrev30),
    },
    fastestGrowingProducts,
    topCompanies,
    categoryTrends,
    localTrends,
    mostSearched: searchRows.map((row) => ({
      id: String(row._id),
      label: String(row._id),
      value: row.count,
      detail: null,
    })),
  };
}
