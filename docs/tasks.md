# Unfinished work and follow-up

Reviewed: 2026-12-02. Production is a static website. Code in the repository
does not imply that a backend feature is available to customers.

## Current customer journey

- Grooming is available in Gurugram Sectors 69, 70 and 71.
- Customers review the approved tariffs, select a pet and package, and choose
  dog size or cat coat length on the booking request page.
- The page calculates a published package price from `pricing.py` when enough
  information is selected; Express Care and unknown size/coat remain quote-on-request.
- The page prepares a WhatsApp draft without collecting a name, phone number or
  full street address. The customer reviews and sends the draft.
- Published tariffs are all-inclusive; no travel charge is added. Dog prices
  depend on size and cat prices on coat length. Suitability is discussed using
  the pet's size, breed and coat, without a minimum or maximum size rule.
- Visits are arranged seven days a week, within 8am–6pm, with six daily slots
  and an average duration of about 60 minutes. The team confirms requested
  availability; the website does not confirm an appointment.
- The WhatsApp contact number is +91 76070 00184.
- Tailvic confirms suitability, service scope, coverage, complete quote and
  availability. A message is a request, not a confirmed appointment.
- There is no customer sign-in, saved pet profile, online slot calendar,
  server-submitted booking, or website payment.
- Membership and wellness pages are excluded from public production until
  operational. Search indexing remains disabled.
- The static export does not collect first-party analytics events; the
  analytics endpoint and consent code are retained in source for review.

## Follow-up

- [x] Refine package-card sizing, accordion state icon, inclusion-list spacing
  and tariff tables. Verified the local static preview at 1440, 1280, 768, 390
  and 360 px; production deployment remains pending explicit approval.
- [ ] Complete desktop/mobile visual QA, keyboard checks, contrast review and
  link/redirect verification for the approved package request flow.
- [ ] Verify dog and cat price combinations and WhatsApp draft contents.
- [ ] Continue preserving account, admin, booking and Supabase source paths
  until their dependencies and historical data usage are fully reviewed.
- [ ] Review the revised package inclusions and new illustrative imagery with
  the owner as part of final pre-deployment review.
- [ ] Search indexing remains disabled; change SEO directives only on request.
- [ ] If online accounts or saved booking records are requested later, prepare
  an architecture and data-handling plan before activating any backend.
- [ ] Do not merge or deploy to production without the owner's explicit final
  approval. Verify the exact Actions run and live site after approval.

Supabase migration history and the separate project have been left untouched;
they are not connected to the current public booking flow.
