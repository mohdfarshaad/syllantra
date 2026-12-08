# Syllantra System Architecture

## Application Overview

Syllantra is a TypeScript monorepo containing a Next.js frontend and a NestJS API.

```text
Syllantra/
├── apps/frontend/       React and Next.js user interfaces
├── apps/backend/        NestJS REST API and Prisma data layer
├── packages/ui/         shared UI package
├── packages/eslint-config/
└── packages/typescript-config/
```

## Frontend Architecture

The frontend uses the Next.js 16 App Router.

### Route groups

- `(public)`: landing page
- `(auth)`: login, onboarding registration, and password-recovery guidance
- `(dashboard)`: protected organization and super-administrator screens

### State and API flow

`AuthProvider` loads `GET /auth/me` and exposes the current user and authentication actions. `OrgDataProvider` loads shared organization, statistics, class, subject, and authorized teacher data.

Domain API modules under `apps/frontend/src/lib/api/` send credentialed requests through `http.ts`. The HTTP helper retries once after a refresh request and converts failed responses into `ApiError` instances.

## Backend Architecture

The API uses modules, controllers, and services:

- controller: validates route input and exposes HTTP endpoints;
- service: implements business rules and database operations;
- guard: enforces authentication, role, and permissions;
- DTO: validates request payloads;
- Prisma: translates operations to PostgreSQL queries.

The top-level [app module](../apps/backend/src/app.module.ts) installs three global guards:

1. `JwtAuthGuard`
2. `RolesGuard`
3. `PermissionsGuard`

## Domain Modules

| Module | Responsibility |
|---|---|
| Auth | registration, onboarding, login, refresh, logout, profile, password |
| Users | staff CRUD, activation, disabling, avatars |
| Organizations | institution CRUD and approval, statistics |
| Students | student CRUD and institution-scoped lookup |
| Class divisions | grade and division management |
| Subjects | subject catalog management |
| Timetable | timetable slot CRUD and constraints |
| Attendance | attendance CRUD, bulk upsert, summaries |
| Roles and permissions | decorators and authorization |

## Tenant and Authorization Model

Every authenticated user is associated with at most one organization. The API resolves that organization from the user record rather than trusting a client-supplied organization identifier. Super administrators operate across organizations.

Roles:

- `SUPER_ADMIN`: platform-wide operations
- `ORG_ADMIN`: operations for their organization
- `TEACHER`: institution reads and attendance operations

The frontend mirrors these rules for navigation and route experience. The backend remains the authorization authority.

## Data Flow

Example attendance-marking flow:

1. The teacher opens the attendance page.
2. The frontend obtains class divisions and loads students.
3. The frontend sends a bulk attendance request with the date and class context.
4. The JWT guard validates the session.
5. The permissions guard verifies the role.
6. The attendance service verifies organization scope.
7. Prisma inserts or updates records.
8. The API returns saved attendance records.
9. The frontend refreshes the summary and table.

## Key Database Constraints

- organization, class, student, subject, timetable, and report entities use UUID primary keys;
- organization names and contact fields are stored on `Organization`;
- admission numbers are globally unique;
- class divisions are unique per organization, grade, and division;
- subjects are unique per organization and name;
- timetable slots are unique by day, period, and class division;
- timetable time ranges must be valid;
- attendance is indexed by organization/date and class/date;
- refresh-token hashes are stored on the user record.

## API Documentation

Swagger is generated at runtime and served by the backend at `/api`. Environment and endpoint details are listed in [`API.md`](API.md).
