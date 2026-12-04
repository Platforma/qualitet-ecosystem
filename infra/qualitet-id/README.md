# QUALITET ID — staging only

Keycloak 26.4.7 and PostgreSQL 16 are proposed image versions; validate availability, security updates and realm import before use. Copy .env.example to ignored .env and populate strong secrets outside Git. Docker Compose binds HTTP to loopback; a trusted TLS reverse proxy must overwrite forwarded headers. No DNS or deployment performed.

The realm imports a disabled OWNER with no credentials. An authorized administrator must verify mailbox ownership, provision a temporary strong password, enable the account, enroll OTP via QR and generate recovery codes. Test mandatory MFA including fresh enrollment, recovery-code consumption and reset flows before enabling either application. The default reset email goes to kontakt@qualitet-market.com; Keycloak does not natively use a separate recovery mailbox in this configuration. Verify forwarding to platformaQualitetMarket@gmail.com or implement a verified separate recovery mechanism. The secondary login alias is not implemented by this realm. Never mark email verified manually without proof.

Issuer: https://id.qualitet-market.com/realms/qualitet. Clients: henryk and shop. Configure corresponding QUALITET_OIDC_* variables in each app, pin the actual owner subject after provisioning. Verify ID token contains verified primary email and single audience. Enable OIDC-only only after end-to-end testing and legacy session revocation.

Static tests: python3 infra/qualitet-id/test_realm.py. Runtime acceptance: isolated realm import, fresh owner enrollment, invalid OTP, single-use recovery code, SMTP reset, cross-client SSO, wrong state/nonce/audience/subject, logout and session revocation. Global app session revocation remains a separate integration task. Do not deploy from this branch.
