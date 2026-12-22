# Hopkid ecommerce admin panel

React, TypeScript, Vite and Tailwind. It is a browser app: all data comes from
[Hopkid-backend](https://github.com/avinashquikboom-code/Hopkid-backend) over HTTP. The database
schema and Prisma live in the backend, because a browser app must never hold database credentials.

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
```

In development, `/api` and `/uploads` are proxied to `VITE_BACKEND_PROXY_TARGET`, which defaults to
the live API. To work against a local backend:

```bash
VITE_BACKEND_PROXY_TARGET=http://localhost:5005 npm run dev
```

| Variable                    | Used for                                                                  |
| --------------------------- | ------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`         | API address built into the bundle, such as `https://api.example.com/api/v1` |
| `VITE_BACKEND_PROXY_TARGET` | Where the dev server forwards API calls                                   |

## Checks

```bash
npm run build      # type-check and production build
npm test           # unit and route tests
npm run lint
npm run format
```

## Layout

```
src/
  app/          App shell: router, route guards, sidebar entries, layout
  features/     One folder per area of the panel (orders, products, inventory, ...)
    <feature>/
      api/         Calls to the backend
      components/  Parts used only by this feature
      lib/         Constants, types and helpers
      pages/       Route components
  shared/       Code used by several features
    api/         HTTP client, session storage, query strings
    components/  Shared UI
    config/      Environment settings
    lib/         Date ranges, downloads, media URLs
    styles/      Tailwind entry and design tokens
```

- Import across folders with `@/`, for example `@/shared/api/client`.
- To add a page, put it in its feature, add a route in `src/app/router.tsx` and an entry in
  `src/app/navigation.ts`. Use the same permission in both.
- Call the backend only through `apiRequest` or `apiDownload`. They add the token, renew it when it
  expires, and turn failures into readable errors.
- [docs/api-routes.md](docs/api-routes.md) lists every backend route the panel uses.

Pushing to `main` does not deploy. The deploy workflow runs from the `production` branch.
