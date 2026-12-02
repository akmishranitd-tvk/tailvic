# Current deployed site baseline

Status: approved WhatsApp-only grooming website; the public production output is a static export.

## Product behaviour

- At-home grooming is the only live service, currently available in Gurugram Sectors 69, 70 and 71.
- Published package tariffs are all-inclusive with no travel charge; dog rates depend on size and cat rates on coat length.
- Suitability is assessed by size, breed and coat, with no minimum or maximum size cutoff.
- Visits are arranged 7 days/week, 8am–6pm, across six daily slots; average duration is about 60 minutes. Tailvic confirms availability.
- Customers review packages and the approved tariff, then request a visit through WhatsApp. Tailvic confirms service suitability, coverage, the complete quote and availability.
- Package links preserve pet type and package selection. The booking page collects only package-planning details: pet type, package, dog size or cat coat length, sector, and optional preferred day/time.
- The page derives the displayed tariff from the central pricing configuration. Express Care and unknown size/coat selections remain quote-on-request.
- The WhatsApp draft includes selected service details and the applicable published package price when calculable. The customer reviews and sends it; the draft is not sent automatically.
- The WhatsApp destination is +91 76070 00184.
- The website does not collect the customer's name, phone number, or full street address for the WhatsApp request. It does not save booking selections or offer sign-in, saved profiles, online appointment slots, or online payment.
- A WhatsApp message is a request, not a confirmed appointment. Tailvic confirms a visit directly.
- Membership and wellness offerings are not included in the public export until operational.
- No fictional testimonials, groomer profiles, or customer transformations are published.

## Delivery behaviour

- The production build is a generated static site, not a running application server.
- The production export contains no internal phone-frame/review wrappers.
- Search indexing remains disabled by robots/meta directives and Vercel headers.
- Pull requests run validation only. Production deployment runs on the main-branch workflow after explicit owner approval and merge.
- The account/admin/booking and Supabase source paths remain in the repository; they are not published in the public static export. Their removal requires a separate dependency review.

## Verification

Validate package/size/coat prices against `pricing.py`, query-state handling, WhatsApp draft contents, and all local links. Confirm that unknown or quote-on-request selections do not produce an invented price. Check desktop/mobile, keyboard accessibility, focus visibility, and contrast. After final production approval, verify the exact successful Actions commit against the live domain and confirm the booking links produce the expected WhatsApp draft.
