# Ecosystem routing and security

## Routing inventory (DNS checked 2026-12-11)
- qualitet-market.com and www: Market; www CNAME qualitet-market.onrender.com.
- shop-qualitetmarket.org and www: Shop; www CNAME qualitet-shop-builder.onrender.com.
- tv.qualitet-market.com: existing Sites CNAME; preserve verification records.
- Proposed only: owner, ai, partner, ads, api, id under qualitet-market.com. Verify hosting custom domain ownership and TLS before DNS changes. Finance and local studio remain private.
- Preserve Zoho MX and verification records. Verify SPF and DKIM in Zoho; neither was found in current DNS inventory. Do not invent DKIM keys or replace mail routing.

## Integration contract
Use OIDC authorization code with PKCE, exact redirect allowlists, state and nonce; separate host-only secure cookies across domains, server-side role and tenant checks. Never share cookies across unrelated domains. Owner MFA, session revocation, rate limits and audit events. Use authorized supplier catalogs and tenant-scoped orders; verify Stripe webhook signatures and idempotency. Restrict CORS to explicit origins. Local AI must not expose unauthenticated ports publicly.

## Repository and release controls
Repository currently public: never commit private business plans, customer data, credentials, .env files or private media. Rotate any previously exposed credentials. Proposed branch rules for main/master: require PR, passing checks, review, block force pushes/deletion, restrict deployment permissions. Verify actual rules in GitHub settings. Work only on integration/qualitet-unified until approved. Keep backups. Audit dependencies and secret history; pin trusted actions; use minimal workflow permissions. No production deployment or paid services from integration branch.

## Release gates
Verify Render service-to-branch mapping, custom domains, HTTPS, login and logout across both domains, tenant isolation, catalog/order flow, webhook sandbox, mail delivery and rollback. Confirm actual integration tests, not only build. Keep production DNS unchanged until gates pass. Public documentation contains no private commercial strategy. This document is a plan, not proof of completed security controls.
