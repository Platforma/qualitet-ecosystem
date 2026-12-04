# Plan Render / Cloudflare — bez wdrożenia

Existing services use main; feature branch is untested. Do not change their branch or root automatically. The existing qualitet-ecosystem service runs Henryk, NOT the corporate landing. Create a separate static site for apps/qualitet-market (publish directory that folder, no build) after approval; use its actual assigned Render hostname. Do not point the corporate domain to the admin app.

| Host | Target | Action |
|---|---|---|
| qualitet-market.com | future corporate static site | preserve existing A until site ready; use Render-provided apex target |
| www.qualitet-market.com | future corporate static site | replace old qualitet-market.onrender.com only after domain verification |
| shop-qualitetmarket.org | qualitet-shop-builder.onrender.com | add domain in Render, then apex CNAME flattening or Render-provided A |
| www.shop-qualitetmarket.org | qualitet-shop-builder.onrender.com | add CNAME after Render registration |
| admin.qualitet-market.com | qualitet-henryk-command-center.onrender.com | add CNAME after verification |
| api.qualitet-market.com | qualitet-ai-backend.onrender.com | hold until public API/auth audit |
| id.qualitet-market.com | actual new Keycloak hostname | hold until service and tests ready |

Initially DNS only; verify TLS and application responses before optional proxy. Preserve all Zoho MX (10 mx.zoho.eu, 20 mx2.zoho.eu, 50 mx3.zoho.eu), Zoho verification, Google TXT and DMARC. Obtain exact SPF/DKIM values from Zoho admin; no guessed records. Shop zone is empty; verify domain in Zoho before adding provider-supplied MX/TXT. Do not enable competing email routing.

Keycloak template infra/qualitet-id/render.blueprint.example.yaml is NOT the active root render.yaml. Proposed paid standard web and basic_256mb database require approval and current pricing/size validation. Use internal database hostname in KC_DB_URL=jdbc:postgresql://HOST:5432/DBNAME; secrets via dashboard. Verify proxy header trust, image availability, realm import, health endpoint, SMTP connectivity (Zoho authenticated submission), MFA and recovery, OIDC callbacks, logout and builds before enabling. Do not expose management port. No account activation or resource creation. Existing services remain untouched.
