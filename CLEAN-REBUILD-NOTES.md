# SnyderAPI clean rebuild notes

This rebuild starts from the uploaded `SNYDERAPI-main (4).zip` source and preserves the existing project structure, React portal, endpoint catalog, and non-TikTok downloader flows.

## Focused change

- TikTok downloads now use TikWM as the only resolver.
- Removed the direct TikTok page-hydration scraper fallback.
- Removed TikTok from the generic community-provider fallback path.
- If TikWM cannot resolve a public TikTok URL, the endpoint returns the existing structured 502 error instead of returning a raw TikTok CDN URL that may show `Access Denied` in a browser.

## Deliberately unchanged

- React/Vite frontend and styling.
- Existing endpoint names and response envelope.
- Instagram, Facebook, YouTube, X/Twitter, Pinterest, SoundCloud, and other existing provider paths.
- Cloudflare Worker + static assets architecture.

## Verification

Run locally with Node.js 20+:

```bash
npm install
npm run build
```

TikWM is an external provider, so live availability and each returned media URL still need to be verified with a public test URL in the deployed environment. No live provider success is claimed by this source-only rebuild.
