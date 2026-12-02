import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getRequestUser } from "../../../../lib/server/auth";
import AdvertiserOverview from "../overview";

export const metadata = { title: "Panel reklamodawcy | Qualitet Market" };
export const instant = false;

export default async function AdvertiserDashboardPage() {
  await connection();
  const user = await getRequestUser();
  if (!user) redirect("/login?next=%2Fportal%2Fadvertiser%2Fdashboard");

  return (
    <section className="portal-container portal-section">
      <p className="portal-eyebrow">Panel reklamodawcy</p>
      <h1 className="portal-section-heading">Witaj, {user.name}</h1>
      <p className="portal-section-copy">
        Zarządzaj kampaniami reklamowymi, budżetami i promowanymi obiektami.
      </p>
      <AdvertiserOverview />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="portal-button portal-button-primary" href="/portal/advertiser/campaigns">
          Przejdź do kampanii
        </Link>
        <Link className="portal-button portal-button-secondary" href="/portal/advertiser/analytics">
          Analityka
        </Link>
      </div>
    </section>
  );
}
