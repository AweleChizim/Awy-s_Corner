# Awy's Corner 2.0 — redevelopment notes

This update keeps the existing Next.js 16 / React 19 / Sanity / Supabase / Resend stack and preserves the supplied logo, `TheSeasons.ttf`, `TanPearl.ttf`, and grain texture.

## What's included

- Responsive editorial/café-inspired public homepage, writings index, about page, subscription page, navigation and article reading layout.
- Sanity Portable Text formatting controls for left/centre/right alignment, serif/sans font choice and four text sizes, alongside existing bold, italic, headings, links and images.
- Email magic-link reader sign-in, likes, comments and public reading without an account.
- Comment hide/show/delete controls in a password-protected `/admin` dashboard.
- Weekly and lifetime engagement metrics in `/admin`.
- More robust subscriber upsert and a webhook secret + duplicate notification record for publication emails.
- Weekly report endpoint at `/api/weekly-report` and a Vercel cron schedule (Monday 08:00 UTC / 09:00 WAT).

## 1. Environment variables

Copy `.env.example` to `.env.local` and populate it. Preserve the existing Sanity values. `SUPABASE_KEY` must be the Supabase **service_role** key because server-side analytics, subscriber management and moderation require elevated database access. Keep it server-only; never rename it to a `NEXT_PUBLIC_` variable. The browser auth key must be the Supabase anon/public key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Set a strong unique `ADMIN_DASHBOARD_PASSWORD`, `CRON_SECRET`, `SANITY_WEBHOOK_SECRET`, `UNSUBSCRIBE_SECRET`, and `ADMIN_EMAIL`. Verify the sender domain in Resend and set `RESEND_FROM_EMAIL` to an address on that verified domain. Set `NEXT_PUBLIC_SITE_URL` to the production origin.

## 2. Supabase setup

Run `supabase/migrations/202612140001_awys_corner_engagement.sql` in the Supabase SQL Editor. This creates the engagement and analytics tables, preserves/extends an existing `subscribers` table, adds indexes and enables row-level security.

In Supabase Authentication settings:

- Enable Email / OTP (magic link).
- Add the local development URL and production URL to the allowed redirect URLs, including `https://your-domain.com/writings/**` if you use path wildcards.
- Confirm the site URL is your deployed site.

Do not expose the service-role key to the browser. The migration intentionally denies browser access to subscriber records and raw view events.

## 3. Sanity setup

Deploy the updated Sanity schema so the Studio receives the new `Short introduction` field and block formatting controls. Configure a webhook for published `post` documents, POSTing to `/api/webhook`, and add the header `x-awy-webhook-secret` with the exact `SANITY_WEBHOOK_SECRET` value. Configure the webhook to fire on publish/update events; the notification log prevents repeat sends for the same document ID. If you want emails for every subsequent revision as well as first publication, use a unique event/revision ID in the webhook payload and adjust the deduplication key accordingly.

## 4. Run locally

```bash
npm install
npm run dev
```

Open `/` for the public site, `/studio` for the Sanity writing studio, and `/admin` for the private dashboard. The dashboard password is configured by `ADMIN_DASHBOARD_PASSWORD`.

## 5. Weekly email

`vercel.json` schedules `/api/weekly-report` every Monday at 08:00 UTC (09:00 in Nigeria). Vercel sends `Authorization: Bearer <CRON_SECRET>` automatically for configured cron jobs. Deploy to a Vercel plan that supports Cron Jobs and set the environment variables in the Vercel project settings. For non-Vercel hosting, configure an external scheduler to call the endpoint with that Authorization header.

## 6. Important production checks

- Confirm your Supabase `subscribers` table's email uniqueness is compatible with the migration's case-insensitive unique index. Clean up any pre-existing duplicate email addresses before running it if necessary.
- Confirm `SUPABASE_KEY` is a service-role key and `NEXT_PUBLIC_SUPABASE_ANON_KEY` is an anon key from the same project.
- Test magic-link delivery and redirects on the deployed domain.
- Verify your Resend sender domain and webhook configuration before sending to a real list.
- Add a CAPTCHA / rate limit to the public comment and subscription endpoints before opening the site to high-volume traffic. Consider spam filtering and a retention policy for raw view events.
- Configure a privacy notice and an unsubscribe mechanism before using publication emails with a real subscriber list. Publication emails include a signed unsubscribe link; unsubscribed addresses are excluded from future publication sends and can subscribe again later.
- The dashboard is protected by a single admin password. For a larger team, migrate it to Supabase Auth with an explicit admin role and MFA.
- The article's embedded Sanity images are rendered from Sanity's image CDN. Confirm image alt text is populated for accessibility.
