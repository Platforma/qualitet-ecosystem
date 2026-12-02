"use client";

import { useEffect, useState } from "react";

type Analytics = {
  totals: {
    campaigns: number;
    byStatus: Record<string, number>;
    budgetTotal: number;
    budgetActive: number;
  };
  targets: Record<string, number>;
  timeline: { date: string; created: number }[];
};

const targetLabels: Record<string, string> = {
  product: "Produkty",
  store: "Sklepy",
  company: "Firmy",
  none: "Bez wskazania",
};

export default function AdvertiserOverview() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/advertiser/analytics", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as Analytics & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Nie udało się pobrać analityki.");
        if (active) setData(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Błąd odczytu.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <p className="portal-form-message mt-8" role="alert">{error}</p>;
  }
  if (!data) {
    return <p className="portal-notice mt-8">Wczytywanie wyników…</p>;
  }

  const peak = Math.max(1, ...data.timeline.map((day) => day.created));

  return (
    <div className="mt-8 grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Kampanie", data.totals.campaigns],
          ["Aktywne", data.totals.byStatus.active ?? 0],
          ["Budżet łączny", `${data.totals.budgetTotal.toLocaleString("pl-PL")} PLN`],
          ["Budżet aktywny", `${data.totals.budgetActive.toLocaleString("pl-PL")} PLN`],
        ].map(([label, value]) => (
          <article className="portal-card" key={label}>
            <p className="portal-eyebrow">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Promowane obiekty</h2>
        <ul className="mt-4 grid gap-2 text-sm">
          {Object.entries(data.targets).map(([key, value]) => (
            <li className="flex items-center justify-between gap-3" key={key}>
              <span>{targetLabels[key] ?? key}</span>
              <span className="font-semibold">{value}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Nowe kampanie — 30 dni</h2>
        <div className="mt-5 flex h-28 items-end gap-1" role="img" aria-label="Nowe kampanie w ostatnich 30 dniach">
          {data.timeline.map((day) => (
            <div
              className="flex-1 rounded-t bg-[var(--portal-green)]"
              key={day.date}
              style={{ height: `${Math.max(4, (day.created / peak) * 100)}%`, opacity: day.created ? 1 : 0.2 }}
              title={`${day.date}: ${day.created}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
