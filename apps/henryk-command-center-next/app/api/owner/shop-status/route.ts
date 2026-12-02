import { NextResponse } from "next/server";
import { hasRole, requireUser } from "../../../../lib/server/auth";
import { getCollection } from "../../../../lib/server/database";

async function count(collectionName: string, filter: Record<string, unknown> = {}) {
  return getCollection(collectionName).then((collection) =>
    collection.countDocuments(filter),
  );
}

async function sum(collectionName: string, filter: Record<string, unknown>, field: string) {
  const rows = await getCollection(collectionName).then((collection) =>
    collection
      .aggregate<{ total: number }>([
        { $match: filter },
        { $group: { _id: null, total: { $sum: `$${field}` } } },
      ])
      .toArray(),
  );
  return rows[0]?.total ?? 0;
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

  const [
    storesTotal,
    storesActive,
    productsTotal,
    productsActive,
    productsDraft,
    companiesTotal,
    companiesActive,
    companiesPending,
    ordersTotal,
    ordersPaid,
    paymentsSucceeded,
    paymentsAmount,
    subscriptionsActive,
    cartsActive,
  ] = await Promise.all([
    count("stores"),
    count("stores", { status: "active" }),
    count("products"),
    count("products", { status: "active" }),
    count("products", { status: "draft" }),
    count("companies"),
    count("companies", { status: "active" }),
    count("companies", { status: "pending" }),
    count("orders"),
    count("orders", { status: { $in: ["paid", "processing", "fulfilled"] } }),
    count("payments", { status: "succeeded" }),
    sum("payments", { status: "succeeded" }, "amount"),
    count("subscriptions", { status: "active" }),
    count("carts", { status: "active" }),
  ]);

  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  const aiConfigured = Boolean(
    process.env.AI_BACKEND_URL?.trim() && process.env.AI_API_TOKEN?.trim(),
  );

  return NextResponse.json(
    {
      checkedAt: new Date().toISOString(),
      stores: { total: storesTotal, active: storesActive },
      products: {
        total: productsTotal,
        active: productsActive,
        draft: productsDraft,
      },
      companies: {
        total: companiesTotal,
        active: companiesActive,
        pending: companiesPending,
      },
      orders: { total: ordersTotal, paid: ordersPaid },
      payments: {
        succeeded: paymentsSucceeded,
        amount: Math.round(paymentsAmount * 100) / 100,
      },
      subscriptions: { active: subscriptionsActive },
      carts: { active: cartsActive },
      readiness: {
        hasStores: storesTotal > 0,
        hasPublishedProducts: productsActive > 0,
        stripeConfigured,
        aiConfigured,
        marketplaceLive: productsActive > 0 && companiesActive > 0,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
