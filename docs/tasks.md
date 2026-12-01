# Unfinished work and follow-up

Reviewed: 2026-12-01. Production is a static website. Code in the repository
does not imply that a backend feature is available to customers.

## Current customer journey

- Grooming is available in Gurugram Sectors 69, 70 and 71.
- Customers view the approved package tariffs on the website.
- The homepage enquiry form prepares a WhatsApp draft; the customer reviews and
  sends it in WhatsApp. Tailvic confirms service, quote, coverage and timing
  directly with the customer.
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
- [ ] Keep the homepage enquiry form as a WhatsApp handoff. Do not add a false
  success state or collect enquiry details on the site.
- [ ] Verify the exact Actions run and live site after any approved production
  deployment. Do not mark a task deployed based only on a successful build.

Supabase migration history and the separate project have been left untouched;
they are not connected to the current public booking flow.
