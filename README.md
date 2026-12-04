# LankaSpot Admin and Reviewer Frontend

Standalone Next.js App Router application for LankaSpot’s admin and reviewer workspaces. It uses Next.js 16, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit/RTK Query, and Auth.js with Keycloak. It contains the admin hub, quote creation, advertisement amendments, reviewer queues, and advertisement review flow; it does not include the public marketplace or advertiser dashboard.

## Local setup

1. Install Node.js 22.12+ and npm.
2. Install the locked dependencies:

   ```sh
   npm ci
   ```

3. Copy `.env.example` to `.env.local` and set deployment-specific values. The example contains placeholders only. Non-backend environment names use the `ADMIN_` prefix to avoid collisions; backend variables keep their shared names.
4. Configure the Keycloak client:
   - Configure the client for the same public-client flow used by the source frontend; Auth.js uses its own `ADMIN_AUTH_SECRET` for session signing and does not send a Keycloak client secret.
   - Add `http://localhost:3000/api/auth/callback/keycloak` as the local redirect URI; add the deployed callback URI for each environment.
   - Assign admin users the realm role `ADMIN` or `SUPER_ADMIN`.
   - Assign reviewer users the realm role `REVIEWER`.
5. Start the frontend:

   ```sh
   npm run dev
   ```

   Visit `http://localhost:3000`. Signed-in `REVIEWER` users are routed to `/reviewer`; `ADMIN`/`SUPER_ADMIN` users are routed to `/admin`. Unauthenticated users continue through the sign-in flow.

The backend must be reachable at `BACKEND_API_URL` plus optional `BACKEND_API_PARAMS`, and expose its API under `/api/v1`. The frontend proxy reports a configuration error when the backend URL is unset and a gateway error when the backend cannot be reached.

## Routes and authorization

- `/admin`: hub with quote creation and amendment entry.
- `/admin/create-quote`: customer details, property details, photos, review, plan, payment, and verified completion.
- `/admin/amend-advertisement?advertisementRef=...`: amendment for reviewer-requested property and/or media changes.
- `/reviewer`: paginated review and resubmission queues, advertisement details, per-image/property decisions, and approval/rejection confirmation.
- `/sign-in`: Keycloak sign-in. Unauthenticated admin requests retain a safe local `next` path.
- `/unauthorized`: shown when the signed-in user lacks the role required by the requested workspace.

`middleware.ts`, each protected page's `ProtectedRoute`, and the server API proxy enforce distinct role boundaries: `/admin` and `/api/admin/*` require `ADMIN` or `SUPER_ADMIN`; `/reviewer` and `/api/reviewer/*` require `REVIEWER`. Neither role grants access to the other workspace. RTK Query/client state is not an authorization authority. The proxy sends the Auth.js Keycloak bearer token to protected endpoints; open retrieval catalogs are the only unauthenticated backend calls. The backend must enforce authorization independently on every protected endpoint.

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

Reviewer queue/detail/decision endpoints are declared in `src/lib/store/reviewerApi.ts`:

- `GET /reviewer/get-review-queue?page=...&size=...`
- `GET /reviewer/get-review-resubmit-queue?page=...&size=...`
- `GET /reviewer/get-advertisement-for-review?advertisementRef=...`
- `POST /reviewer/reviewer-confirmation` with advertisement status/reason, each media ID and approval status, and the quote approval status.

The backend must authorize these reviewer endpoints for the `REVIEWER` realm role and provide queue pagination, reviewer details (including exact coordinates and location-consent metadata only to authorized reviewers), and confirmation persistence. The confirmation response is expected in the standard `LankaspotResponse<T>` envelope. Admin endpoints must remain restricted to `ADMIN`/`SUPER_ADMIN`; backend enforcement is required for both role areas.

## Validation

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
```
