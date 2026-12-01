# Unfinished work and follow-up

Reviewed: 2026-12-01. Production is a static website. Code in the repository
does not imply that a backend feature is available to customers.

## Current customer journey

- Grooming is available in Gurugram Sectors 69, 70 and 71.
- Customers view the approved package tariffs on the website.
- Booking requests are made through WhatsApp. Tailvic confirms the service,
  quote, coverage and timing directly with the customer.
- There is no customer sign-in, saved pet profile, online slot calendar,
  website-submitted booking, or website payment.
- No email sign-in or SMTP delivery is used by the website.
- Veterinary and other future services remain unavailable until explicitly
  launched and clearly described as available.

## Follow-up

- [ ] Review staff, qualifications, service inclusions, coverage, images and
  policy claims with the owner before publishing new proof or promises.
- [ ] Search indexing remains disabled; change SEO directives only on request.
- [ ] If online accounts or saved booking records are requested later, prepare
  an architecture and data-handling plan before activating any backend.
- [ ] If a web enquiry form is requested, connect it to an approved monitored
  destination. Never simulate successful submission.
- [ ] Verify the exact Actions run and live site after any approved production
  deployment. Do not mark a task deployed based only on a successful build.

Supabase migration history and the separate project have been left untouched;
they are not connected to the current public booking flow.
