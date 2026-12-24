# BIMO Barangay Services

This is the Next.js App Router application for resident and staff services. It uses Tailwind CSS with shadcn/ui components, Supabase Auth/Postgres/Storage, Nodemailer for email, and the BIMO FastAPI identity service for face-match and liveness checks.

## Local setup

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and fill in the values from your own Supabase project and SMTP provider. Do not copy credentials into source files.
3. Apply all SQL migrations to the Supabase project. With the Supabase CLI linked to the project, run `npx supabase db push`.
4. Configure the FastAPI identity service using `identity-ai/README.md`, download its required model files, and set `IDENTITY_AI_URL` and `IDENTITY_AI_API_KEY` in `.env.local`.
5. Install and start the web app:

   ```powershell
   npm install
   npm run dev
   ```

Camera access requires HTTPS or `localhost`. Email verification and password-reset codes are sent through the configured SMTP server; Supabase email confirmation is not used for resident registration.

For Gmail SMTP, use `smtp.gmail.com`, port `587`, and `SMTP_SECURE=false`. Set `SMTP_USER` to the Gmail address and `SMTP_PASSWORD` to a Google App Password (requires 2-Step Verification), not the regular Gmail password.

The app recognizes `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` (server-only). It also accepts the older `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` names. Restart the local server after changing environment variables.

Resident sign-in requires a 6-digit email code after the password. Apply the resident login MFA migration with `npx supabase db push`, and configure SMTP plus a random `APP_SECRET` of at least 32 characters. Codes expire after 10 minutes, are limited to five guesses, and can be re-sent after two minutes.

For paid document requests, set the server-only `XENDIT_SECRET_KEY`, the Xendit dashboard callback token as `XENDIT_WEBHOOK_TOKEN`, and the public site origin as `APP_URL` (for example, `https://your-domain.example`). Apply the Xendit payments migration, then configure the Xendit invoice callback to `https://your-domain.example/api/payments/xendit/webhook`. Activate GCash and Maya in your Xendit account; the checkout only submits the payment method selected by the resident. Successful checkout redirects to `/payment/success`, where the receipt is shown as paid only after the database records a verified payment; confirmed receipts can be printed or saved as PDF. Keep all Xendit credentials out of browser-exposed environment variables.

## Vercel deployment

In the Vercel project, open **Settings → Environment Variables** and add the SMTP variables below for each environment where email should work (Production, Preview, and/or Development). Redeploy after adding or changing variables:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM_NAME`
- `SMTP_FROM_EMAIL`

Keep these server-side names exactly as shown; do not use a `NEXT_PUBLIC_` prefix. If your SMTP provider supplies an API key to use for SMTP authentication, set it as `SMTP_PASSWORD`. Nodemailer reads these settings from `process.env` on the server. Also configure the required Supabase variables, `APP_SECRET`, and the identity-service variables listed in `.env.example` as applicable to your deployment.

## Staff administration portal

The staff portal is available at `/admin/login`. It supports email-code and password sign-in, request review and notifications, pickup QR validation, document pricing and settings, announcements, resident account management, and Master Admin staff controls.

Apply the migrations before using the staff portal; the second migration adds staff email and OTP storage plus announcement author/update fields. Configure the same SMTP settings and `APP_SECRET` used by the resident portal so staff login codes and request notifications can be sent.

Create the first Master Admin in two steps:

1. In Supabase Authentication, create the staff auth user with a confirmed email and a password.
2. In the Supabase SQL Editor, link that auth user to the staff profile, replacing the email and name placeholders:

   ```sql
   insert into public.staff_profiles (id, email, full_name, role, status)
   select id, email, 'Master Administrator', 'admin', 'active'
   from auth.users
   where email = 'admin@example.com'
   on conflict (id) do update
     set email = excluded.email, full_name = excluded.full_name, role = 'admin', status = 'active';
   ```

After signing in, a Master Admin can create additional staff/admin accounts from the dashboard. Existing MySQL staff accounts are not automatically copied into Supabase Auth, and old password hashes cannot be used directly for Supabase Auth.

## Supabase and existing records

The migration creates the PostgreSQL tables, private `resident-documents` storage bucket, row-level policies, document catalog, and public announcements needed by the migrated flows. The existing `barangay_services.sql` is a MySQL dump; it is **not** a Supabase migration and must not be run in the Supabase SQL editor.

Existing MySQL resident/admin records and uploaded files are not copied automatically. Before switching production traffic, export and migrate the needed records into the existing Supabase schema, upload private files to Supabase Storage, and provision staff identities in Supabase Auth plus `staff_profiles`. Legacy password hashes are not imported as Supabase credentials; residents and staff will need an approved password-reset/re-enrollment process.

## Identity verification

The browser runs the same face-api.js face detection, head-turn prompts, and 128-value face descriptor flow as the existing registration page. Five live frames and the front-ID image are sent through the Next.js API to the existing server-side face-match and presentation-attack detection service. The Python service must have its model files and API key configured; verification intentionally fails closed if it is unavailable.

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `IDENTITY_AI_API_KEY`, SMTP credentials, or `APP_SECRET` to the browser or commit them to source control.
