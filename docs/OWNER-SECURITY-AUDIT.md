# Owner security audit
- Portal login omitted OTP: patched in working tree.
- Public configuration diagnostics: patched in working tree.
- OIDC validates signature, issuer, subject, audience, nonce, timestamps and verified owner email.
- OIDC does not enforce MFA assurance when OWNER_MFA_REQUIRED is true. Before enabling, configure trusted provider assurance policy and verify its signed ACR claim; fail closed if missing or mismatched.
- Existing sessions lack MFA assurance metadata; require revocation before enforcing new policy.
- Login attempt check and increment are separate operations; concurrent requests require atomic reservation and concurrency tests.
- Recovery and enrollment require verified recovery workflow.
- No production configuration changes.
