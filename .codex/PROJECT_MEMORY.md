# LankaSpot Admin Frontend

## Architecture

- Standalone Next.js App Router application using TypeScript, Tailwind v4, Redux Toolkit/RTK Query, and Auth.js v5 with Keycloak.
- Admin routes live under `src/app/admin`; feature UI and orchestration are in `src/components/admin`.
- Admin create and amendment endpoints are isolated in `src/lib/store/adminCreateFlowApi.ts` and `adminAmendFlowApi.ts`. Both inject endpoints into the shared `api.ts` instance.
- Catalog reads use `adminCatalogApi.ts` and `/open-retrievals/*`. The catch-all route proxy at `src/app/api/[...path]/route.ts` forwards only `/admin/*` and catalog paths.
- `ADMIN` or `SUPER_ADMIN` is required in `middleware.ts`, client `ProtectedRoute`, and server API proxy. The backend remains responsible for authorization too.
- Keycloak realm roles are exposed in the Auth.js session; access/refresh tokens remain server-side.

## Flow boundaries

- Admin create gathers customer details, then uses admin-prefixed property, media, review, plan, discount, checkout, and payment-status endpoints.
- Admin amendment loads by advertisement reference and uses admin-prefixed amendment endpoints only. Do not substitute advertiser-scoped APIs.
- Property/media presentation, map, invoice, and payment helpers are retained only where needed by those two flows.

Never store credentials or deployment-specific secret values here. Keep `.env.example` placeholder-only.
