# Tailvic website handover

Reviewed: 2026-12-01.

## Production baseline

- Repository: https://github.com/akmishranitd-tvk/tailvic
- Website: https://tailvic.in/
- Hosting: existing Vercel project `tailvic-demo`
- Production output: static HTML, CSS, JavaScript, images and fonts built from
  Flask/Jinja templates.

The intended customer journey is package discovery followed by a WhatsApp
message to arrange grooming. The team confirms coverage, service scope, quote
and time directly. The homepage enquiry form prepares a WhatsApp draft and stores no data. The
website does not provide sign-in, pet profiles, online appointment booking,
slots, payment, or email sign-in.

Current service coverage remains Gurugram Sectors 69, 70 and 71. Keep future
veterinary and other services marked unavailable until the owner launches them.
Do not create staff biographies, testimonials, before-and-after images, or
unverified service claims.

## Development and release

Read `AGENTS.md`, `docs/architecture.md`, and `docs/tasks.md` before editing.
Change source templates/content/assets and the static exporter; do not edit
generated `public/` output. Keep search indexing disabled unless the owner
requests otherwise.

GitHub Actions validates pull requests. Production deployment runs on pushes to
`main` through the existing encrypted Vercel configuration. Follow the exact
Actions run and verify the requested live content and interaction after a
deployment. Layout changes require desktop and mobile inspection; report any
visual verification that could not be completed.

The separate Supabase project, database and SMTP settings are untouched and not
used by the current public website.
