import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/server/auth";
import { readJsonBody } from "../../../../lib/server/request";
import {
  createSubscriptionCheckout,
  isStripeConfigured,
} from "../../../../lib/server/stripe";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeUrl(value: unknown, fallback: string) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : fallback;
  } catch {
    return fallback;
  }
}

export async function GET() {
  return NextResponse.json(
    { configured: isStripeConfigured() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;

  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Płatności Stripe nie są skonfigurowane. Dodaj STRIPE_SECRET_KEY w sekretach aplikacji.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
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

  const priceId = parsed.body.priceId;
  if (typeof priceId !== "string" || !/^price_[A-Za-z0-9]+$/.test(priceId)) {
    return NextResponse.json(
      { error: "Podaj prawidłowy identyfikator ceny Stripe (price_...)." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const origin = new URL(request.url).origin;
  try {
    const session = await createSubscriptionCheckout({
      priceId,
      userId: auth.user._id,
      email: auth.user.email,
      successUrl: safeUrl(parsed.body.successUrl, `${origin}/portal?checkout=success`),
      cancelUrl: safeUrl(parsed.body.cancelUrl, `${origin}/portal?checkout=cancel`),
    });
    return NextResponse.json(session, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Nie udało się utworzyć sesji płatności.",
      },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
