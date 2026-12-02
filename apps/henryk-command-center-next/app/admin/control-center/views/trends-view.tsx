"use client";

import { useCallback, useEffect, useState } from "react";
import type { TrendCenter, TrendRow } from "../../../../lib/server/trends";

function TrendList({
  title,
  description,
  rows,
  empty,
}: {
  title: string;
  description: string;
  rows: TrendRow[];
  empty: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      ) : (
        <ol className="mt-4 space-y-2">
          {rows.map((row, index) => (
            <li
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2"
              key={`${row.id}-${index}`}
            >
              <span className="min-w-0 truncate text-sm font-medium">
                {index + 1}. {row.label}
              </span>
              <span className="flex shrink-0 items-center gap-3 text-sm">
                {row.detail && <span className="text-slate-500">{row.detail}</span>}
                <span className="font-semibold">{row.value.toLocaleString("pl-PL")}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

export default function TrendsView() {
  const [data, setData] = useState<TrendCenter | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/owner/trends", { cache: "no-store" });
      const result = (await response.json()) as TrendCenter & { error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się odczytać trendów.");
      setData(result);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Błąd odczytu trendów.");
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Trend Center</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Trendy liczone z bieżących danych platformy: sprzedaży, firm,
            kategorii, krajów i wyszukiwań. Puste sekcje oznaczają brak danych —
            trendy pojawiają się wraz z aktywnością marketplace.
          </p>
        </div>
        <button
          className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold"
          onClick={() => void refresh()}
          type="button"
        >
          Odśwież trendy
        </button>
      </header>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900" role="alert">
          {error}
        </p>
      )}
      {!data && !error && (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Liczę trendy…
        </p>
      )}

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Produkty / 30 dni", data.global.products30, data.global.productsGrowth],
              ["Firmy / 30 dni", data.global.companies30, data.global.companiesGrowth],
              ["Kategorie / 30 dni", data.global.categories30, null],
              ["Zamówienia / 30 dni", data.global.orders30, null],
            ].map(([label, value, change]) => (
              <article className="rounded-2xl border border-slate-200 bg-white p-4" key={String(label)}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-semibold">{Number(value).toLocaleString("pl-PL")}</p>
                {change !== null && (
                  <p className={`mt-1 text-sm ${Number(change) >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {Number(change) > 0 ? "+" : ""}
                    {Number(change)}% vs poprzednie 30 dni
                  </p>
                )}
              </article>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <TrendList
              title="Najszybciej rosnące produkty"
              description="Sprzedaż w ostatnich 30 dniach według liczby sztuk."
              rows={data.fastestGrowingProducts}
              empty="Brak sprzedaży w ostatnich 30 dniach."
            />
            <TrendList
              title="Trendy firm"
              description="Firmy z największą liczbą produktów i sprzedaży."
              rows={data.topCompanies}
              empty="Brak firm w bazie."
            />
            <TrendList
              title="Trendy kategorii"
              description="Kategorie dodane w ostatnich 30 dniach."
              rows={data.categoryTrends}
              empty="Brak nowych kategorii w ostatnich 30 dniach."
            />
            <TrendList
              title="Trendy lokalne"
              description="Firmy według kraju, z przyrostem w ostatnich 30 dniach."
              rows={data.localTrends}
              empty="Brak danych o krajach firm."
            />
            <TrendList
              title="Najczęściej wyszukiwane"
              description="Zapytania z ostatnich 30 dni."
              rows={data.mostSearched}
              empty="Brak zarejestrowanych wyszukiwań."
            />
          </div>

          <p className="text-xs text-slate-500">
            Ostatnie przeliczenie: {new Date(data.checkedAt).toLocaleString("pl-PL")}
          </p>
        </>
      )}
    </section>
  );
}
