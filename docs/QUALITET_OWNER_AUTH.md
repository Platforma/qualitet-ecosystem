# QUALITET OWNER

OWNER_EMAIL=kontakt@qualitet-market.com
Alias: kontakt@shop-qualitetmarket.org
Recovery contact (not verified): platformaQualitetMarket@gmail.com
Role: existing owner.

Use existing scrypt hash generator with a strong unique password; store OWNER_PASSWORD_HASH only in secrets. OWNER_TOTP_SECRET_HEX must be randomly generated and stored securely. OWNER_MFA_REQUIRED=true enables TOTP in Command Center after secure enrollment and testing. Do not enable until all login surfaces support OTP and recovery is available. Existing sessions are not revoked by this change. Review alias collisions, rate-limit concurrency, enrollment, recovery and session revocation before activation.

Cross-domain SSO is not implemented. Use an established OIDC provider with authorization code + PKCE, exact redirect allowlists and server-side owner role mapping; preserve existing shop owner IDs and revoke legacy sessions during migration. Do not share cookies across unrelated domains. Password recovery requires verified recovery address, mail delivery, expiring single-use tokens and session revocation; no reset endpoint implemented yet. No production configuration changes or deployment.
