# Integracja domen Qualitet

- qualitet-market.com: apps/qualitet-market (statyczny portal).
- shop-qualitetmarket.org: apps/shop-qualitetmarket (Next.js).
- Panel sklepu pozostaje pod /dashboard.

## Plan adresów (nieaktywne, nie publikować przed weryfikacją)

qualitet-market.com: biuro, kontakt, admin, partnerzy, dostawcy, marketing, support, faktury.
shop-qualitetmarket.org: kontakt, zamowienia, reklamacje, zwroty.

Wymagane: potwierdzony adres docelowy Cloudflare Email Routing, konfiguracja reguł i test odbioru. Routing przychodzący nie zapewnia wysyłania SMTP.

## Przed wdrożeniem

Sprawdzić dane przedsiębiorcy, DNS, certyfikaty, testy aplikacji, publiczny katalog i proces zakupowy, regulamin oraz politykę prywatności. Nie zmieniać DNS ani Render bez zatwierdzenia. Dane firmowe obecnie są wpisane w obu stronach; przyszła wspólna konfiguracja wymaga mechanizmu budowania statycznej strony.
