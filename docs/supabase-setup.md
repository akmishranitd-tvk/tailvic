# Supabase setup — paused

The public Tailvic website is being switched to a WhatsApp-only booking journey.
It will not load Supabase Auth, the Supabase browser SDK, PostgREST, or pet-photo
storage after the WhatsApp-only change is deployed. No customer sign-in, SMTP
email, saved profiles, or online booking requests are part of the current site.

The separate Supabase project, database, migration history, and SMTP settings
have not been deleted or changed. This document is retained as a historical
record only; do not configure or publish the project as part of the current
website unless the owner requests that work again.

Supabase migration files under `supabase/` are not part of the static site
export and are no longer run by the website CI workflow.
