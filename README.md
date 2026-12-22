# Property Management System

A two-sided property management app, with a manager view and a tenant view, built with Next.js 14, TanStack Query v5, Tailwind CSS, Recharts, and shadcn/ui - structured as a pnpm + Turborepo monorepo.

---

## Prerequisites

- **Node.js** 18+
- **pnpm** 10.34.8 (pinned in `package.json`) - install with `npm install -g pnpm@10.34.8`

---

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/akanksha1256/PropertyManagementSystem.git
cd PropertyManagementSystem

# 2. Install dependencies
pnpm install
```

---

## Running the App

```bash
# Start the development server (runs the Next.js app via Turborepo)
pnpm dev
```

The app will be available at **http://localhost:3000**.

| Route                                     | Description                                                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| `/manager`                                | Manager dashboard - portfolio overview and payments needing attention             |
| `/manager/payments`                       | Payments across all properties, with search, filters and sorting                  |
| `/manager/properties`                     | Property list - expand a property to see its units                                |
| `/manager/properties/[id]/units/[unitId]` | Unit detail - tenant, lease, payment history                                      |
| `/manager/tenants`                        | Tenant list - search, filter, add a tenant                                        |
| `/manager/tenants/[id]`                   | Tenant profile - KYC, payment standing, history                                   |
| `/tenant`                                 | Tenant view - lease details and rent payment (fixed to Bob Martinez / `tenant-2`) |

---

## Monorepo Structure

```
PropertyManagementSystem/
├── apps/
│   └── web/                  # Next.js 14 app (pages, API routes, view components)
└── packages/
    ├── platform-types/       # snake_case wire types shared by the API routes and packages/data
    ├── tokens/               # Design system primitives
    │   └── src/
    │       ├── colors.ts     # Semantic color palette
    │       ├── strings.ts    # All user-facing copy (single source of truth)
    │       ├── fonts.ts
    │       ├── spaces.ts
    │       └── tailwindPreset.js  # Tailwind preset consumed by apps/web
    ├── data/                 # All async logic
    │   └── src/
    │       ├── types/        # camelCase client types
    │       ├── apiClient/    # API client + mappers (snake_case ↔ camelCase boundary)
    │       └── hooks/        # TanStack Query hooks (useQuery + useMutation)
    └── ui/                   # Shared components
        └── src/
            ├── Button.tsx    # shadcn-style button (cva + @base-ui/react)
            ├── DataTable.tsx
            ├── Pill.tsx
            ├── StatCard.tsx
            ├── Toast.tsx     # Sonner-based toast
            ├── Nav.tsx
            ├── Providers.tsx # QueryClientProvider + Toaster
            └── ...
```

Packages ship TypeScript source directly - `apps/web` compiles them via `transpilePackages` in `next.config.mjs`, no build step required.

---

## Mock Backend

All data lives in-memory in [`apps/web/src/platform/db/index.ts`](apps/web/src/platform/db/index.ts). API routes under `apps/web/src/app/api/` read and mutate this in-process store - no database or external service is required.

### Simulating delay

Every API route calls `withDelay()` before responding, which adds an **800 ms artificial delay** to simulate network latency. This is defined in [`apps/web/src/platform/utils.ts`](apps/web/src/platform/utils.ts):

```ts
export const DELAY_MS = 800;
```

To change the delay globally, edit `DELAY_MS` in that file.

### Triggering a forced failure

Any API endpoint can be forced to return a 500 error by appending `?fail=true` to the request URL. The `withDelay()` utility checks for this query parameter and throws before the handler runs.

**From the browser / curl:**

```bash
# Force the dashboard endpoint to fail
curl "http://localhost:3000/api/manager/dashboard?fail=true"

# Force a payments fetch to fail
curl "http://localhost:3000/api/leases/lease-1/payments?fail=true"
```

**From a TanStack Query hook (in code):** pass `fail=true` as a query param when constructing the fetch URL inside any `queryFn` or `mutationFn` - the backend will throw and TanStack Query will surface the error through `isError` / `onError`, showing the error state in the UI.

### API routes reference

| Method | Route                               | Description                                                      |
| ------ | ----------------------------------- | ---------------------------------------------------------------- |
| `GET`  | `/api/manager/dashboard`            | Portfolio stats, revenue chart, payment breakdown, property list |
| `GET`  | `/api/manager/payments`             | Payments across all properties, overdue first                    |
| `POST` | `/api/properties`                   | Create a property and its units                                  |
| `GET`  | `/api/properties/[id]`              | Property detail + units summary                                  |
| `GET`  | `/api/tenants`                      | All tenants with lease and payment status                        |
| `POST` | `/api/tenants`                      | Create a tenant                                                  |
| `GET`  | `/api/tenants/[id]`                 | Tenant profile, KYC, payment standing                            |
| `GET`  | `/api/tenants/[id]/payment-methods` | Saved payment methods for a tenant                               |
| `POST` | `/api/tenants/[id]/payment-methods` | Add a new payment method                                         |
| `POST` | `/api/leases`                       | Create a lease (replaces the unit's existing lease)              |
| `GET`  | `/api/leases/[id]/payments`         | Payment history for a lease                                      |
| `POST` | `/api/leases/[id]/pay`              | Mark a period as paid                                            |
| `POST` | `/api/leases/[id]/remind`           | Send a payment reminder                                          |

---

## Key Conventions

- **Data fetching** - every read is a `useQuery` hook, every write is a `useMutation` hook in `packages/data/src/hooks/`. No global store.
- **Optimistic updates** - mutations use `onMutate`/`onError`/`onSettled` for immediate UI feedback with automatic rollback on failure.
- **Type boundary** - `@repo/platform-types` (snake_case) ↔ `packages/data/src/types/` (camelCase, exported). Only `apiClient/mappers.ts` crosses this boundary.
- **Copy** - all user-facing strings live in `packages/tokens/src/strings.ts`. Nothing is hardcoded in components.
- **Colors** - Tailwind token classes only (`brand-*`, `neutral-*`, `success-*`, `warning-*`, `danger-*`). No hardcoded hex values in components.
- **Loading states** - every data-fetching view uses the three-guard pattern: `isLoading` → `<LoadingState>`, `isError` → `<ErrorState>`, `!data` → `<EmptyState>`.

---

## Other Commands

```bash
pnpm build        # Production build (all packages + app)
pnpm lint         # ESLint
pnpm type-check   # TypeScript check (no emit)
pnpm test         # Unit, hook and API route tests (Vitest)
pnpm test:e2e     # Browser tests (Playwright) - first run: pnpm exec playwright install chromium
```
