# Syllantra User Guide

## 1. Access

Open the deployed Syllantra frontend in a modern browser. Use `/login` for existing accounts or `/register` to submit an institution onboarding request.

Public onboarding creates a pending organization and an organization administrator account. The account is not intended for normal use until a super administrator approves the organization.

## 2. Roles

### Super administrator

Use the Super Admin area to:

- view platform statistics;
- list and create organizations;
- open organization details;
- approve or reject pending organizations;
- manage platform users;
- change profile information.

### Organization administrator

Use the Organization Admin area to:

- view institution dashboard summaries;
- manage students;
- manage teachers and staff;
- create classes and divisions;
- maintain subjects;
- maintain weekly timetables;
- mark and review attendance;
- export attendance reports;
- update institution settings.

### Teacher

Use the teacher navigation to:

- view the institution dashboard;
- mark attendance;
- view student records;
- view the timetable.

## 3. Institution setup

An organization administrator should configure the institution in this order:

1. update the organization profile;
2. create class divisions;
3. create subjects;
4. create teacher accounts;
5. add the teacher assignments and timetable slots;
6. enroll students;
7. begin daily attendance marking.

## 4. Student management

Open **Students** to search and filter records or add a student. Required academic identifiers include an admission number and a class division. Admission numbers must be unique.

Use the edit and delete actions only after confirming that the student record is no longer needed. Deleting a student can remove related attendance records depending on database relationship behavior.

## 5. Timetable management

Open **Timetable & Schedule** and select or create a period. A slot requires:

- day;
- period number;
- start and end time;
- subject;
- teacher;
- class division.

The end time must be later than the start time. Duplicate combinations of day, period, and class division are rejected.

## 6. Marking attendance

Open **Attendance** and select:

1. a class division;
2. a date;
3. optionally, the timetable slot/class context supported by the screen.

Choose `PRESENT`, `ABSENT`, `LATE`, or `EXCUSED` for each student. Save the bulk attendance update. A summary displays present, absent, late, excused, and total marked records.

## 7. Reports

Open **Attendance Reports**. The page combines live student and attendance API data. Use the available filters, print action, or CSV export. The report is generated in the browser and is not stored as a server-side report file.

## 8. Profile and password

Open the profile route for the current role. Users can review profile details and change the password by entering and confirming a new password. Password recovery is not currently implemented; an administrator or system operator must assist with account recovery until that feature exists.
