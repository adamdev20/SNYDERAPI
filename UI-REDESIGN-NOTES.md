# SnyderAPI UI Redesign

## Goals

Reduce homepage clutter without removing the useful interactive parts, preserve mobile usability, and make the Tools category the default view when `/endpoints` is opened without a category query.

## What changed

### Homepage
- Kept the hero section, live API status check, language tabs (JavaScript, cURL, Python, PHP), and copy-snippet interaction.
- Kept the clickable API category directory and endpoint counts.
- Removed the moving endpoint ticker because it repeated endpoint paths without adding a useful action.
- Removed the four-statistic card row because the same facts were already stated in the hero and catalog.
- Removed the platform advantages grid, single-tier pricing block, FAQ block, and repeated bottom CTA. Their messages duplicated the hero, category cards, and endpoint playground.
- Changed mobile category cards to a compact two-column grid; category cards remain full clickable links.
- Added an IntersectionObserver fallback so reveal cards remain visible in browsers without IntersectionObserver.

### Endpoint catalog
- `/endpoints` now defaults to `cat=Tools` in app state when no `cat` query parameter is supplied.
- The first Tools endpoint is expanded when the page first opens.
- Selecting another category automatically expands that category's first endpoint.
- Selecting `All` still displays every category and opens the Tools group by default.
- Explicit URLs such as `/endpoints?cat=AI` and `/endpoints?cat=All` continue to select those categories.

## Files changed
- `src/App.jsx`
- `src/pages/HomePage.jsx`
- `src/pages/EndpointsPage.jsx`
- `src/styles/global.css`

## Backend impact
No files under `worker/` or `functions/api/` were changed. Endpoint handlers and API routing remain untouched.

## Validation
- JSX/JavaScript parse checks passed for the modified pages and shared components.
- CSS delimiter-balance check passed.
- Full Vite production build was not run because `npm install` timed out in this environment before Vite dependencies could be installed.
