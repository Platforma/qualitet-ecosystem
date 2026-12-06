"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, otp }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Nie udało się zalogować.";
        throw new Error(message);
      }

      const next = new URLSearchParams(window.location.search).get("next");
      window.location.assign(
        next?.startsWith("/") && !next.startsWith("//") ? next : "/",
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError instanceof TypeError
            ? "Nie można połączyć się z serwerem logowania. Sprawdź połączenie i spróbuj ponownie."
            : requestError.message
          : "Nie udało się zalogować.",
      );
      setLoading(false);
    }
  }

  return (
    <form className="mt-7 min-w-0 space-y-5" onSubmit={submit}>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[#F9FAFB]">
          E-mail
        </span>
        <input
          aria-invalid={Boolean(error)}
          autoComplete="username"
          className="w-full min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-3.5 text-base text-white outline-none placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-500/20"
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="np. owner@twoja-domena.pl"
          required
          type="email"
          value={email}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[#F9FAFB]">
          Hasło
        </span>
        <input
          aria-invalid={Boolean(error)}
          autoComplete="current-password"
          className="w-full min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-3.5 text-base text-white outline-none placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-500/20"
          maxLength={256}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Wpisz hasło do swojego konta"
          required
          type="password"
          value={password}
        />
      </label>
      <label className="block text-white">Kod 2FA (jeśli wymagany)<input className="block w-full rounded-lg border p-3 text-white bg-[#0F172A]" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={event => setOtp(event.target.value)} /></label>
      <button type="button" onClick={() => window.location.assign("/api/auth/oidc/start")} className="block text-white underline">Zaloguj przez QUALITET ID</button>
      {error && (
        <p
          className="whitespace-pre-line wrap-break-word rounded-lg border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm font-medium leading-6 text-rose-900"
          role="alert"
          aria-live="assertive"
        >
          {error}
        </p>
      )}
      <button
        className="w-full rounded-lg bg-[#4F46E5] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#4338CA] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-wait disabled:opacity-60"
        disabled={loading}
        type="submit"
      >
        {loading ? "Logowanie…" : "Zaloguj"}
      </button>
    </form>
  );
}
