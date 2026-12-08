# Syllantra Frontend

Next.js application for the Syllantra education management platform. Every screen is
backed by the Syllantra NestJS API; there is no mock data layer in use.

## Stack

- **Framework**: Next.js 16 (App Router) with React 19 and TypeScript
- **Styling**: Tailwind CSS 4 with shadcn-style primitives in `src/components/ui`
- **Icons**: Lucide
- **Notifications**: Sonner
- **Branding**: centralised in `src/config/brand.ts`

## Getting started

```bash
# from the repository root
npm install
npm run dev --workspace=frontend
```

The frontend expects the backend at `http://localhost:5000` unless configured:

```bash
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the backend first (`npm run dev --workspace=backend`) so the API and its
Swagger docs at `/api` are available.

## Architecture

```
src/
├── app/
│   ├── (auth)/            # /login, /register, /forgot-password
│   ├── (public)/          # /landing
│   ├── (dashboard)/       # authenticated application shell
│   ├── providers/         # AuthProvider, OrgDataProvider
│   └── layout.tsx         # root layout + providers + metadata
├── components/            # shell, dialogs, tables, brand logo, UI primitives
├── constants/navigation.ts# role-based navigation model
├── hooks/                 # use-organization, use-users
├── lib/
│   ├── api/               # typed HTTP client and endpoint modules
│   ├── auth/              # role home + role labels
│   └── types/             # API contracts (auth, users, organization, academic)
└── proxy.ts               # request proxy for cookie-aware route protection
```

`src/mocks/` still exists in the repository but is not imported by any route or
component. It can be deleted safely.

## Authentication and sessions

- `POST /auth/login` and `POST /auth/onboard` set the httpOnly cookies
  `syllantra_access_token` and `syllantra_refresh_token`; the browser never reads tokens.
- `src/lib/api/http.ts` sends cookies with every request, normalises failures to
  `ApiError`, and retries once after a single-flight refresh.
- `AuthProvider` loads the session from `GET /auth/me` on mount, calls
  `POST /auth/refresh` when the session has expired, and exposes `login`,
  `logout`, `onboard`, `changePassword`, and `refreshUser`.
- `POST /auth/logout` clears both the Syllantra cookies and any legacy `cohort_*`
  cookies left in an old browser profile.
- `proxy.ts` performs a lightweight role check for `/org-admin` and
  `/super-admin` so unauthenticated visitors are redirected before hydration.
  All authorization decisions are still enforced by the API.

## Roles and route access

| Role | Routes | Scope |
| --- | --- | --- |
| `SUPER_ADMIN` | `/super-admin`, `/super-admin/schools`, `/super-admin/schools/new`, `/super-admin/schools/[id]`, `/super-admin/schools/[id]/edit`, `/super-admin/users`, `/super-admin/settings`, `/super-admin/profile` | Platform-wide institutions, users, and statistics |
| `ORG_ADMIN` | `/org-admin`, `/org-admin/attendance`, `/org-admin/students`, `/org-admin/teachers`, `/org-admin/class-divisions`, `/org-admin/subjects`, `/org-admin/timetable`, `/org-admin/reports`, `/org-admin/settings`, `/org-admin/profile` | Own institution only |
| `TEACHER` | `/org-admin`, `/org-admin/attendance`, `/org-admin/students`, `/org-admin/timetable`, `/org-admin/profile` | Own institution; read-only student/timetable access plus attendance marking |

`(dashboard)/layout.tsx` enforces these boundaries client-side, and the backend
guards enforce them on every request.

Institution administrators create their organization through `/register`, which
calls `POST /auth/onboard`. Super administrators create institutions with
`POST /organizations` and then create the institution administrator separately
with `POST /users`, so their own session is not replaced.

## API modules

| Module | Endpoints used |
| --- | --- |
| `auth.ts` | `POST /auth/login`, `/auth/onboard`, `/auth/refresh`, `/auth/logout`, `/auth/password`, `GET /auth/me` |
| `users.ts` | `GET/POST /users`, `GET/PUT/DELETE /users/:id`, activation and avatar routes |
| `organization.ts` | `GET/POST /organizations`, `GET/PUT/DELETE /organizations/:id`, `/organizations/current`, `/organizations/stats`, `/organizations/platform/stats`, `/organizations/platform/overview` |
| `students.ts` | Paginated student CRUD scoped to the current institution |
| `class-divisions.ts` | Paginated class/division CRUD |
| `subjects.ts` | Paginated subject CRUD |
| `timetable.ts` | `GET /timetable` plus slot create/update/delete |
| `attendance.ts` | `GET /attendance`, `/attendance/class`, `/attendance/summary`, `/attendance/student/:id`, `POST /attendance/bulk`, `PUT/DELETE /attendance/:id` |

Shared lookups (organization, statistics, class divisions, subjects, and — for
institution administrators — teachers) come from `useOrgData()` in
`src/app/providers/OrgDataProvider.tsx`.

## Data rules and constraints

- JSON dates arrive as strings; the types in `src/lib/types` reflect the API
  payloads rather than the Prisma models.
- Students have no `status`, `gender`, or `email` field. The UI only sends the
  fields the backend accepts.
- `student.attendanceRate` is `number | null`.
- Timetable `startTime` and `endTime` are ISO strings. The UI builds them from
  local `<input type="time">` values and renders them in the browser timezone.
- Attendance summary percentages count `PRESENT` records over all marked
  records; they are not a whole-school metric.
- Pagination caps are enforced by the backend (organizations/users 100, classes/
  subjects/students 200, timetable 500).
- `GET /users` is restricted to administrators, so the shared provider only
  loads teachers when the current user is an `ORG_ADMIN`.

## Routes without backend support

The backend does not expose billing, subscription, or reports endpoints. The
institution reports page at `/org-admin/reports` therefore composes real data
from `GET /attendance/summary` and `GET /students`, and exports CSV or printing
entirely in the browser. `/forgot-password` is a guidance page because the API has
no self-service reset endpoint; signed-in users can change their own password
from `/org-admin/profile`.

## Brand configuration

All product naming lives in `src/config/brand.ts`. Update that file to rebrand
the application; navigation, metadata, authentication pages, the dashboard
shell, and the landing page read from it.

## Light and dark mode

`ThemeProvider` (`src/app/providers/ThemeProvider.tsx`) resolves the stored
`syllantra-theme` preference, falls back to the operating system setting, and toggles
the `dark` class on the document root. An inline script in the root layout applies
the preference before first paint to avoid a flash of the wrong theme.
`ThemeToggle` is available in the dashboard header, the landing page, and every
authentication page.
