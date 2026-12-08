# Syllantra Academic Project Report

## 1. Abstract

Syllantra is a full-stack, multi-tenant education management platform for schools and colleges. It provides institution onboarding, role-based access, student and staff management, academic class and subject configuration, timetable scheduling, and daily attendance tracking. The system is implemented with Next.js and React on the frontend, NestJS on the backend, Prisma with PostgreSQL for persistence, and Cloudinary for avatar storage.

The project separates platform administration from institution administration and teacher operations. Each institution is treated as a tenant: organization identifiers are resolved from the authenticated user, and API operations are restricted to the tenant to prevent cross-institution access.

## 2. Problem Statement

Educational institutions commonly maintain disconnected records for students, teachers, classes, subjects, timetables, and attendance. Manual registers increase duplication and make historical reporting difficult. A central platform is therefore needed to:

- maintain consistent institutional records;
- allow authorized staff to access only appropriate data;
- provide a shared weekly timetable;
- record attendance by date and class;
- generate basic attendance summaries;
- support multiple institutions without sharing data across tenants.

## 3. Scope

### In scope

- Institution onboarding and approval
- Super-administrator, organization-administrator, and teacher roles
- Organization profile and platform statistics
- Staff and student records
- Class divisions and subjects
- Weekly timetable periods
- Daily and bulk attendance
- Attendance summaries and browser-based reports
- Authentication, password change, avatar upload, and role-based navigation

### Out of scope

- Billing and subscriptions
- Mobile application delivery
- Browser push notifications
- External SMS or email delivery
- Server-generated report files
- A self-service password-reset workflow
- Timetable conflict notifications outside the API validation rules

## 4. Objectives

1. Design a secure multi-tenant REST API.
2. Apply role and permission controls consistently.
3. Represent academic entities in a normalized relational database.
4. Build responsive dashboards for three user roles.
5. Prevent duplicate timetable slots and invalid time ranges.
6. Support both individual and bulk attendance updates.
7. Present real attendance data and exports through the frontend.
8. Document setup, operation, APIs, testing, and future work.

## 5. System Users

| User | Responsibilities |
|---|---|
| Super administrator | Create, review, approve, and manage organizations and platform users |
| Organization administrator | Manage the institution profile, staff, students, classes, subjects, timetable, attendance, and reports |
| Teacher | View assigned schedule and student lists, and mark attendance |

## 6. Functional Modules

### 6.1 Authentication and onboarding

The backend accepts web login credentials, issues httpOnly access and refresh cookies, and exposes the current session to both applications. Refresh tokens are stored as bcrypt hashes and are rotated after use. Institution onboarding creates an organization in `PENDING` state and requires a super-administrator approval before normal sign-in operations can proceed.

### 6.2 Organization management

Super administrators can list, create, update, approve, reject, and delete organizations. Organization administrators can retrieve and update their current institution profile. The API provides institution-level and platform-level statistics.

### 6.3 User management

Administrators can create, search, update, activate, disable, and delete institution users. The API supports separate teacher and organization-user contexts and provides avatar upload through Cloudinary.

### 6.4 Student management

Student records include name, roll number, admission number, date of birth, guardian details, admission date, image, and class division. Admission numbers are unique across the system. Pagination is limited to 200 records per request.

### 6.5 Class and subject management

Class divisions combine a grade level and division name into a full name. Names are unique within an organization. Subjects include a name and optional code and are also unique within an organization.

### 6.6 Timetable

The timetable stores day, period number, start and end time, subject, teacher, and class division. The backend rejects invalid time ranges and duplicate class/period combinations. The frontend presents the timetable in a weekly schedule and supports class and day filters.

### 6.7 Attendance

Attendance supports `PRESENT`, `ABSENT`, `LATE`, and `EXCUSED` statuses. It can be filtered by class, date, and student. Bulk marking upserts attendance records for a class or timetable context. Summaries calculate present records as a percentage of marked records.

### 6.8 Reports

The reports interface currently combines live student and attendance-summary API responses in the browser. Users can filter the displayed data and export CSV or print a report. The Prisma `Report` model exists, but no asynchronous server-generated report endpoint is implemented.

## 7. System Architecture

Syllantra uses a client-server architecture:

```text
Browser
  |
  | HTTP, JSON, httpOnly cookies
  v
Next.js frontend
  |
  | REST API
  v
NestJS backend
  |
  | Prisma ORM
  v
PostgreSQL

NestJS backend ---- Cloudinary ---- Avatar storage
```

The frontend routes are organized with Next.js App Router groups for public, authentication, and dashboard views. The backend follows NestJS modules, controllers, and services. Domain code is separated from cross-cutting authentication, authorization, Prisma, and uploads.

## 8. Database Design

Core entities are:

- `Organization`
- `User`
- `ClassDivision`
- `Student`
- `Subject`
- `TimeTable`
- `Attendance`
- `Report`

Important relationships include:

- an organization has users, classes, subjects, and reports;
- a class division belongs to one organization and contains students;
- a student belongs to one class division;
- a timetable slot references subject, teacher, and class division;
- attendance references a student and may reference timetable and class context;
- reports reference an organization and the user who requested them.

The full source of truth is [`../apps/backend/prisma/schema.prisma`](../apps/backend/prisma/schema.prisma).

## 9. Security Design

- JWT access and refresh credentials are stored in httpOnly cookies.
- Access tokens and refresh tokens use separate secrets.
- Refresh tokens are rotated and stored as hashes.
- CORS is configured through `CORS_ORIGIN`.
- The backend applies a global validation pipe with transformation and property whitelisting.
- Global JWT, role, and permissions guards are registered in `AppModule`.
- Public route decorators allow only explicitly unauthenticated operations.
- Institution data is scoped using the authenticated user's organization.
- The frontend proxy and route layouts improve navigation but do not replace backend authorization.

## 10. Technology Stack

| Layer | Technology |
|---|---|
| Frontend framework | Next.js 16, React 19 |
| Frontend language | TypeScript |
| Styling | Tailwind CSS 4 |
| UI components | Radix primitives and Lucide icons |
| Notifications | Sonner |
| Backend framework | NestJS 11 |
| API documentation | Swagger / OpenAPI |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Authentication | Passport JWT, bcrypt |
| File storage | Cloudinary |
| Monorepo tooling | npm workspaces and Turborepo |

## 11. Non-Functional Requirements

- **Security:** tenant separation and server-side authorization
- **Usability:** role-specific navigation and responsive interfaces
- **Maintainability:** domain modules and centralized API clients
- **Reliability:** database constraints and DTO validation
- **Portability:** environment variables and workspace scripts
- **Performance:** paginated API requests and indexed database queries

## 12. Testing Strategy

The backend contains Jest unit and controller test specifications for authentication, users, organizations, students, classes, subjects, timetable, attendance, Prisma, and Cloudinary. E2E infrastructure is present in `apps/backend/test`. Frontend automated tests are not currently configured.

Verification should cover:

- access and role restrictions;
- tenant isolation;
- CRUD operations;
- timetable range and conflict validation;
- attendance bulk upsert behavior;
- login, refresh, logout, and password change;
- frontend build and lint;
- database migrations.

See [`TESTING.md`](TESTING.md).

## 13. Deployment

The project can be run locally with npm and PostgreSQL. Production deployment requires:

1. a PostgreSQL database;
2. separate access and refresh secrets;
3. an explicit production frontend origin;
4. Cloudinary credentials if avatars are enabled;
5. a built frontend and backend;
6. a reverse proxy or hosting platform that supports credentialed cookies.

See [`INSTALLATION.md`](INSTALLATION.md).

## 14. Results and Limitations

The implemented system provides a working role-based education workflow rather than a static prototype. Real records are loaded from the API for dashboards, student management, timetable, attendance, and reports. No frontend mock store is used by the routes.

Current limitations include:

- no asynchronous report worker or server-generated report files;
- no password-reset delivery flow;
- no dedicated automated frontend test suite;
- no mobile application;
- attendance uniqueness is enforced primarily by application behavior rather than a complete Prisma composite uniqueness constraint;
- report functionality depends on browser calculations and browser export.

## 15. Conclusion

Syllantra demonstrates the design and implementation of a multi-tenant academic administration system. The combination of role-based authorization, relational modeling, tenant-scoped services, cookie authentication, and App Router interfaces supports the core workflows of an institution. The modular architecture provides a foundation for audit logs, messaging, scheduling automation, and server-generated academic reports in future releases.

## 16. Future Enhancements

- Add attendance and report audit trails
- Add server-generated PDF and Excel reports
- Add email/SMS notifications
- Add password recovery and MFA
- Add teacher-subject assignment models
- Add academic terms and grading
- Add stronger database constraints and migrations
- Add frontend component and end-to-end tests
- Add deployment configuration and CI/CD
