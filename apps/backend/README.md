# Syllantra Backend

NestJS API for the Syllantra education management platform. It provides
cookie-based authentication, institution-scoped academic data, attendance, and
platform administration over PostgreSQL via Prisma.

## Stack

- **Framework**: NestJS 11
- **ORM**: Prisma 6 with PostgreSQL
- **Auth**: JWT access and refresh tokens delivered as httpOnly cookies
- **Validation**: global `ValidationPipe` with `transform` and `whitelist`
- **Docs**: Swagger UI at `/api`
- **Uploads**: Cloudinary (avatars only)

## Getting started

```bash
npm install
npm run prisma:generate --workspace=backend
npm run prisma:migrate --workspace=backend
npm run dev --workspace=backend
```

The API listens on `http://localhost:5000` by default. Swagger is served at
`http://localhost:5000/api`.

## Environment variables

Create `apps/backend/.env`:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `JWT_ACCESS_SECRET` | Access-token signing secret (falls back to `JWT_SECRET`) |
| `JWT_REFRESH_SECRET` | Refresh-token signing secret |
| `JWT_EXPIRES_IN` | Access-token lifetime, default `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime, default `7d` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins, default `http://localhost:3000` |
| `PORT` | API port, default `5000` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

`JWT_SECRET` is still accepted as a fallback for existing deployments, but new
environments should set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.

## Modules

| Module | Location | Responsibility |
| --- | --- | --- |
| Auth | `src/core/auth` | Login, onboarding, refresh rotation, logout, current profile, password change |
| Users | `src/core/users` | Institution-scoped user management, activation, avatars, safe response projections |
| Roles & permissions | `src/core/roles-permissions` | Role decorators, permission guards, and role-to-permission mapping |
| Prisma | `src/core/prisma` | Database access |
| Cloudinary | `src/core/cloudinary` | Avatar storage |
| Organizations | `src/domains/organizations` | Institution CRUD, current institution, per-institution and platform statistics |
| Students | `src/domains/students` | Student records, admission numbers, attendance rate |
| Class divisions | `src/domains/class-divisions` | Grades and divisions per institution |
| Subjects | `src/domains/subjects` | Subject catalog per institution |
| Timetable | `src/domains/timetable` | Weekly periods with slot conflict checks |
| Attendance | `src/domains/attendance` | Daily marking, bulk upsert, summaries, updates |
| Reports | `src/domains/reports` | Module scaffold; no reporting endpoints are exposed yet |

## Authentication

- `POST /auth/login` and `POST /auth/onboard` set `syllantra_access_token` and
  `syllantra_refresh_token` httpOnly cookies. Cookies use `SameSite=None` and
  `Secure` in production.
- `POST /auth/refresh` verifies the refresh token, compares it with the bcrypt
  hash stored on the user, rotates it, and returns a new access cookie.
- `POST /auth/logout` clears the stored refresh hash and removes both current and
  legacy `cohort_*` cookies.
- `GET /auth/me` returns the sanitized current user.
- `POST /auth/password` changes the current user's password.
- Public registration (`POST /auth/register`) cannot create `SUPER_ADMIN` or
  `ORG_ADMIN` accounts. Institution administrators are created through
  `POST /auth/onboard`.

## Roles and permissions

| Role | Scope |
| --- | --- |
| `SUPER_ADMIN` | Platform-wide institutions, users, and statistics |
| `ORG_ADMIN` | Own institution only: staff, students, classes, subjects, timetable, attendance, settings |
| `TEACHER` | Own institution: attendance marking, read access to students, classes, subjects, and timetable |

Permission checks are enforced with `@RequirePermissions` plus role decorators
such as `@SuperAdminOnly`, `@AdminsOnly`, and `@OrgUsersOnly`. Handlers that
access institution data resolve the institution from the authenticated user and
reject cross-tenant identifiers.

## Data rules

- Prisma models are the source of truth for entity shape.
- Students store admission and guardian data only; there is no status, gender, or
  email column.
- Class division and subject names are unique per institution.
- Timetable slots are unique per class division, day, and period number, and
  times must be ordered.
- Attendance is unique per student, date, and optional class/timetable context;
  bulk marking upserts existing records.
- `GET /users` is available to administrators only.
- Pagination limits: organizations and users 100; class divisions, subjects, and
  students 200; timetable 500.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev --workspace=backend` | Start NestJS in watch mode |
| `npm run build --workspace=backend` | Compile to `dist` |
| `npm run start:prod --workspace=backend` | Run the compiled server |
| `npm run prisma:generate --workspace=backend` | Generate the Prisma client |
| `npm run prisma:migrate --workspace=backend` | Create and apply a development migration |
| `npm run prisma:studio --workspace=backend` | Open Prisma Studio |
| `npm test --workspace=backend` | Run unit tests |
