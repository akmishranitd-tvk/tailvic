# Approved Tailvic homepage and booking refresh

Status: implementing; production deployment requires separate final approval.
Owner: Tailvic
Last updated: 2026-12-02

## Goal

Make the public Tailvic website clearer and more appealing to grooming customers,
with accurate package comparisons and a WhatsApp request journey.

## Approved business facts

- Dog and cat grooming at home is the only live service, in Gurugram Sectors 69,
  70 and 71.
- The approved package inclusions are shown in `content.py` and summarized in
  the package comparison. Medical/veterinary care, medicated or parasite
  treatment, intensive dematting, and work outside the selected package are
  excluded unless separately discussed and agreed.
- Suitability depends on size, breed and coat. Do not publish a minimum or
  maximum size cutoff.
- The published tariff is all-inclusive; there is no travel charge.
- Visits are arranged 7 days a week, 8am–6pm, with six daily slots and an
  average duration of about 60 minutes. Tailvic confirms availability.
- There is no published cancellation, rescheduling or incomplete-session
  commitment. Direct customers to Tailvic to discuss individual circumstances.
- No careers option is available now. Membership and wellness are future /
  unavailable services. Search indexing remains disabled.
- The WhatsApp contact is +91 76070 00184.
- The static booking page prepares a WhatsApp draft only. It collects no name,
  phone number or full address; customers review and send the draft themselves.
  A request is not a confirmed appointment.

## Scope

- Add warm, relaxed illustrative dog and cat grooming imagery.
- Make package inclusions, distinctions, size/coat pricing and no-travel-charge
  policy easier to scan.
- Keep custom Express Care quote-on-request; do not invent a tariff.
- Preserve the static-export architecture, consent/analytics dependencies,
  noindex configuration, and dormant backend paths.
- Omit careers from public static output without deleting its source route.
- No unrelated checkout, login, booking backend or production DNS changes.

## Acceptance criteria

- All public WhatsApp and telephone references use +91 76070 00184.
- Package links retain selected pet and package; booking selection retains size
  or coat and the central approved price in the WhatsApp draft.
- Every listed dog/cat price combination remains identical to `pricing.py`.
- The draft states the tariff is all-inclusive with no travel charge and states
  the request is not a confirmed appointment.
- Public output has no careers page, membership or wellness page, and stays
  noindex.
- Desktop/mobile presentation, keyboard interaction, package links and request
  draft are verified before final deployment approval.

## Delivery gate

Implementation and QA may complete on a feature branch. Do not merge to `main`
or deploy production until the owner gives explicit final approval after review.
