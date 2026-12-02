import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getRequestUser } from "../../../../lib/server/auth";
import CampaignManager from "./campaign-manager";

export const metadata = { title: "Kampanie reklamowe | Qualitet Market" };
export const instant = false;

export default async function AdvertiserCampaignsPage() {
  await connection();
  const user = await getRequestUser();
  if (!user) redirect("/login?next=%2Fportal%2Fadvertiser%2Fcampaigns");

  return (
    <section className="portal-container portal-section">
      <p className="portal-eyebrow">Panel reklamodawcy</p>
      <h1 className="portal-section-heading">Kampanie</h1>
      <p className="portal-section-copy">
        Twórz kampanie, ustalaj budżety i promuj produkty, sklepy oraz firmy w
        ekosystemie Qualitet.
      </p>
      <CampaignManager />
      <Link
        className="portal-button portal-button-secondary mt-8"
        href="/portal/advertiser/analytics"
      >
        Przejdź do analityki
      </Link>
    </section>
  );
}
