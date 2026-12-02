import { NextResponse } from "next/server";
import { hasRole, requireUser } from "../../../../lib/server/auth";
import { getTrendCenter } from "../../../../lib/server/trends";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  if (!hasRole(auth.user, ["owner"])) {
    return NextResponse.json(
      { error: "Wymagane są uprawnienia właściciela." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const trends = await getTrendCenter();
  return NextResponse.json(trends, {
    headers: { "Cache-Control": "no-store" },
  });
}
