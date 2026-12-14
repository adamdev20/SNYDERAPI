# SnyderAPI UI Update — Endpoint Catalog

## Changes
- Removed the `NO API KEY` badge from individual endpoint cards; it repeated global information and added visual noise.
- Added a compact, copyable API Base URL control below the catalog summary. It uses the existing `SITE_CONFIG.domain` value so the display stays aligned with the site's configured domain.
- Kept category filters, collapsed endpoint cards, endpoint playgrounds, request execution, and response viewer behavior unchanged.
- No backend handlers, Worker routing, API response contracts, or Cloudflare deployment configuration were changed.

## Validation
- Confirmed the endpoint badge markup and its dedicated CSS rules are removed.
- Confirmed all relative imports in the changed page resolve to files in the project.
- Confirmed CSS brace structure and ZIP archive integrity.
- A production Vite build could not be run: `npm install` timed out in this environment, so dependencies were unavailable.

## Design rationale
The most useful missing affordance in the catalog was a clearly visible API Base URL that developers can copy without opening an endpoint. This is presented as a small utility row rather than another promotional section, preserving the compact developer-portal layout.
