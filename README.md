# Tailvic

Live website: https://tailvic.in/

This repository builds Tailvic's public website for the existing Vercel project
`tailvic-demo`.

## Customer journey

Tailvic currently offers at-home dog and cat grooming in Gurugram Sectors 69,
70 and 71. Customers review packages and approved prices, choose the pet and
grooming details they know, then prepare a WhatsApp request. The request page
calculates the approved price from dog size or cat coat length when selected.
Tailvic confirms suitability, coverage, the complete quote and availability.

The page does not collect a customer's name, phone number or full street address,
and does not save the selections. It opens WhatsApp with a draft for the customer
to review and send. A WhatsApp message is a request, not a confirmed appointment.
The public website does not offer customer sign-in, saved profiles, online slots
or online payment.

- Website: https://tailvic.in/
- Packages and pricing: https://tailvic.in/packages/
- Booking request: https://tailvic.in/book/
- Dog grooming details: https://tailvic.in/services/dog-grooming/
- Cat grooming details: https://tailvic.in/services/cat-grooming/

## Build and deployment

The production site is generated from Flask/Jinja templates and static assets;
it is not a running application server. Pull requests run validation only.
Merging to `main` deploys through the existing Vercel project, so obtain the
owner's explicit production approval before merging.

Keep deployment credentials in the existing encrypted GitHub Actions secrets.
Never add credentials or private customer data to the repository. Search
indexing remains disabled by the existing robots and Vercel directives.

See [the current site baseline](specs/current-site.md),
[architecture](docs/architecture.md), [unfinished work](docs/tasks.md), and
[deployment handover](docs/handover.md).
