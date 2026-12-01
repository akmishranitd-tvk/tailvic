# Tailvic

Live website: https://tailvic.in/

This repository builds Tailvic's public website for the existing Vercel project
`tailvic-demo`.

## Customer journey

Tailvic currently offers at-home dog and cat grooming in Gurugram Sectors 69,
70 and 71. Customers can review packages and approved prices on the website.
To request a grooming visit, they contact Tailvic through WhatsApp. The team
confirms coverage, service scope, the complete quote and a suitable time directly.

The homepage enquiry form prepares a WhatsApp draft in your browser; it does not
send or save your details until you tap Send in WhatsApp. The public website does
not offer customer sign-in, saved profiles, online appointment slots, or online
payment. A WhatsApp message is a request, not a confirmed appointment.

- Website: https://tailvic.in/
- Grooming: https://tailvic.in/services/
- Packages and pricing: https://tailvic.in/packages/
- Booking information: https://tailvic.in/book/

## Build and deployment

The production site is generated from Flask/Jinja templates and static assets;
it is not a running application server. Pushes to `main` run the checks and
static export, then deploy through the existing Vercel project. Pull requests
run validation only.

Keep deployment credentials in the existing encrypted GitHub Actions secrets.
Never add credentials or private customer data to the repository.

Search indexing remains disabled by the existing robots and Vercel directives.
See [the current site baseline](specs/current-site.md), [architecture](docs/architecture.md),
[unfinished work](docs/tasks.md), and [deployment handover](docs/handover.md).
