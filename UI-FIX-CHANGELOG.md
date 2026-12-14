# SnyderAPI UI Fixes

## Scope

This update targets the React frontend and its API playground interactions. The Cloudflare Worker entrypoint, API handlers, response schemas, and endpoint paths were intentionally left unchanged.

## Changes and rationale

| Area | Change | Reason |
|---|---|---|
| API status | Navbar, homepage, and footer now show unchecked / operational / unavailable states based on `/api/status`. | A permanently green indicator falsely implied that the API had been checked and was healthy. |
| Status request | Added a 10-second timeout and accurate handling for HTTP errors, invalid JSON, and application-level error flags. | A stalled request should not leave the interface in a checking state indefinitely, and HTTP 200 alone is not sufficient proof of application health. |
| Local preview | Status checks and playground execution use local API middleware only in Vite development; preview builds on localhost target the deployed API origin. | Vite's development middleware does not automatically exist in `vite preview`, so relative `/api/*` requests can return the SPA fallback instead of JSON. |
| Playground parameters | Required parameters are checked before execution; URL and number fields use appropriate input types. | Prevents obviously invalid submissions and makes browser controls better match their parameter definitions. |
| Playground response | UI success state now considers HTTP status and the API's `status` / `operational` flags. Requests time out after 60 seconds. | Separates transport success from application success and prevents the Execute button from staying busy forever. |
| Clipboard | Added a shared clipboard helper with a fallback and only show copied feedback after a successful copy. | Clipboard access can be denied or unavailable, especially outside secure browser contexts. |
| Category filters | Selected category is reflected in the URL query string and category controls expose pressed/expanded state. | Preserves filter state on refresh and improves keyboard/screen-reader feedback. |
| Footer control | Replaced the `href="#"` scroll control with a button that appears after scrolling. | Avoids adding a meaningless fragment to the URL and prevents a floating control from occupying the interface when it is not useful. |
| Responsive CSS | Removed overlapping legacy mobile blocks and consolidated mobile/tablet behavior. Improved response/code wrapping and reduced-motion handling. | Multiple appended breakpoints were competing through CSS cascade order, making layout behavior harder to predict. |
| Toast | Added polite live-region semantics. | Makes operation feedback more accessible to assistive technology. |

## Verification

- JavaScript and JSX files passed a syntax/transpilation check using the installed TypeScript compiler.
- Plain JavaScript modules passed `node --check`.
- CSS brace/comment/string structure check passed.
- A full Vite production build and browser visual regression test were not run because npm dependencies could not be installed in this environment (the registry install timed out and the offline cache did not contain Vite dependencies).

## Files changed

- `src/App.jsx`
- `src/components/EndpointCard.jsx`
- `src/components/Footer.jsx`
- `src/components/Navbar.jsx`
- `src/components/Toast.jsx`
- `src/pages/EndpointsPage.jsx`
- `src/pages/HomePage.jsx`
- `src/styles/global.css`
- `src/utils/clipboard.js` (new)
