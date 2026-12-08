# Syllantra — Education Management Platform

Syllantra is a multi-tenant education management platform for schools and colleges.
Platform administrators oversee institutions, institution administrators manage
their own staff and academic data, and teachers work within their institution's
attendance and timetable workflows.

## Screenshots

### Super Admin Dashboard
![Super Admin Dashboard](docs/screenshots/super_admin_dashboard.png)

### Institution Admin Dashboard
![Institution Admin Dashboard](docs/screenshots/org_admin_dashboard.png)

### Teacher Dashboard
![Teacher Dashboard](docs/screenshots/teacher_dashboard.png)

### Timetable Management
![Timetable Management](docs/screenshots/timetable.png)

### Attendance Management
![Attendance Management](docs/screenshots/attendance.png)

## Repository layout

```
Syllantra/
├── apps/
│   ├── frontend/            # Next.js 16 App Router application
│   │   ├── src/app/         # auth, public, and dashboard route groups
│   │   ├── src/lib/api/     # typed API client and endpoint modules
│   │   ├── src/lib/types/   # shared API contracts
│   │   └── src/config/      # central brand configuration
│   └── backend/             # NestJS 11 + Prisma + PostgreSQL API
│       ├── src/core/        # auth, users, roles/permissions, Prisma, Cloudinary
│       ├── src/domains/     # organizations, students, classes, subjects, timetable, attendance
│       └── prisma/          # schema and migrations
├── packages/                # shared TypeScript and ESLint configuration
└── package.json             # npm workspaces + Turborepo
```

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 14 or newer
- A Cloudinary account if avatar uploads are used

## Setup

```bash
npm install
```

Configure the backend environment (see `apps/backend/README.md`), then apply the
database schema:

```bash
npm run prisma:generate --workspace=backend
npm run prisma:migrate --workspace=backend
```

Create the frontend environment file:

```bash
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start both applications from the repository root:

```bash
npm run dev
```

- Frontend: `http://localhost:3000`
- API: `http://localhost:8000`
- Swagger documentation: `http://localhost:8000/api`

## Roles

| Role | Responsibility |
| --- | --- |
| `SUPER_ADMIN` | Manages institutions and platform-level user accounts; views platform statistics |
| `ORG_ADMIN` | Manages one institution: staff, students, classes, subjects, timetable, attendance, reports, and settings |
| `TEACHER` | Works within one institution: marks attendance and views students, timetable, and their profile |

Institution administrators self-register through `/register`, which creates the
organization and its administrator account together. Super administrators create
institutions and their administrators from the super-admin console.

## Authentication

Authentication uses httpOnly cookies (`syllantra_access_token`,
`syllantra_refresh_token`) with refresh-token rotation. Access is enforced by NestJS
guards and permissions on every endpoint; the frontend only mirrors those rules
to avoid dead-end screens.

## Documentation

- **Academic project report**: [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md)
- **System architecture**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **API reference**: [`docs/API.md`](docs/API.md)
- **Installation and deployment guide**: [`docs/INSTALLATION.md`](docs/INSTALLATION.md)
- **User guide**: [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)
- **Testing and quality**: [`docs/TESTING.md`](docs/TESTING.md)
- Frontend details, route map, and API coverage: [`apps/frontend/README.md`](apps/frontend/README.md)
- Backend modules, environment variables, and endpoints: [`apps/backend/README.md`](apps/backend/README.md)

## Brand configuration

Frontend naming is centralised in
[`apps/frontend/src/config/brand.ts`](apps/frontend/src/config/brand.ts) and the
backend equivalent is `apps/backend/src/shared/config/brand.ts`. Update both to
rebrand the deployment.
