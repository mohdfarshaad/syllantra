# Syllantra Changelog

## [2.5.0] - Frontend Architecture & Single Source of Truth Brand Launch

### Added
- **Centralized Brand Configuration**: Created `src/config/brand.ts` as the single source of truth for the provisional application name **Syllantra**, logo text, tagline, description, and metadata.
- **Reusable BrandLogo Component**: Built `src/components/brand-logo.tsx` consuming the centralized brand config with customizable sizes and responsive variants.
- **Centralized Mock Data Architecture**: Implemented modular, typed datasets in `src/mocks/` covering Institution profile, Academic Classes, Curriculum Subjects, Faculty & Staff, Student Rosters, Timetable Schedule, and Attendance Records.
- **Reactive In-Memory Store**: Created `src/mocks/store.tsx` enabling live client-side interactions (adding students, editing staff, marking individual/bulk attendance, and modifying institution settings).
- **Attendance Workspace (`/org-admin/attendance`)**: Full attendance management with class and date selectors, real-time KPI progress bars, instant marking pills (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`), bulk updates, remarks input, and historical logs.
- **Student Management Module (`/org-admin/students`)**: Directory table with live search, class division filters, enrollment modals, and student profile dialogs.
- **Faculty Directory (`/org-admin/teachers`)**: Staff roster with department filtering, subject assignments, and add/edit dialogs.
- **Academic Structure (`/org-admin/class-divisions` & `/org-admin/subjects`)**: Class divisions and curriculum course catalogs with capacity tracking and creation dialogs.
- **Master Timetable (`/org-admin/timetable`)**: Weekly period scheduling grid with conflict-free slot assignments and print capabilities.
- **Institution Settings (`/org-admin/settings`)**: Multi-tab management for institution profile, academic year, and leadership points of contact.
- **Attendance Analytics & Reports (`/org-admin/reports`)**: Compliance audits, term comparisons, and at-risk student intervention notices.
- **Authentication Flows (`/login`, `/register`, `/forgot-password`)**: Interactive login with demo role quick-fill buttons, registration onboarding, and recovery states.
- **SaaS Landing Page (`/landing`)**: Modern showcase of the Syllantra platform.

### Scope Confirmation
- **Zero backend modifications**: No NestJS source files, controllers, services, modules, database schemas, or migrations were altered.
