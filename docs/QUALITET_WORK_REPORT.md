# Raport Qualitet — 2026-12-04

PR #11, feature/qualitet-dual-apps. Bez wdrożenia.

- Market: publiczna strona firmowa, katalog i kontakt.
- Shop: publiczny katalog, koszyk w pamięci, API kontaktu i danych firmy. Brak checkout i trwałego koszyka.
- CRM: zapis contact_inquiries, brak chronionego panelu obsługi.
- OWNER: aliasy lokalne, TOTP i ochrona przed ponownym użyciem kodu.
- OIDC: dwa klienty, PKCE, state, nonce, weryfikacja RS256, przypięty subject, lokalne unieważnianie sesji. Dodano jawny przełącznik QUALITET_OIDC_ENABLED oraz obsługę pojedynczej audience w tablicy i kontrolę azp.
- Keycloak: Docker Compose, PostgreSQL, wyłączony OWNER, alternatywny username i główny email, konfiguracja MFA, kodów awaryjnych i SMTP.
- Kontrola statyczna realm: 8/8 sprawdzeń logicznych w narzędziu JavaScript. Nie uruchomiono test_realm.py, kontenerów, kompilacji ani testów integracyjnych.
- Blokery: import realm i pierwsze enrollment MFA, rzeczywiste SMTP i weryfikacja skrzynki odzyskiwania, globalne wylogowanie, audyt wszystkich ścieżek autoryzacji, testy aplikacji. Brak potwierdzenia bezpieczeństwa produkcyjnego.
- Cloudflare: aliasy pocztowe planowane, nieaktywowane. Render i DNS bez zmian. PR nie scalony.
