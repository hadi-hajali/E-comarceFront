# Frontend implementation checklist

## Implemented and verified

- React/Vite storefront with responsive layouts, reusable product cards, cart, wishlist, product details, checkout, order confirmation, and phone/reference tracking.
- Axios integration with credentialed Sanctum CSRF/session requests; admin API routes are guarded by the backend session.
- i18next English/Arabic dictionaries, persistent language selection, RTL/LTR document direction, and locale-aware currency/date display.
- Admin dashboard, products/variants, categories, brands/tags, orders/status actions, shipping zones, media library, homepage section reorder, store settings, returns, and password update screens.
- Theme tokens accept only validated color values and approved fonts; content is rendered as escaped React text.
- ESLint, Vitest tests, and Vite production build pass locally.

## Implemented but not yet verified

- Live browser connection to a MySQL-backed Laravel deployment.
- Sanctum login/CSRF across browser ports on an actual browser profile.
- Full mobile, keyboard-only, screen-reader, and reduced-motion review.
- End-to-end critical workflows in Playwright or another browser test runner.

## Partially implemented

- English and Arabic translations cover primary shopper actions and common admin sections. Several supporting/admin strings remain English-only.
- Homepage builder supports bilingual section titles/content and drag reorder. Image targeting and complete content variants are limited.
- Product filters expose search, category, brand, price, availability, and sale in the UI; size/color/tag filters are available through the API but do not yet have full filter controls.
- Media upload works through local storage; picker integration, alt-text editing, folders, and reference-safe deletion remain incomplete.
- Store customization includes names, descriptions, colors, fonts, contact fields, currency, and announcements. Logo/favicon, social links, hours, editable nav/footer links, and rich page editing remain incomplete.
- Invoice action opens a browser print view backed by the protected invoice API. A generated PDF template is not implemented.

## Not implemented

- Full end-to-end suite, accessibility audit, automated visual regression, and performance profiling.
- Complete translations for every hardcoded explanatory string.
- Rich HTML page editor, section-specific product targeting, advanced analytics visualization, and admin notification center interactions.
