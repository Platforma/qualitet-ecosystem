# QualitetMarket — ekosystem QUALITET

**Cos sie konczy, cos sie zaczyna.**

Platforma rozwijana przez Henryka Slusarskiego, laczaca handel, wspolprace biznesowa, reklame i narzedzia AI.

## Aplikacje

| Modul | Lokalizacja | Przeznaczenie |
|---|---|---|
| QualitetMarket | apps/qualitet-market | Platforma handlowa i biznesowa |
| QM Quality Shop | apps/shop-qualitetmarket | Sklep, katalog i obsluga zamowien |
| QUALITET TV | apps/qualitet-tv | Multimedia i reklamy |
| HENRYK AI | apps/henryk-command-center-next | Asystent AI i centrum zarzadzania |
| QUALITET Mobile | apps/qualitet-mobile | Wersja mobilna |
| QUALITET OWNER / ID | apps/henryk-command-center-next | Role, sesje, MFA i planowane wspolne logowanie |

## Adresy projektu

- Market: https://qualitet-market.com
- Shop: https://shop-qualitetmarket.org
- Repozytorium: https://github.com/Platforma/qualitet-ecosystem

## Stan prac — 2026-12-13

- Lokalne porty 3080, 3091, 3092 i 3003 odpowiedzialy HTTP 200. Nie jest to dowod pelnej sprawnosci funkcjonalnej.
- OWNER: poprawki formularza TOTP i kontroli OIDC MFA; typecheck i build zakonczone pomyslnie (93 strony), commit f9113d6.
- Shop: osobna galaz fix/shop-public-catalog; funkcje demonstracyjne wymagaja integracji i testow.
- Stripe: konfiguracja testowa i bezpieczna obsluga platnosci pozostaja do potwierdzenia.
- SSO: wymagane potwierdzenie polityki MFA dostawcy tozsamosci; Keycloak nie zostal uruchomiony.

## Uruchomienie lokalne

W katalogu wybranej aplikacji sprawdz package.json oraz wymagane zmienne srodowiskowe. Dla HENRYK AI / OWNER:

```powershell
cd apps/henryk-command-center-next
npm.cmd ci
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Nie umieszczaj hasel, tokenow, sekretow MFA ani kluczy Stripe w repozytorium. Konfiguracje produkcyjna i testowa utrzymuj oddzielnie.

## Plan dalszych prac

- [ ] Testy logowania, rol, sesji i MFA OWNER.
- [ ] Wspolne logowanie QUALITET ID i odzyskiwanie dostepu.
- [ ] Katalog, koszyk, zamowienia i integracje dostawcow.
- [ ] Stripe: testy Checkout, webhookow i subskrypcji.
- [ ] QUALITET TV: integracja reklam i materialow wideo.
- [ ] HENRYK AI: integracja funkcji i testy.
- [ ] Google Play: trzy aplikacje, opisy, grafiki, dane dewelopera i wymagane deklaracje.
- [ ] Potwierdzenie publicznego numeru telefonu i adresu kontaktowego.
- [ ] Google Ads, Analytics, Search Console i Merchant Center.
- [ ] Instalacja zatwierdzonych ikon 3D Market i Shop oraz uporzadkowanie pulpitu.
- [ ] Testy koncowe przed publikacja.

## Bezpieczenstwo i wdrozenia

Zmiany przygotowujemy na osobnych galeziach, z kontrola roznic i testami. Bez automatycznego scalania, wdrazania produkcyjnego lub uruchamiania platnych uslug. Dokumentacja nie stanowi potwierdzenia gotowosci produkcyjnej.

## Dokumentacja

- [Audyt OWNER](docs/OWNER-SECURITY-AUDIT.md)
- [Uwierzytelnianie OWNER](docs/QUALITET_OWNER_AUTH.md)
- [Lista produkcyjna](PRODUCTION_CHECKLIST.md)
- [Lista wdrozen](DEPLOY_CHECKLIST.md)