# Architecture and source map

Last reviewed: 2026-12-01.

## Production build

```text
content.py + homepage_content.py + templates/ + static/
                      |
            scripts/export_preview.py
                      |
        Flask test client + temporary seeded SQLite
                      |
               public/ (generated)
                      |
          Vercel prebuilt static deployment
                      |
                  tailvic.in
```

The Flask application runs during the build to render public pages and is not a
production application server. The exporter uses a temporary database and
publishes no database, session key, private record, or server-side form handler.
The customer booking page explains how to request a visit through WhatsApp;
customers and Tailvic coordinate scope, quote and timing directly.

The public export contains no customer sign-in, account dashboard, Supabase
browser SDK, SMTP flow, or server-side booking form. The homepage enquiry form
uses browser JavaScript to create a WhatsApp draft; it sends no data to the site
and stores nothing. The separate Supabase project and migration history are
paused and not connected to the current site.

Canonical URLs and CSRF tokens are removed from exported pages. Search indexing
is deliberately disabled by the export and Vercel response headers.

## Source map

| Path | Responsibility |
| --- | --- |
| `app.py` | Build-time Flask application factory and local-only server routes |
| `content.py` | Service menu, articles, policies and supporting content |
| `pricing.py` | Approved grooming tariffs and size/coat lookup |
| `homepage_content.py` | Homepage sections and image data |
| `templates/base.html` | Shared page shell, navigation and footer |
| `templates/home.html`, `_home_*.html` | Homepage and reusable sections |
| `templates/services.html` | Services and pricing |
| `templates/preview_book.html` | WhatsApp booking instructions |
| `static/style.css`, `home-refresh.css` | Shared responsive styles |
| `static/app.js` | Navigation and service filters |
| `scripts/export_preview.py` | Static export and publication checks |
| `tests/test_app.py`, `tests/test_preview.py` | Application and generated-site checks |
| `.github/workflows/ci.yml` | Validation and production deployment |
| `vercel.json` | Static output and security/indexing headers |

Supabase migration files are not included in the static output or current CI
workflow. The external project, database and SMTP settings were not deleted.
