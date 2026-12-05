# E-comarceFront — Storefront

React 19 + Vite customer storefront and administrator UI. The backend is maintained separately in [E-comarceBack](https://github.com/hadi-hajali/E-comarceBack).

## Requirements

- Node.js 24 (Node 20.19+ also works with the selected Vite release)
- npm 10+
- The backend API at `http://localhost:8000`

## Local setup

```powershell
npm ci
Copy-Item .env.example .env
npm run dev -- --host localhost
```

Open `http://localhost:5173`. Set `VITE_API_URL` in `.env` if the API uses another URL. Keep the frontend and API on the same hostname (`localhost`) so Sanctum's session cookie and CSRF flow work across development ports.

Create the initial administrator from the backend with `php artisan store:create-admin email "Store Owner"`, then sign in at `/admin/login`.

## Main routes

- `/` dynamic storefront homepage
- `/products` searchable and filterable catalog
- `/products/:slug` product details and options
- `/cart`, `/wishlist`, `/checkout` guest shopping flow
- `/track-order` private order tracking using reference and phone
- `/admin/login` protected catalog, orders, settings, delivery, media, returns, and homepage tools

The cart and wishlist are stored in the browser. The backend recalculates order prices and stock at checkout.

## Checks

```powershell
npm run lint
npm test
npm run build
```

The current test suite covers cart persistence and product-card rendering. Full browser e2e, accessibility, and manual mobile checks remain outstanding; see [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md).
