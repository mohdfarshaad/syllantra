# Syllantra Testing and Quality Guide

## Existing test structure

The backend includes Jest specifications for:

- authentication
- users
- organizations
- students
- class divisions
- subjects
- timetable
- attendance
- Prisma
- Cloudinary

An E2E setup exists at `apps/backend/test/app.e2e-spec.ts`.

## Run backend unit tests

```powershell
npm test --workspace=backend
```

Run coverage:

```powershell
npm run test:cov --workspace=backend
```

Run watch mode:

```powershell
npm run test:watch --workspace=backend
```

## Run backend E2E tests

```powershell
npm run test:e2e --workspace=backend
```

The repository's current E2E specification expects a root `Hello World!` route that is not registered by `AppModule`. It should be updated or removed before relying on the E2E suite as a deployment gate.

## Build and lint

Run all workspace checks:

```powershell
npm run build
npm run lint
npm run check-types
```

Run the frontend build directly:

```powershell
npm run build --workspace=frontend
npm run lint --workspace=frontend
```

Run the backend build directly:

```powershell
npm run build --workspace=backend
npm run lint --workspace=backend
```

## Suggested academic verification cases

| Area | Test case | Expected result |
|---|---|---|
| Authentication | Login with valid credentials | Access and refresh cookies are set |
| Authentication | Login with invalid credentials | Unauthorized response |
| Refresh | Use a valid refresh cookie | Refresh token is rotated |
| Refresh | Reuse an old refresh token | Request is rejected |
| Tenant isolation | Teacher requests another organization | Cross-tenant data is rejected |
| Roles | Teacher creates a subject | Forbidden or insufficient permission |
| Organization | Approve pending organization | Organization becomes approved and account access proceeds |
| Student | Create duplicate admission number | Validation or uniqueness error |
| Class | Create duplicate grade/division | Conflict or validation error |
| Subject | Create duplicate subject name | Conflict or validation error |
| Timetable | End time before start time | Rejected |
| Timetable | Duplicate day/period/class slot | Rejected |
| Attendance | Bulk mark students | Records are created or updated |
| Attendance | Calculate summary | Present percentage is based on marked records |
| Frontend | Open route without session | Redirected to login |
| Frontend | Open route with wrong role | Redirected or denied |

## Quality recommendations

- Repair and expand E2E coverage before production deployment.
- Add frontend tests for authentication, route guards, and core CRUD forms.
- Add test coverage for cross-tenant identifier access.
- Add database migration testing using a disposable PostgreSQL instance.
- Run lint and build in CI for every pull request.

## Current validation status

Prisma generation succeeds and is required before backend type-checking. Current
workspace builds still report source-level TypeScript issues:

- backend: Express cookie typing in the refresh strategy and attendance bulk
  transaction result typing;
- frontend: API query types do not satisfy `Record<string, QueryValue>`, and
  `OrganizationOverview.todayAttendance` needs to match `AttendanceSummary`.

These items should be resolved before treating the builds as release gates.
