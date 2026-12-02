# Tailvic website handover

Reviewed: 2026-12-02.

## Production baseline

- Repository: https://github.com/akmishranitd-tvk/tailvic
- Website: https://tailvic.in/
- Hosting: existing Vercel project `tailvic-demo`
- Production output: static HTML, CSS, JavaScript, images and fonts built from
  Flask/Jinja templates.

The customer journey is package discovery, pet type and package selection,
then a WhatsApp request. The request page calculates the approved dog-size or
cat-coat price when those details are selected. It collects no name, phone
number or full street address and saves no selection. It opens a WhatsApp draft
for the customer to review and send. Tailvic confirms coverage, suitability,
complete quote and availability directly; a request is not a confirmed visit.

At-home dog and cat grooming is currently available in Gurugram Sectors 69, 70
and 71. Membership and wellness pages are excluded from public production until
those services are operational. Do not create staff biographies, testimonials,
before-and-after images, or unverified service claims.

The approved tariff is all-inclusive with no travel charge. Dog rates depend on
size and cat rates on coat length. Suitability is discussed using size, breed and
coat, without a minimum or maximum size rule. Visits are arranged 7 days a week
within 8am–6pm, with six daily slots and an average duration of about 60 minutes.
The current WhatsApp contact is +91 76070 00184. These requests remain subject
to confirmation by Tailvic.

## Development and release

Read `AGENTS.md`, `docs/architecture.md`, and `docs/tasks.md` before editing.
Change source templates/content/assets and the static exporter; do not edit
generated `public/` output. Keep search indexing disabled unless the owner
requests otherwise.

GitHub Actions validates pull requests. Pull requests do not deploy to
production. Obtain the owner's explicit final approval before merging to
`main`; pushes to `main` trigger the existing Vercel deployment. Follow the
exact Actions run and verify the requested live content and interaction after
an approved deployment.

The public static export disables first-party analytics and omits internal
review wrappers. Analytics and consent-related code remains in the repository
for local/server dependencies and is not deleted by this change. The separate
Supabase project, database and SMTP settings are untouched and not used by the
current public website.
