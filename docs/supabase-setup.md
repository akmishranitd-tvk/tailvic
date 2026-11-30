# Supabase setup for Tailvic

Status: Supabase project created and foundation migration applied. The browser client is wired on the customer pages; production email delivery and full live-flow verification remain outstanding.

Project: `tailvic-production` (`nnagjufcyhfbbcjjyyfk`), Mumbai region (`ap-south-1`). The project URL and publishable key are in `static/supabase-config.js`. That file contains public-only client values; never add a secret/service-role key.

This project will use Supabase Auth, Postgres with row-level security, and a
private Storage bucket for pet photos. The customer website must use only the
project URL and publishable key. Never place a Supabase secret/service-role key
in browser JavaScript, generated static files, GitHub source, or this document.

## What the migration creates

- Customer profiles linked to Supabase Auth identities.
- Multiple pets and saved home addresses per customer.
- A price catalog containing the approved 22 size/coat tariff combinations.
- Published appointment slots and pending booking requests.
- Price snapshots derived in Postgres, idempotency keys, and one active request
  per published slot.
- Owner-scoped RLS for profiles, pets, addresses, and booking history.
- Read-only public access to approved prices and published future slots.
- A private `pet-photos` bucket restricted by the owner's UUID folder.
- A trusted staff role based on server-managed `app_metadata`; customer-editable
  profile data cannot assign staff privileges.

New requests always start as **pending**. A customer cannot set the booking status
or price. A preferred time without a published slot is recorded as a request,
not represented as confirmed availability. Payment is not part of this migration.

## Project setup already completed

1. The migration `supabase/migrations/20261126160000_tailvic_booking_core.sql` was applied in the Supabase SQL editor. Verification confirmed 22 tariff rows, RLS on six application tables, and one private photo bucket.
2. Authentication Site URL is `https://tailvic.in`; redirect URLs include `https://tailvic.in/account/`, `https://www.tailvic.in/account/`, and `http://localhost:5000/account/`.
3. The browser code uses only the public publishable key from `static/supabase-config.js`. RLS policies and the database triggers remain the security boundary. The service-role secret must never be exposed.
4. `templates/preview_login.html`, `templates/customer_dashboard.html`, and `templates/preview_book.html` provide the static account, profile and request pages. `static/customer-app.js` uses Supabase Auth, PostgREST, and private Storage. New appointment requests are pending and save only a preferred time; no live slots are published.
5. The project has not been configured with a custom production SMTP sender, and sign-in link delivery has not been tested end to end. Configure a verified sender with Supabase Auth → SMTP Settings, then test account creation, returning sign-in, and redirect on the deployed domain before inviting customers.
6. Publish real availability only after Tailvic confirms the working hours, appointment length, buffers, and who can manage slots. Until slots are published, the booking page correctly labels the selected time as a request.

## Local verification

The repository includes `supabase/config.toml` and pgTAP checks in
`supabase/tests/`. With Docker and the Supabase CLI installed:

```sh
supabase start
supabase test db
supabase stop
```

Local Auth email is captured by the local mail inbox; no customer email should
be used for these tests. CI runs these migration and RLS checks, the application suite, static export, and Node syntax checks for the customer browser files before production deployment.

## Remaining launch requirements

- Configure and verify a production SMTP sender, then test magic-link delivery and return-to-booking behavior on `tailvic.in`.
- Deploy the approved code through the existing protected/main-branch workflow and verify the live forms.
- Review the privacy notice for account, pet, photo, address, and appointment data, including retention and customer data requests.
- Confirm business hours, appointment length, travel buffers, and staff who can publish/manage slots. The site currently offers preferred-time requests only.
- Run end-to-end tests for sign-up, returning sign-in, RLS ownership, pet-photo upload, profile/address persistence, request creation, and mobile/desktop layouts.

Until SMTP and live-flow checks are complete, do not invite customers to use sign-in or treat requests as confirmed bookings.
