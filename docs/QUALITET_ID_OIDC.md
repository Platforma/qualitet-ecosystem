# QUALITET ID — staged integration

Use a maintained OIDC identity provider (e.g. Keycloak) with two confidential clients, exact HTTPS callback URLs, authorization code only, PKCE S256, verified primary email, immutable subject pinning and mandatory MFA. Configure provider enrollment with authenticator QR, recovery codes, verified recovery mailbox, SMTP and password reset. These provider-side features are not provisioned by this repository. Do not enable until verified. Require MFA on every owner authentication and disable weaker recovery routes.

Per app secrets: QUALITET_OIDC_ISSUER (exact issuer, no trailing slash), QUALITET_OIDC_CLIENT_ID, QUALITET_OIDC_CLIENT_SECRET, QUALITET_OIDC_REDIRECT_URI, QUALITET_OIDC_OWNER_SUB. Use distinct client IDs and secrets. Set QUALITET_OIDC_ONLY=true only after successful end-to-end testing and revocation of legacy sessions. Existing active Command Center owner must be provisioned securely; preserve SHOP_OWNER_EMAIL to preserve store ownership. Provider must return RS256 ID token with single audience and verified primary email. Alternative login must be configured at provider. Local revoke-all endpoints revoke only their own application sessions; provider logout and cross-app revocation remain outstanding.

## Security acceptance tests (not executed)
- Reject wrong issuer, audience, subject, signature, nonce, state, expired token, unverified email.
- Reject replayed code and expired flow cookie; verify provider PKCE enforcement.
- Confirm mandatory MFA, QR enrollment, one-time recovery codes, password reset and session revocation.
- Verify direct legacy login disabled for owner and no alternate privileged login path.
- Verify cross-domain login, logout, existing store ownership, disabled users and role boundaries.
- Run lint, typecheck, build and isolated integration tests. No production deployment.
