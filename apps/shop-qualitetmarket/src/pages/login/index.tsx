import { useEffect, useState, type FormEvent } from "react";
import type { GetServerSideProps } from "next";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";

type LoginPageProps = { next: string; verifyToken: string };
type LoginResponse = {
  error?: string;
  verified?: boolean;
  verificationSent?: boolean;
};

function safeNext(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate?.startsWith("/") && !candidate.startsWith("//")
    ? candidate
    : "/dashboard";
}

export const getServerSideProps: GetServerSideProps<LoginPageProps> = async (
  context,
) => {
  const token = context.query.verify;
  return {
    props: {
      next: safeNext(context.query.next),
      verifyToken: typeof token === "string" ? token : "",
    },
  };
};

export default function ShopLoginPage({ next, verifyToken }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!verifyToken) {
      return;
    }
    let active = true;
    setBusy(true);
    fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify", token: verifyToken }),
    })
      .then(async (response) => {
        const result = (await response.json()) as LoginResponse;
        if (!response.ok) {
          throw new Error(result.error ?? "Nie udało się potwierdzić e-maila.");
        }
        if (active) {
          setNotice("Adres e-mail potwierdzony. Możesz się teraz zalogować.");
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Nie udało się potwierdzić e-maila.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setBusy(false);
        }
      });
    return () => {
      active = false;
    };
  }, [verifyToken]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const form = new FormData(event.currentTarget);
      const currentEmail = String(form.get("email") ?? "").trim();
      setEmail(currentEmail);
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email: currentEmail,
          ...(mode === "register"
            ? {
                companyName: form.get("companyName"),
                password: form.get("password"),
              }
            : { password: form.get("password") }),
        }),
      });
      const result = (await response.json()) as LoginResponse;
      if (!response.ok) {
        throw new Error(result.error ?? "Nie udało się zalogować.");
      }

      if (mode === "register") {
        setNotice("Wysłaliśmy link weryfikacyjny. Potwierdź adres e-mail, aby zalogować się.");
      } else {
        window.location.assign(next);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Nie udało się zalogować.",
      );
      setBusy(false);
    }
  }

  async function resendVerification() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend", email }),
      });
      const result = (await response.json()) as LoginResponse;
      if (!response.ok) {
        throw new Error(result.error ?? "Nie udało się wysłać wiadomości.");
      }
      setNotice("Wysłaliśmy nowy link weryfikacyjny.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Nie udało się wysłać wiadomości.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shop-login-page">
      <Head><title>QUALITET ONE | Logowanie</title></Head>
      <section className="shop-login-card qualitet-login">
        <div className="shop-brand">
          <Image src="/qualitet-one.svg" alt="Pieczęć Q.M" width={76} height={76} priority />
          <span>
            <strong>QUALITET</strong>
            <small>ONE · SHOP</small>
          </span>
        </div>
        <h1>{mode === "login" ? "Witaj w QUALITET" : "Konto firmowe"}</h1>
        <p>
          {mode === "login"
            ? "Zaloguj się do panelu zarządzania sklepem."
            : "Załóż konto firmy. Weryfikacja adresu e-mail jest wymagana."}
        </p>
        <form className="shop-form" onSubmit={submit}>
          {mode === "register" && (
            <label className="field">
              <span>Nazwa firmy</span>
              <input
                autoComplete="organization"
                maxLength={200}
                name="companyName"
                required
              />
            </label>
          )}
          <label className="field">
            <span>E-mail</span>
            <input
              autoComplete="username"
              maxLength={254}
              name="email"
              onChange={(event) => setEmail(event.currentTarget.value)}
              required
              type="email"
            />
          </label>
          <label className="field">
            <span>Hasło</span>
            <input
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              maxLength={256}
              minLength={mode === "register" ? 12 : 1}
              name="password"
              required
              type="password"
            />
          </label>
          {notice && <p className="notice" role="status">{notice}</p>}
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <button className="button button-primary" disabled={busy} type="submit">
            {busy
              ? "Chwila…"
              : mode === "login"
                ? "Zaloguj się"
                : "Utwórz konto firmy"}
          </button>
        </form>
        {mode === "register" && email && (
          <button
            className="button button-secondary"
            disabled={busy}
            onClick={resendVerification}
            type="button"
          >
            Wyślij ponownie link weryfikacyjny
          </button>
        )}
        <button
          className="button button-secondary"
          disabled={busy}
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
            setNotice("");
          }}
          type="button"
        >
          {mode === "login" ? "Załóż konto firmy" : "Mam już konto"}
        </button>
        <aside className="qualitet-login-info"><strong>Jedna platforma. Wiele możliwości.</strong><p>🛍️ Sklepy i produkty · 🤝 Współpraca · 📣 Reklama</p><p>Dołącz do społeczności QUALITET i rozwijaj swój biznes.</p><a href="mailto:kontakt@qualitet-market.com?subject=Reklama">Zapytaj o reklamę i współpracę</a></aside><footer className="qualitet-login-footer"><p>Coś się kończy, coś się zaczyna.</p><Link href="/">Wróć do sklepu</Link> · <a href="mailto:kontakt@qualitet-market.com">Kontakt</a><nav aria-label="Informacje prawne">{["RODO","Prywatność","Cookies","Regulamin"].map(t=><a key={t} href={"mailto:kontakt@qualitet-market.com?subject="+encodeURIComponent(t)}>{t} — zapytaj</a>)}</nav><small>Dokumenty prawne w przygotowaniu.</small></footer>
      </section>
      <style jsx>{`
        .shop-login-page{background:radial-gradient(ellipse at top,#304365,#101b32 65%);min-height:100vh;padding:24px;display:grid;place-items:center}
        .qualitet-login{width:min(100%,460px);background:#14243c;color:#f8fafc;border:1px solid #b68b42;border-radius:24px;padding:clamp(20px,5vw,36px);box-shadow:0 20px 70px #0006}
        .qualitet-login :global(.shop-brand){color:#f4d17c;display:flex;align-items:center;gap:14px}.qualitet-login :global(.shop-brand small){color:#eac66a}.qualitet-login :global(p){color:#dbe4f2}.qualitet-login :global(input){background:#f8fafc;color:#101b32;border:1px solid #aebbd0;border-radius:10px}.qualitet-login :global(.field){color:#f8fafc}.qualitet-login :global(.button-primary){background:#eac66a;color:#101b32;border-color:#eac66a}.qualitet-login :global(.button-secondary){background:transparent;color:#f4d17c;border:1px solid #b68b42}.qualitet-login :global(.notice){color:#101b32;background:#f8fafc}.qualitet-login-info{margin-top:20px;padding:16px;border:1px solid #b68b4266;border-radius:14px;background:#192a45}.qualitet-login-info strong,.qualitet-login-info a{color:#f4d17c}.qualitet-login-footer nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;margin:12px 0}.qualitet-login-footer{margin-top:24px;border-top:1px solid #b68b4266;padding-top:12px;text-align:center;font-size:14px}.qualitet-login-footer :global(a){color:#f4d17c}
      `}</style>
    </main>
  );
}
