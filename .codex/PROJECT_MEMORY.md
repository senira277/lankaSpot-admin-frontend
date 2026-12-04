# LankaSpot Admin Frontend

## Architecture

- Standalone Next.js App Router application using TypeScript, Tailwind v4, Redux Toolkit/RTK Query, and Auth.js v5 with Keycloak.
- Admin routes live under `src/app/admin`; reviewer routes live under `src/app/reviewer`. Feature UI and orchestration are in `src/components/admin` and `src/components/reviewer`.
- Auth.js uses `ADMIN_AUTH_SECRET`, `ADMIN_AUTH_KEYCLOAK_ID`, `ADMIN_AUTH_KEYCLOAK_HOST`, and `ADMIN_AUTH_KEYCLOAK_PARAMS`, following the source frontend's Keycloak public-client flow. Backend configuration remains unprefixed as `BACKEND_API_URL` and `BACKEND_API_PARAMS`.
- Admin create and amendment endpoints are isolated in `src/lib/store/adminCreateFlowApi.ts` and `adminAmendFlowApi.ts`. Both inject endpoints into the shared `api.ts` instance.
- Reviewer queue/detail/confirmation endpoints are in `reviewerApi.ts` and inject into the same shared API instance. Reviewer screens use `TableViewer` and the existing shared loading, sign-out, and Redux/Auth.js providers.
- Catalog reads use `adminCatalogApi.ts` and `/open-retrievals/*`. The catch-all route proxy at `src/app/api/[...path]/route.ts` forwards `/admin/*`, `/reviewer/*`, and catalog paths.
- `ADMIN` or `SUPER_ADMIN` is required for `/admin` and `/api/admin/*`; `REVIEWER` is required for `/reviewer` and `/api/reviewer/*`. The areas are separately authorized in `middleware.ts`, client `ProtectedRoute`, and the server API proxy. Root routing sends reviewers to `/reviewer` and admins to `/admin`. The backend remains responsible for authorization too.
- Keycloak realm roles are exposed in the Auth.js session; access/refresh tokens remain server-side.

## Flow boundaries

- Admin create gathers customer details, then uses admin-prefixed property, media, review, plan, discount, checkout, and payment-status endpoints.
- Admin amendment loads by advertisement reference and uses admin-prefixed amendment endpoints only. Do not substitute advertiser-scoped APIs.
- Reviewer queue/detail/confirmation stays reviewer-prefixed. The review detail response may include private exact coordinates and location-consent metadata; the UI validates coordinates before copy and does not expose them through admin/public routes.
- Property/media presentation, map, invoice, and payment helpers are retained only where needed by those two flows.

Never store credentials or deployment-specific secret values here. Keep `.env.example` placeholder-only.
