# Current deployed site baseline

Status: WhatsApp-only booking change prepared on a feature branch; deployment is
pending owner approval.

## Product behaviour

- Public navigation, grooming services, approved prices, guides, FAQs and contact
  information are available.
- At-home grooming coverage is Gurugram Sectors 69, 70 and 71.
- Customers request visits through WhatsApp. Tailvic confirms coverage, scope,
  quote and timing directly.
- The homepage enquiry form creates a WhatsApp draft for the customer to review
  and send. It saves no website-side enquiry data.
- The website does not offer sign-in, customer profiles, online appointment
  slots, online booking submission, online payment, or email sign-in.
- Veterinary and other future services remain unavailable until launched.
- No fictional testimonials, groomer profiles, or customer transformations are
  published.

## Delivery behaviour

- The production build is a static export of approved public pages and assets.
- Search indexing remains disabled by robots/meta directives and Vercel headers.
- Pull requests run validation; production deployment runs on the approved
  main-branch workflow.
- The separate Supabase project/database and SMTP settings are not used by the
  website and were not deleted.

## Verification

Verify the exact successful Actions commit against the live domain after
production approval. Check the booking link opens the expected WhatsApp message,
confirm there are no sign-in routes or forms in the exported site, and inspect
desktop and mobile layouts when the layout changes.
