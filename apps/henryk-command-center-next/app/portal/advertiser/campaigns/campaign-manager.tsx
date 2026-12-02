"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { AdvertiserCampaignView } from "../../../../lib/models/advertiser-campaign";

type CampaignsResponse = { campaigns?: AdvertiserCampaignView[]; error?: string };
type CampaignResponse = { campaign?: AdvertiserCampaignView; error?: string };

const statusLabels: Record<string, string> = {
  draft: "Szkic",
  active: "Aktywna",
  paused: "Wstrzymana",
  completed: "Zakończona",
};

const targetLabels: Record<string, string> = {
  product: "Produkt",
  store: "Sklep",
  company: "Firma",
};

export default function CampaignManager() {
  const [campaigns, setCampaigns] = useState<AdvertiserCampaignView[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/advertiser/campaigns", { cache: "no-store" });
    const result = (await response.json()) as CampaignsResponse;
    if (!response.ok) throw new Error(result.error ?? "Nie udało się pobrać kampanii.");
    setCampaigns(result.campaigns ?? []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/advertiser/campaigns", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as CampaignsResponse;
        if (!response.ok) throw new Error(result.error ?? "Nie udało się pobrać kampanii.");
        if (active) setCampaigns(result.campaigns ?? []);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Błąd odczytu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function createCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const targetType = String(form.get("targetType") ?? "");
    const targetId = String(form.get("targetId") ?? "").trim();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/advertiser/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          budget: Number(form.get("budget") ?? 0),
          currency: form.get("currency"),
          ...(targetType ? { targetType, targetId: targetId || null } : {}),
        }),
      });
      const result = (await response.json()) as CampaignResponse;
      if (!response.ok) throw new Error(result.error ?? "Nie udało się utworzyć kampanii.");
      formElement.reset();
      await load();
      setMessage("Kampania została utworzona jako szkic.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udało się utworzyć kampanii.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/advertiser/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = (await response.json()) as CampaignResponse;
      if (!response.ok) throw new Error(result.error ?? "Nie udało się zmienić statusu.");
      await load();
      setMessage(`Status kampanii: ${statusLabels[status] ?? status}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udało się zmienić statusu.");
    } finally {
      setSaving(false);
    }
  }

  async function removeCampaign(id: string) {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/advertiser/campaigns/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error ?? "Nie udało się usunąć kampanii.");
      }
      await load();
      setMessage("Kampania została usunięta.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udało się usunąć kampanii.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid gap-8">
      {message && (
        <p className="portal-form-message portal-form-message-success" role="status">
          {message}
        </p>
      )}

      <div className="portal-card">
        <h2 className="portal-card-title">Nowa kampania</h2>
        <form className="portal-form mt-5" onSubmit={createCampaign}>
          <label>
            Nazwa kampanii
            <input name="name" maxLength={160} minLength={2} placeholder="np. Wiosenna promocja" required />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Budżet
              <input name="budget" type="number" min="0" step="0.01" defaultValue={0} required />
            </label>
            <label>
              Waluta
              <select name="currency" defaultValue="PLN">
                <option value="PLN">PLN</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Promowany obiekt (opcjonalnie)
              <select name="targetType" defaultValue="">
                <option value="">Brak</option>
                <option value="product">Produkt</option>
                <option value="store">Sklep</option>
                <option value="company">Firma</option>
              </select>
            </label>
            <label>
              Identyfikator obiektu
              <input name="targetId" maxLength={120} placeholder="ID produktu, sklepu lub firmy" />
            </label>
          </div>
          <button className="portal-button portal-button-primary" disabled={saving} type="submit">
            {saving ? "Zapisywanie…" : "Utwórz kampanię"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="portal-card-title">Twoje kampanie</h2>
        {loading && <p className="portal-notice mt-4">Wczytywanie kampanii…</p>}
        {!loading && campaigns.length === 0 && (
          <p className="portal-notice mt-4">Nie masz jeszcze kampanii reklamowych.</p>
        )}
        <div className="mt-4 grid gap-4">
          {campaigns.map((campaign) => (
            <article className="portal-card" key={campaign.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="portal-eyebrow">{statusLabels[campaign.status] ?? campaign.status}</p>
                  <h3 className="portal-card-title">{campaign.name}</h3>
                  <p className="portal-card-copy mt-1">
                    Budżet: {campaign.budget.toLocaleString("pl-PL")} {campaign.currency}
                    {campaign.targetType
                      ? ` · ${targetLabels[campaign.targetType] ?? campaign.targetType}${
                          campaign.targetId ? `: ${campaign.targetId}` : ""
                        }`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {campaign.status !== "active" && campaign.status !== "completed" && (
                    <button
                      className="portal-button portal-button-primary"
                      disabled={saving}
                      onClick={() => void updateStatus(campaign.id, "active")}
                      type="button"
                    >
                      Aktywuj
                    </button>
                  )}
                  {campaign.status === "active" && (
                    <button
                      className="portal-button portal-button-secondary"
                      disabled={saving}
                      onClick={() => void updateStatus(campaign.id, "paused")}
                      type="button"
                    >
                      Wstrzymaj
                    </button>
                  )}
                  {campaign.status !== "completed" && (
                    <button
                      className="portal-button portal-button-secondary"
                      disabled={saving}
                      onClick={() => void updateStatus(campaign.id, "completed")}
                      type="button"
                    >
                      Zakończ
                    </button>
                  )}
                  <button
                    className="portal-button portal-button-secondary"
                    disabled={saving}
                    onClick={() => void removeCampaign(campaign.id)}
                    type="button"
                  >
                    Usuń
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
