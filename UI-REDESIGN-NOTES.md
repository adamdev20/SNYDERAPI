# SnyderAPI UI Redesign — Final Revision

## Design direction

Keep SnyderAPI's existing obsidian/crimson visual identity. Reduce repeated marketing sections, keep the developer tools interactive, and make the endpoint catalog compact by default.

## Homepage

- Keep the hero, live API status check, code-language tabs, copy action, and category directory.
- Remove repeated ticker, stat cards, advantages, pricing, FAQ, and duplicated CTA sections.
- Keep the category directory responsive, using a compact two-column layout on mobile.

## Endpoint catalog

- `/endpoints` defaults to the **Tools** category.
- Endpoint accordions are **all collapsed** on first entry. The user opens a playground intentionally.
- Switching categories closes all endpoint playgrounds. `?cat=AI` and other explicit category query values remain supported; `?cat=All` shows grouped categories with their accordions initially closed.
- Each endpoint summary shows its HTTP method, route path, short description, and the documented no-API-key access note.
- Search supports `/` and `Ctrl/Cmd + K`, has a clear control, and responds to `Escape`. The slash shortcut does not intercept typing in parameter fields.
- Mobile category filters remain horizontally swipeable with touch scrolling and snap behavior.
- Category changes and route/back-forward navigation reset the page to the top to avoid showing a clipped catalog heading.

## Playground and response viewer

- Required parameters are validated before execution; URL parameters are checked for valid HTTP(S) URLs.
- Request URL can be copied or opened in a new tab.
- Integration snippets for JavaScript, cURL, Python, and PHP are now behind a compact disclosure row, so they do not lengthen every open playground by default.
- Response viewer formats JSON and displays HTTP status, response duration, response size, and content type when available. It supports copy and close actions.
- Existing parameter reset, execute, response, and copy interactions remain available.

## Responsive and accessibility improvements

- Maintain two-row mobile navigation, a swipeable category rail, full-width mobile request controls, and contained JSON/code scrolling.
- Add clear focus-visible styling, readable touch target sizes, and accessible labels/live regions for important controls.
- Respect reduced-motion preferences from the existing stylesheet.

## Backend impact

No files under `worker/` or `functions/api/` were changed. Endpoint handlers, API routes, response schemas, and Cloudflare Worker configuration are unchanged.

## Verification status

- All frontend `.js` and `.jsx` source files passed TypeScript transpilation/syntax diagnostics.
- `src/styles/global.css` passed PostCSS parsing.
- Full Vite production build and browser visual regression testing could not be completed: `npm install` timed out in this environment before Vite dependencies were installed.
