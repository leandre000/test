# RCIL release assessment

23 December 2026 • Windows • feature/rcil-platform • application revision 8811621

Local production build passed. No GitHub push, PR, Vercel preview or live deployment. Git credentials unavailable for leandre000/test. Local commits use RCIL Development with a local-only address. No hosted CI result. Review README.md for staging and recovery.

| Area | Result |
| --- | --- |
| Build | Node 24.22.3, npm 10.9.4, Next 16.5.3, React 19.3.1, TypeScript 5.9.3. Clean offline dependency install with lifecycle scripts disabled passed. Type check and webpack build passed. |
| Public site | Edge headless against production server. Homepage interaction at 320, 390 and 1440 px. Public content and forms checked at 320 px for HTTP success and overflow. Unconfigured private routes redirect to sign-in. Intake returned 503 and mail endpoint 403. Unknown page returned 404. |
| Automated tests | 12 passed including nine form schemas, anonymous feedback restrictions, linked routes and embedded PostgreSQL migration checks. PGlite simulated auth roles. Duplicate receipts, concurrent revision rejection, rate limits, direct access denial and outbox claims covered. |
| Learning | Browser checked local opt-in persistence. Condensed twelve-part workbook, one quiz and download. Studio preview only. Account sync and full studio projects outstanding. |
| Operations | Supabase Auth, TOTP, status and internal note handling, approved email replies, outbox and Resend webhooks implemented but unverified against real providers. Basic publishing for news, cohorts and datasets. No real submissions or email sent. |
| Disabled | Live intake, indexing, live AI, payments, private uploads and inbound email. No artificial records or fundraising claims. |

## Remaining launch gates

- Obtain authorized GitHub and Vercel access. Confirm domain, staging environment, database and verified mailboxes. Run actual end-to-end tests, including two-user isolation and provider replay. Confirm cron plan and delivery monitoring.
- Extend broad pilot staff permissions to role and assignment scopes, strengthen account recovery, bot protection, audit history, mail reconciliation and bounce suppression. Complete retention and export/deletion procedures. Verify recovery and run a security review.
- Complete program settings, full content editing, reporting, detailed funding pipeline, student case history, dataset licensing and validated dataset links. Current data inquiry accepts a topic. No payment or file transfer.
- Obtain RCIL approval for public content, branding, policies, privacy contact, registration and program claims. Add approved canonical URLs, structured data, sitemap and social previews before enabling indexing.
- Run Lighthouse, keyboard, screen reader, slow connection, Safari and Firefox checks. Static node artwork used instead of the requested vgpu enhancement. No performance score claimed. CSS is custom. No Tailwind pipeline.
- Require explicit RCIL preview acceptance before production.

[Desktop](home-1440.png) • [Mobile](home-390.png) • [Narrow mobile](home-320.png)
