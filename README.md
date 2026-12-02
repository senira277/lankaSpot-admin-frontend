# LankaSpot Admin Frontend

Standalone Next.js App Router application for the LankaSpot admin workspace. It uses Next.js 15, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit/RTK Query, and Auth.js with Keycloak. This project contains the admin hub, quote creation, and advertisement amendments; it does not include public marketplace, advertiser dashboard, or reviewer pages.

## Local setup

1. Install Node.js 22.12+ and npm.
2. Install the locked dependencies:

   ```sh
   npm ci
   ```

3. Copy `.env.example` to `.env.local` and set deployment-specific values. The example contains placeholders only.
4. Configure the Keycloak client:
   - Use a confidential client compatible with the Auth.js Keycloak provider.
   - Add `http://localhost:3000/api/auth/callback/keycloak` as the local redirect URI; add the deployed callback URI for each environment.
   - Assign users the realm role `ADMIN` or `SUPER_ADMIN`.
5. Start the frontend:

   ```sh
   npm run dev
   ```

   Visit `http://localhost:3000`. The root route redirects to `/admin`.

The backend must be reachable at `BACKEND_API_URL` plus optional `BACKEND_API_PARAMS`, and expose its API under `/api/v1`. The frontend proxy reports a configuration error when the backend URL is unset and a gateway error when the backend cannot be reached.

## Routes and authorization

- `/admin`: hub with quote creation and amendment entry.
- `/admin/create-quote`: customer details, property details, photos, review, plan, payment, and verified completion.
- `/admin/amend-advertisement?advertisementRef=...`: amendment for reviewer-requested property and/or media changes.
- `/sign-in`: Keycloak sign-in. Unauthenticated admin requests retain a safe local `next` path.
- `/unauthorized`: shown when the signed-in user lacks an admin role.

`middleware.ts`, each protected page's `ProtectedRoute`, and the server API proxy enforce the ADMIN/SUPER_ADMIN boundary. RTK Query/client state is not an authorization authority. The proxy sends the Auth.js Keycloak bearer token to admin endpoints; open retrieval catalogs are the only unauthenticated backend calls. The backend must enforce authorization independently on every `/admin/*` endpoint.

## Backend API dependencies

Admin create endpoints use the `/admin/*` paths declared in `src/lib/store/adminCreateFlowApi.ts`. Amendment uses ADMIN-prefixed equivalents of the existing amendment API:

- `GET /admin/get-advertisement?advertisementRef=...`
- `POST /admin/amend-property-info`
- `POST /admin/amend-upload-media`
- `DELETE /admin/amend-remove-media`
- `PATCH /admin/media/amend-change-primary`
- `PATCH /admin/media/amend-set-all-media-primary-false`
- `POST /admin/amend-review-quote`

The admin amendment endpoints must be available on the backend, including the admin-scoped advertisement lookup; the frontend does not call `/advertiser/*`. Catalog queries use `GET /open-retrievals/*`.

## Validation

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
```
