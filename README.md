# Oja Worker Portal

The provider-facing app for Oja: workers sign up, get verified, accept booking requests, mark work as done and get paid
out of escrow. Next.js 15 (App Router), React 19, Tailwind 4, SWR. It is a thin client for the
[Oja API](https://github.com/Sulva-Technology/Oja--backend); it holds no business logic and no mock data.

## Run locally

```bash
cp .env.example .env.local      # point OJA_API_URL at your API
npm ci
npm run dev                     # http://localhost:3000 (use -p 3002 to match the API's default WORKER_PORTAL_URL)
```

Quality gates (also run in CI): `npm run typecheck`, `npm run lint`, `npm run build`.

## How it works

| Area | Behaviour |
| --- | --- |
| Auth | E-mail + password against `/auth/login`; only `worker` accounts get a session here. Optional TOTP code (2FA). Access token is short-lived; a refresh token is rotated automatically (single-flight) on 401. Reset links land on `/reset-password?token=…`. |
| Onboarding | Profile + services → ID document upload (manual KYC by the Oja team) → bank account (verified with the bank). A worker without location/services is held on `/onboarding`. |
| Jobs | Booking requests (accept / decline), active work (mark as done once the client has paid into escrow, cancel, report a problem → dispute), history, and open jobs buyers have posted (apply with a proposal). |
| Money | Escrow, pending payout and paid-out totals come from `/workers/me/earnings`. Payouts are automatic after the client confirms; there is no "withdraw" button because there is no wallet. |
| Messages | REST chat, polled every few seconds (no websockets yet). |
| Settings | Password change, TOTP set-up / disable, e-mail notification switches, sign out everywhere, data export, deactivate, delete. |

## Security notes

- Sessions live in `httpOnly; SameSite=Lax` cookies set by the same-origin `/api/oja/*` proxy (`lib/bff.ts`); page scripts never see a token. A strict CSP, `frame-ancestors 'none'`, HSTS (production) and other headers are set in
  `next.config.ts`; `connect-src` is `'self'` because the browser only talks to its own origin. `OJA_API_URL` (server-side, required in production) points the proxy at the API.
- The service worker never touches cross-origin requests, so API responses (account data) are never cached.

## Known limitations

- ID verification is manual; approval happens in the admin portal.
- Naira only. Bank list and account-name lookup come from the payment provider.
- No portfolio/photo gallery and no availability/time-off blocking: the API does not support them, so the UI does not pretend to.
- Chat is polling, not push. Notifications are e-mail only.
- Sign-up shows "you agree to the Terms and Privacy Policy" with links to `<NEXT_PUBLIC_LANDING_URL>/terms` and `/privacy` (hosted by the landing page). Set `NEXT_PUBLIC_LANDING_URL` so the links appear.
- New accounts must confirm their email (link sent by the API, handled at `/verify-email`) before paying, adding a bank account or uploading an ID; an amber banner prompts for it until then.
