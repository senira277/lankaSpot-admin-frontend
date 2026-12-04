# Copilot instructions

## Commands

Run from the repository root with Node.js 22.12+ and npm:

```sh
npm ci
npm run dev                 # Next.js dev server on port 3001
npm run lint                # ESLint
npx tsc --noEmit            # TypeScript check
npm test                    # Vitest suite
npm test -- src/lib/auth/roles.test.ts  # Run one test file
npm run build               # Production build
```

Use `.env.example` to configure local environment variables; do not copy deployment-specific values into source or instruction files.

## Architecture

- This is a standalone Next.js App Router frontend for LankaSpot’s admin and reviewer workspaces. Route entry points are in `src/app`; feature UI and workflow orchestration live in `src/components/admin` and `src/components/reviewer`. The root layout provides the Redux store and Auth.js session bootstrap.
- Admin quote creation and advertisement amendment are distinct workflows. Their UI keeps in-progress form state locally, while shared pricing, invoice, payment, listing-preview, and location logic lives in `src/lib/admin-flow`.
- Authentication uses Auth.js with Keycloak. Realm roles are added to the server-managed session; access and refresh tokens are not exposed to client components. `/admin` and `/api/admin/*` require `ADMIN` or `SUPER_ADMIN`; `/reviewer` and `/api/reviewer/*` require `REVIEWER`. These boundaries are checked in middleware, protected routes, and the server API proxy. The backend must enforce authorization independently.
- `src/app/api/[...path]/route.ts` is the server-side backend proxy. It forwards admin and reviewer requests with the Keycloak bearer token and permits only GET requests to `/open-retrievals/*`. Backend origin and optional API prefix come from `BACKEND_API_URL` and `BACKEND_API_PARAMS`.
- Redux Toolkit and RTK Query are initialized in `src/lib/store/api.ts` and `src/lib/store/index.ts`. Feature API modules inject typed endpoints into that shared API instance; components use generated hooks. Admin create, amendment, catalog, and reviewer endpoints are kept in their corresponding `src/lib/store/*Api.ts` modules.

## Repository conventions

- Keep admin, reviewer, and open-retrieval calls on their matching backend path families. In particular, amendments use `/admin/*`; do not route them through advertiser endpoints. Keep reviewer queue, detail, and confirmation calls under `/reviewer/*`.
- Define request/response shapes alongside the API feature that owns them, reusing shared response and quote/media types from `src/lib/store/adminFlowTypes.ts` where applicable. Backend responses commonly use the `LankaspotResponse<T>` envelope.
- Use `hasRoleForArea` from `src/lib/auth/roles.ts` for area authorization: `SUPER_ADMIN` is accepted for the admin area, but does not imply reviewer access.
- Use the typed Redux hooks from `src/lib/store/hooks.ts` rather than untyped React Redux hooks.
- Follow the existing route composition: App Router pages select the workspace UI, while client components implement interactive flows and use RTK Query for backend state.
