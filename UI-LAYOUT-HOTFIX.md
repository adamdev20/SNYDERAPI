# SnyderAPI UI Layout Hotfix

## Issues addressed

### 1. Footer actions looked overlapped in the supplied screenshot
- Replaced the compact footer's inline layout styles with named layout classes.
- Moved the WhatsApp channel and Home links onto a separate row beneath the copyright line.
- Added wrapping, consistent spacing, and minimum tap height for narrow screens.
- The screenshot also contains the Windows `Activate Windows` desktop watermark. That watermark is rendered by Windows over the browser and is not part of SnyderAPI; positioning the footer links on their own left-aligned row keeps the website text away from that overlay.

### 2. Category changes shifted the page
- Removed the explicit smooth `window.scrollTo()` from category selection. Category pills are in-page filters and should not move the viewport when selected.
- Added `scrollbar-gutter: stable` to the document root so the content width remains consistent when a category's content changes page height and the vertical scrollbar appears or disappears.

## Files changed
- `src/components/Footer.jsx`
- `src/pages/EndpointsPage.jsx`
- `src/styles/global.css`

## Not changed
- `worker/`
- `functions/api/`
- API endpoint handlers and response contracts
- Cloudflare deployment configuration

## Validation
- Source-level JSX/JavaScript parsing and relative-import checks were performed after the patch.
- A production Vite build was not run because dependencies are not installed in this environment. Run `npm install` and `npm run build` locally before deployment.
