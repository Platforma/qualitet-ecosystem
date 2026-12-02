"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { PartnerSummary } from "../../../../lib/server/partner";

const statusLabels: Record<string, string> = {
  pending: "Oczekuje",
  approved: "Zatwierdzona",
  paid: "Wypłacona",
  reversed: "Anulowana",
  processing: "W realizacji",
  rejected: "Odrzucona",
};

export default function PartnerPanel() {
  const [data, setData] = useState<PartnerSummary | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/partner/summary", { cache: "no-store" });
    const result = (await response.json()) as PartnerSummary & { error?: string };
    if (!response.ok) throw new Error(result.error ?? "Nie udało się pobrać danych partnera.");
    setData(result);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/partner/summary", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as PartnerSummary & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Nie udało się pobrać danych partnera.");
        if (active) setData(result);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Błąd odczytu.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function join() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/partner/join", { method: "POST" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Nie udało się dołączyć do programu.");
      await load();
      setMessage("Konto partnera utworzone. Kod polecający jest gotowy do użycia.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udało się dołączyć do programu.");
    } finally {
      setSaving(false);
    }
  }

  async function copyLink() {
    if (!data?.referralLink) return;
    try {
      await navigator.clipboard.writeText(data.referralLink);
      setMessage("Link afiliacyjny skopiowany.");
    } catch {
      setMessage(data.referralLink);
    }
  }

  async function requestPayout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/partner/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(form.get("amount")),
          currency: form.get("currency"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Nie udało się zlecić wypłaty.");
      formElement.reset();
      await load();
      setMessage("Wniosek o wypłatę został zapisany.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udało się zlecić wypłaty.");
    } finally {
      setSaving(false);
    }
  }

  if (!data) {
    return (
      <p className="portal-notice mt-8">
        {message || "Wczytywanie panelu partnera…"}
      </p>
    );
  }

  if (!data.partner) {
    return (
      <div className="portal-card mt-8">
        <h2 className="portal-card-title">Program partnerski</h2>
        <p className="portal-card-copy mt-2">
          Dołącz do programu, aby otrzymać link afiliacyjny, kod polecający i
          dostęp do historii prowizji oraz wypłat.
        </p>
        <button
          className="portal-button portal-button-primary mt-5"
          disabled={saving}
          onClick={() => void join()}
          type="button"
        >
          {saving ? "Tworzenie konta…" : "Dołącz do programu"}
        </button>
        {message && <p className="portal-form-message mt-4">{message}</p>}
      </div>
    );
  }

  const balance = data.balances[0] ?? { currency: "PLN", available: 0, paid: 0 };

  return (
    <div className="mt-8 grid gap-6">
      {message && (
        <p className="portal-form-message portal-form-message-success" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="portal-card">
          <p className="portal-eyebrow">Status partnera</p>
          <p className="mt-3 text-2xl font-semibold">
            {statusLabels[data.partner.status] ?? data.partner.status}
          </p>
        </article>
        <article className="portal-card">
          <p className="portal-eyebrow">Dostępne saldo</p>
          <p className="mt-3 text-2xl font-semibold">
            {balance.available.toLocaleString("pl-PL")} {balance.currency}
          </p>
        </article>
        <article className="portal-card">
          <p className="portal-eyebrow">Wypłacone</p>
          <p className="mt-3 text-2xl font-semibold">
            {balance.paid.toLocaleString("pl-PL")} {balance.currency}
          </p>
        </article>
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Link afiliacyjny i kod polecający</h2>
        <p className="portal-card-copy mt-2">
          Kod: <strong>{data.partner.referralCode || "—"}</strong>
        </p>
        {data.referralLink && (
          <>
            <p className="mt-3 break-all text-sm">{data.referralLink}</p>
            <button
              className="portal-button portal-button-secondary mt-4"
              onClick={() => void copyLink()}
              type="button"
            >
              Kopiuj link
            </button>
          </>
        )}
        {data.partner.status !== "active" && (
          <p className="portal-notice mt-4">
            Konto partnera oczekuje na aktywację przez właściciela platformy.
            Prowizje mogą być naliczane, a wypłaty zostaną odblokowane po aktywacji.
          </p>
        )}
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Historia prowizji</h2>
        {data.commissions.length === 0 ? (
          <p className="portal-card-copy mt-3">Brak prowizji. Pojawią się po pierwszej sprzedaży z Twoim kodem.</p>
        ) : (
          <ul className="mt-4 grid gap-2 text-sm">
            {data.commissions.map((commission) => (
              <li className="flex flex-wrap items-center justify-between gap-2" key={commission.id}>
                <span>
                  {commission.amount.toLocaleString("pl-PL")} {commission.currency}
                  {commission.orderId ? ` · zamówienie ${commission.orderId}` : ""}
                </span>
                <span className="text-[var(--portal-muted)]">
                  {statusLabels[commission.status] ?? commission.status} ·{" "}
                  {new Date(commission.createdAt).toLocaleDateString("pl-PL")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Wypłaty</h2>
        {data.partner.status === "active" ? (
          <form className="portal-form mt-4" onSubmit={requestPayout}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                Kwota
                <input name="amount" type="number" min="0.01" step="0.01" max={balance.available} required />
              </label>
              <label>
                Waluta
                <select name="currency" defaultValue={balance.currency}>
                  {data.balances.map((entry) => (
                    <option key={entry.currency} value={entry.currency}>{entry.currency}</option>
                  ))}
                </select>
              </label>
            </div>
            <button className="portal-button portal-button-primary" disabled={saving} type="submit">
              Zleć wypłatę
            </button>
          </form>
        ) : (
          <p className="portal-card-copy mt-3">Wypłaty są dostępne po aktywacji konta partnera.</p>
        )}
        {data.payouts.length > 0 && (
          <ul className="mt-5 grid gap-2 text-sm">
            {data.payouts.map((payout) => (
              <li className="flex flex-wrap items-center justify-between gap-2" key={payout.id}>
                <span>
                  {payout.amount.toLocaleString("pl-PL")} {payout.currency}
                </span>
                <span className="text-[var(--portal-muted)]">
                  {statusLabels[payout.status] ?? payout.status} ·{" "}
                  {new Date(payout.requestedAt).toLocaleDateString("pl-PL")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="portal-card">
        <h2 className="portal-card-title">Ranking partnerów</h2>
        {data.ranking.top.length === 0 ? (
          <p className="portal-card-copy mt-3">Brak danych rankingowych.</p>
        ) : (
          <ol className="mt-4 grid gap-2 text-sm">
            {data.ranking.top.map((row) => (
              <li className="flex items-center justify-between gap-2" key={row.position}>
                <span className={row.isCurrent ? "font-semibold" : undefined}>
                  {row.position}. {row.isCurrent ? "Ty" : `Partner #${row.position}`}
                </span>
                <span>{row.total.toLocaleString("pl-PL")}</span>
              </li>
            ))}
          </ol>
        )}
        {data.ranking.position && (
          <p className="mt-3 text-sm text-[var(--portal-muted)]">
            Twoja pozycja: {data.ranking.position} z {data.ranking.totalPartners}.
          </p>
        )}
      </div>
    </div>
  );
}
