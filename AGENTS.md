# REGEN Project Guide

## Architecture

This is a build-free static website. Every top-level HTML file is a directly deployable page. Shared presentation and behavior live in `assets/`.

## Key directories and files

- `index.html`: primary landing page
- `products.html`, `cart.html`, `order-confirmation.html`: storefront flow
- `join.html`: waitlist page
- `why-regen.html`, `how-it-works.html`, `mission.html`, `roadmap.html`, `faq.html`: brand and education pages
- `assets/style.css`: global tokens, components, page layouts, animations, and responsive rules
- `assets/app.js`: mobile navigation, forms, cart, checkout, confirmation, FAQ, counters, and optional integrations
- `assets/logo.png`: shared brand mark
- `netlify.toml`: static publish and asset-header configuration

## Conventions

- Keep page files at the project root so existing relative links remain valid.
- Reuse existing CSS classes and design tokens before adding page-specific styles.
- Keep shared navigation and footer markup consistent across all pages.
- Use semantic HTML, labeled controls, visible keyboard focus, and responsive layouts.
- Keep JavaScript dependency-free unless a new feature clearly requires otherwise.
- Preserve cart keys and data attributes used by `assets/app.js` when editing product or checkout markup.
- Do not place credentials or integration secrets in client-side files.

## Non-obvious decisions

- Cart state intentionally uses `localStorage`; it is device- and browser-specific.
- Waitlist and order integrations are optional and remain inactive until their public form endpoints are configured in `assets/app.js`.
- WhatsApp ordering and the homepage video are also opt-in through constants in `assets/app.js`.
- There is no compile or build phase; Netlify publishes the repository root directly.
