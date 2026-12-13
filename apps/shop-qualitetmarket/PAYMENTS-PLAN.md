# QualitetMarket payments readiness
Status: planned, no live payments enabled.
- Use Stripe sandbox first; separate test and live secrets, server only.
- Authenticate customer and calculate price from server-side catalog.
- Create pending order before Checkout; use idempotency key.
- Verify webhook signature against raw body; reject wrong mode.
- Match order, currency, amount and payment status before fulfillment.
- Deduplicate events with unique database index and atomic order transition.
- Thank-you page must read authorized order status; redirect alone proves nothing.
- Queue email and invoice only after verified payment; deduplicate delivery.
- Confirm Polish invoice and KSeF requirements with accountant.
- Connect seller onboarding and settlement model require separate approval.
- Test success, failure, cancellation, replay, refunds and delayed payment.
- Never store card data or secrets in Git.
