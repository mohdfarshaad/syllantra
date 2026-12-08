# Syllantra API Reference

The API is documented interactively through Swagger at `http://localhost:5000/api`. The routes below are implemented by the NestJS controllers.

## Authentication

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user through public registration |
| POST | `/auth/onboard` | Submit institution onboarding |
| POST | `/auth/login` | Log in and set web auth cookies |
| POST | `/auth/login/mobile` | Log in and receive the API response |
| GET | `/auth/me` | Return the current user |
| GET | `/auth/validate` | Validate the current access cookie |
| POST | `/auth/refresh` | Rotate refresh credentials and set a new access cookie |
| POST | `/auth/password` | Change the current user's password |
| POST | `/auth/logout` | Clear auth cookies and refresh state |

## Organizations

| Method | Route | Purpose |
|---|---|---|
| GET | `/organizations` | List organizations |
| GET | `/organizations/platform/stats` | Platform totals |
| GET | `/organizations/platform/overview` | Platform overview |
| GET | `/organizations/current` | Current user's organization |
| GET | `/organizations/stats` | Current organization statistics |
| GET | `/organizations/:id` | Organization detail |
| POST | `/organizations/:id/approve` | Approve an organization |
| POST | `/organizations/:id/reject` | Reject an organization |
| POST | `/organizations` | Create an organization |
| PUT | `/organizations/current` | Update current organization |
| PUT | `/organizations/:id` | Update an organization |
| DELETE | `/organizations/:id` | Delete an organization |

## Users

| Method | Route | Purpose |
|---|---|---|
| GET | `/users` | List institution users |
| GET | `/users/:id` | Get a user |
| POST | `/users` | Create a user |
| PUT | `/users/:id` | Update a user |
| POST | `/users/:id/avatar/upload` | Upload an avatar |
| PUT | `/users/:id/disable` | Disable a user |
| PUT | `/users/:id/activate` | Activate a user |
| DELETE | `/users/:id` | Delete a user |

## Students

| Method | Route | Purpose |
|---|---|---|
| GET | `/students` | Paginated student list |
| GET | `/students/:id` | Student detail |
| POST | `/students` | Create a student |
| PUT | `/students/:id` | Update a student |
| DELETE | `/students/:id` | Delete a student |

## Class divisions

| Method | Route | Purpose |
|---|---|---|
| GET | `/class-divisions` | Paginated class division list |
| GET | `/class-divisions/:id` | Class division detail |
| POST | `/class-divisions` | Create a class division |
| PUT | `/class-divisions/:id` | Update a class division |
| DELETE | `/class-divisions/:id` | Delete a class division |

## Subjects

| Method | Route | Purpose |
|---|---|---|
| GET | `/subjects` | Paginated subject list |
| GET | `/subjects/:id` | Subject detail |
| POST | `/subjects` | Create a subject |
| PUT | `/subjects/:id` | Update a subject |
| DELETE | `/subjects/:id` | Delete a subject |

## Timetable

| Method | Route | Purpose |
|---|---|---|
| GET | `/timetable` | List timetable slots |
| GET | `/timetable/:id` | Timetable slot detail |
| POST | `/timetable` | Create a timetable slot |
| PUT | `/timetable/:id` | Update a timetable slot |
| DELETE | `/timetable/:id` | Delete a timetable slot |

## Attendance

| Method | Route | Purpose |
|---|---|---|
| GET | `/attendance` | List attendance records |
| GET | `/attendance/class` | Class attendance records |
| GET | `/attendance/summary` | Attendance summary |
| GET | `/attendance/student/:studentId` | Student attendance history |
| POST | `/attendance` | Create an attendance record |
| POST | `/attendance/bulk` | Bulk insert or update |
| PUT | `/attendance/:id` | Update a record |
| DELETE | `/attendance/:id` | Delete a record |

## Pagination and common limits

- organizations: 100
- users: 100
- class divisions: 200
- subjects: 200
- students: 200
- timetable: 500

## Authentication format

Web clients authenticate with `syllantra_access_token` and `syllantra_refresh_token` httpOnly cookies. Mobile clients can use the returned JWT through the Authorization header where supported. Cookies are scoped to `/` and `/auth` respectively by the backend cookie configuration.
