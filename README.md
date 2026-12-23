# RCIL

Research Companionship and Intelligence Lab • deployment candidate

Use Node 24 and npm with the committed lockfile. Run `npm ci`, `npm test`, `npm run typecheck`, `npm run build` and `npm start`. For editing use `npm run dev`. Without credentials the website runs with closed intake and private features. To run the browser smoke test, install Playwright alongside the project with `npm install --no-save --package-lock=false playwright` on an Edge workstation and run `node tests/browser.cjs` against the local production server with no credentials.

## Design decisions

The supplied review PDF and content specification guide public copy. The earlier HTML supplied visual direction. The twelve lessons are condensed adaptations with local worksheets. The studio is a preview. No source exports, student identities or confidential planning material belong in Git. The supplied RCIL logo is published in public/brand with the full name and as a compact wordmark. Confirm policy text, program status and all published claims with RCIL.

Next.js App Router and strict TypeScript handle rendering and server actions. CSS and a static SVG provide the primary visual design. Motion enhances feedback. The installation used npm after pnpm registry failures. No WebGPU scene, external analytics, payments, uploads or live AI are enabled.

## Configure a private staging project

1. Create a dedicated Supabase project. Apply supabase/migrations/001_operations.sql once to the empty database. Enable email confirmation, TOTP, and invite-only accounts. Keep service credentials server-side. All application tables deny direct access to browser roles. The app checks the user on the server and uses a privileged DB client. Test boundaries with two real accounts before opening.
2. Copy .env.example to .env.local privately for local auth testing. Set the corresponding Vercel environment values separately for each deployment. Use the origin without trailing slash for APP_URL. Use separate high-entropy random secrets for cron and rate limiting. Keep INTAKE_OPEN false. Never place real secrets in Git or chat.
3. Provision a verified test user with a password. Sign in, enroll an authenticator in Workspace and verify the code. Confirm identity and enrollment before a trusted database operator grants access with `insert into public.staff(id) values ('<verified auth user UUID>');`. Sign in again with TOTP. Access to /admin requires both membership and AAL2. Delete that staff row to revoke operations access. Staff members have broad access, so restrict this pilot to the designated operations owner.
4. Connect the feature branch to a protected Vercel preview with a private database. The preview leaves mail scheduling disabled. Before enabling intake, confirm plan support and copy docs/vercel-mail.example.json to vercel.json to schedule the one-minute worker. Verify the Resend sender domain, monitored reply address and staff inbox. Register /api/webhook for delivered, failed, bounced and complained events with its own signing secret. Cron calls /api/mail using CRON_SECRET. Use only approved test inboxes on protected staging. EMAIL_MODE=live sends real email. Do not open intake on a public preview.
5. Temporarily enable INTAKE_OPEN=true and EMAIL_MODE=live in isolated staging after configuration. Test each form, repeat a request, verify a single receipt and staff notification, add a note and approve a reply, verify delivery in both the mailbox and console. Verify anonymous feedback, invalid signatures, throttling, denied cross-account access, MFA, stale updates and draft visibility. Disable intake after tests.
6. Before promotion, approve actual contact details, purpose and retention periods, safeguarding and deletion procedures, publication rights and all policies. Complete the outstanding release checks in docs/RELEASE.md. Connect the approved domain and change indexing only after signoff.

## Operations and rollback

Monitor outbox states, cron errors and webhook failures. Inspect jobs older than 23 hours and those at five attempts manually. Check provider history before any replay. A new job may duplicate delivery. Staff notifications contain a reference and no form text. Reply by monitored mailbox for inbound correspondence. No inbound synchronization is configured.

To stop intake and dispatch set INTAKE_OPEN=false and redeploy. This pauses the queue. Revert the deployment to a verified compatible build. Preserve the database. Take a restricted backup before schema changes, test restoring to a separate project and reconcile post-backup cases and provider delivery IDs before switching. Rotate affected secrets and revoke staff rights if access is suspected compromised.



## Temporary staff-only intake

Apply 001_operations.sql then 002_staff_only.sql. On Vercel production set INTAKE_OPEN=staff_only, EMAIL_MODE=test, RCIL_EMAIL_FROM to RCIL <onboarding@resend.dev>, and both RCIL_REPLY_TO and RCIL_STAFF_NOTIFICATION_EMAIL to the Resend account inbox. Set APP_URL to the exact origin and RESEND_API_KEY to a sending-only secret. The production integration supplies Supabase credentials. A separate rate-limit key is derived from the private server key if RATE_LIMIT_HMAC_SECRET is absent.

This mode supersedes the closed-preview instructions above. Intake saves before delivery. Only a reference, category and authenticated dashboard link go to staff. Receipt jobs remain suppressed. Replies through the console are disabled. Notifications retry immediately once, then on later submissions after two minutes for up to five claims within 23 hours. Check outbox and cases directly if mail is delayed. There is no scheduled worker in this mode. Disable by setting INTAKE_OPEN=false and redeploying.

