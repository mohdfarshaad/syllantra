import {
  AttendanceStatus,
  OrganizationStatus,
  OrgType,
  PrismaClient,
  Role,
  ReportStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const demoPassword = 'DemoPass123!';
const demoOrganizationId = '00000000-0000-4000-8000-000000000001';

async function seed() {
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  const organization = await prisma.organization.upsert({
    where: { id: demoOrganizationId },
    update: {
      title: 'Demo Academy',
      type: OrgType.SCHOOL,
      email: 'contact@demo-academy.example',
      phone: '+1-555-0100',
      website: 'https://demo-academy.example',
      address: '100 Learning Lane',
      city: 'Springfield',
      state: 'CA',
      postalCode: '90001',
      country: 'United States',
      principalName: 'Jordan Lee',
      adminName: 'Alex Morgan',
      adminEmail: 'admin@demo-academy.example',
      academicYear: '2026-2027',
      timezone: 'America/Los_Angeles',
      status: OrganizationStatus.APPROVED,
    },
    create: {
      id: demoOrganizationId,
      title: 'Demo Academy',
      type: OrgType.SCHOOL,
      email: 'contact@demo-academy.example',
      phone: '+1-555-0100',
      website: 'https://demo-academy.example',
      address: '100 Learning Lane',
      city: 'Springfield',
      state: 'CA',
      postalCode: '90001',
      country: 'United States',
      principalName: 'Jordan Lee',
      adminName: 'Alex Morgan',
      adminEmail: 'admin@demo-academy.example',
      academicYear: '2026-2027',
      timezone: 'America/Los_Angeles',
      status: OrganizationStatus.APPROVED,
    },
  });

  const users = [
    {
      fullName: 'Demo Platform Administrator',
      username: 'demo-superadmin',
      email: 'superadmin@demo-academy.example',
      role: Role.SUPER_ADMIN,
      organizationId: null,
    },
    {
      fullName: 'Alex Morgan',
      username: 'demo-admin',
      email: 'admin@demo-academy.example',
      role: Role.ORG_ADMIN,
      organizationId: organization.id,
    },
    {
      fullName: 'Taylor Brooks',
      username: 'demo-teacher',
      email: 'teacher@demo-academy.example',
      role: Role.TEACHER,
      organizationId: organization.id,
    },
    {
      fullName: 'Priya Nair',
      username: 'demo-teacher-priya',
      email: 'priya.nair@demo-academy.example',
      role: Role.TEACHER,
      organizationId: organization.id,
    },
    {
      fullName: 'Daniel Kim',
      username: 'demo-teacher-daniel',
      email: 'daniel.kim@demo-academy.example',
      role: Role.TEACHER,
      organizationId: organization.id,
    },
  ];

  const seededUsers = new Map<string, { id: string }>();
  for (const user of users) {
    const seededUser = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        ...user,
        passwordHash,
        isActive: true,
      },
      create: {
        ...user,
        passwordHash,
        isActive: true,
      },
      select: { id: true },
    });
    seededUsers.set(user.email, seededUser);
  }

  const classA = await prisma.classDivision.upsert({
    where: {
      organizationId_gradeLevel_divisionName: {
        organizationId: organization.id,
        gradeLevel: '10',
        divisionName: 'A',
      },
    },
    update: { fullName: 'Grade 10 - A' },
    create: {
      organizationId: organization.id,
      gradeLevel: '10',
      divisionName: 'A',
      fullName: 'Grade 10 - A',
    },
  });

  const classB = await prisma.classDivision.upsert({
    where: {
      organizationId_gradeLevel_divisionName: {
        organizationId: organization.id,
        gradeLevel: '9',
        divisionName: 'B',
      },
    },
    update: { fullName: 'Grade 9 - B' },
    create: {
      organizationId: organization.id,
      gradeLevel: '9',
      divisionName: 'B',
      fullName: 'Grade 9 - B',
    },
  });

  const classC = await prisma.classDivision.upsert({
    where: {
      organizationId_gradeLevel_divisionName: {
        organizationId: organization.id,
        gradeLevel: '11',
        divisionName: 'A',
      },
    },
    update: { fullName: 'Grade 11 - A' },
    create: {
      organizationId: organization.id,
      gradeLevel: '11',
      divisionName: 'A',
      fullName: 'Grade 11 - A',
    },
  });

  const students = [
    {
      fullName: 'Casey Rivera',
      rollNumber: '10',
      admissionNumber: 'DEMO-2026-001',
      dateOfBirth: new Date('2011-04-12T00:00:00.000Z'),
      guardianName: 'Sam Rivera',
      guardianContact: '+1-555-0111',
      admissionDate: new Date('2024-08-15T00:00:00.000Z'),
      classDivisionId: classA.id,
    },
    {
      fullName: 'Riley Chen',
      rollNumber: '11',
      admissionNumber: 'DEMO-2026-002',
      dateOfBirth: new Date('2011-09-03T00:00:00.000Z'),
      guardianName: 'Jamie Chen',
      guardianContact: '+1-555-0112',
      admissionDate: new Date('2024-08-15T00:00:00.000Z'),
      classDivisionId: classA.id,
    },
    {
      fullName: 'Avery Patel',
      rollNumber: '12',
      admissionNumber: 'DEMO-2026-003',
      dateOfBirth: new Date('2011-01-28T00:00:00.000Z'),
      guardianName: 'Robin Patel',
      guardianContact: '+1-555-0113',
      admissionDate: new Date('2024-08-15T00:00:00.000Z'),
      classDivisionId: classA.id,
    },
    {
      fullName: 'Morgan Diaz',
      rollNumber: '4',
      admissionNumber: 'DEMO-2026-004',
      dateOfBirth: new Date('2012-06-17T00:00:00.000Z'),
      guardianName: 'Drew Diaz',
      guardianContact: '+1-555-0114',
      admissionDate: new Date('2025-08-15T00:00:00.000Z'),
      classDivisionId: classB.id,
    },
    {
      fullName: 'Jordan Kim',
      rollNumber: '5',
      admissionNumber: 'DEMO-2026-005',
      dateOfBirth: new Date('2012-03-09T00:00:00.000Z'),
      guardianName: 'Chris Kim',
      guardianContact: '+1-555-0115',
      admissionDate: new Date('2025-08-15T00:00:00.000Z'),
      classDivisionId: classB.id,
    },
    {
      fullName: 'Skyler Johnson',
      rollNumber: '6',
      admissionNumber: 'DEMO-2026-006',
      dateOfBirth: new Date('2012-11-21T00:00:00.000Z'),
      guardianName: 'Pat Johnson',
      guardianContact: '+1-555-0116',
      admissionDate: new Date('2025-08-15T00:00:00.000Z'),
      classDivisionId: classB.id,
    },
    {
      fullName: 'Emerson Garcia',
      rollNumber: '7',
      admissionNumber: 'DEMO-2026-007',
      dateOfBirth: new Date('2012-08-14T00:00:00.000Z'),
      guardianName: 'Robin Garcia',
      guardianContact: '+1-555-0117',
      admissionDate: new Date('2025-08-15T00:00:00.000Z'),
      classDivisionId: classB.id,
    },
    {
      fullName: 'Hayden Brown',
      rollNumber: '1',
      admissionNumber: 'DEMO-2026-008',
      dateOfBirth: new Date('2010-02-06T00:00:00.000Z'),
      guardianName: 'Lee Brown',
      guardianContact: '+1-555-0118',
      admissionDate: new Date('2023-08-15T00:00:00.000Z'),
      classDivisionId: classC.id,
    },
    {
      fullName: 'Quinn Wilson',
      rollNumber: '2',
      admissionNumber: 'DEMO-2026-009',
      dateOfBirth: new Date('2010-07-19T00:00:00.000Z'),
      guardianName: 'Taylor Wilson',
      guardianContact: '+1-555-0119',
      admissionDate: new Date('2023-08-15T00:00:00.000Z'),
      classDivisionId: classC.id,
    },
    {
      fullName: 'Parker Singh',
      rollNumber: '3',
      admissionNumber: 'DEMO-2026-010',
      dateOfBirth: new Date('2010-10-02T00:00:00.000Z'),
      guardianName: 'Anil Singh',
      guardianContact: '+1-555-0120',
      admissionDate: new Date('2023-08-15T00:00:00.000Z'),
      classDivisionId: classC.id,
    },
    {
      fullName: 'Reese Thompson',
      rollNumber: '13',
      admissionNumber: 'DEMO-2026-011',
      dateOfBirth: new Date('2011-05-25T00:00:00.000Z'),
      guardianName: 'Casey Thompson',
      guardianContact: '+1-555-0121',
      admissionDate: new Date('2024-08-15T00:00:00.000Z'),
      classDivisionId: classA.id,
    },
    {
      fullName: 'Sage Martinez',
      rollNumber: '14',
      admissionNumber: 'DEMO-2026-012',
      dateOfBirth: new Date('2011-12-08T00:00:00.000Z'),
      guardianName: 'Alex Martinez',
      guardianContact: '+1-555-0122',
      admissionDate: new Date('2024-08-15T00:00:00.000Z'),
      classDivisionId: classA.id,
    },
  ];

  const seededStudents = new Map<string, { id: string }>();
  for (const student of students) {
    const seededStudent = await prisma.student.upsert({
      where: { admissionNumber: student.admissionNumber },
      update: {
        ...student,
        organizationId: organization.id,
      },
      create: {
        ...student,
        organizationId: organization.id,
      },
      select: { id: true },
    });
    seededStudents.set(student.admissionNumber, seededStudent);
  }

  const subjects = await Promise.all([
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'Mathematics',
        },
      },
      update: { code: 'MATH-10' },
      create: {
        organizationId: organization.id,
        name: 'Mathematics',
        code: 'MATH-10',
      },
    }),
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'Science',
        },
      },
      update: { code: 'SCI-10' },
      create: {
        organizationId: organization.id,
        name: 'Science',
        code: 'SCI-10',
      },
    }),
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'English',
        },
      },
      update: { code: 'ENG-10' },
      create: {
        organizationId: organization.id,
        name: 'English',
        code: 'ENG-10',
      },
    }),
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'History',
        },
      },
      update: { code: 'HIST-10' },
      create: {
        organizationId: organization.id,
        name: 'History',
        code: 'HIST-10',
      },
    }),
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'Computer Science',
        },
      },
      update: { code: 'CS-10' },
      create: {
        organizationId: organization.id,
        name: 'Computer Science',
        code: 'CS-10',
      },
    }),
    prisma.subject.upsert({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: 'Physical Education',
        },
      },
      update: { code: 'PE-10' },
      create: {
        organizationId: organization.id,
        name: 'Physical Education',
        code: 'PE-10',
      },
    }),
  ]);

  const teacher = seededUsers.get('teacher@demo-academy.example');
  const priya = seededUsers.get('priya.nair@demo-academy.example');
  const daniel = seededUsers.get('daniel.kim@demo-academy.example');
  if (!teacher) {
    throw new Error('Demo teacher was not seeded');
  }
  if (!priya || !daniel) {
    throw new Error('Additional demo teachers were not seeded');
  }

  const timetableEntries = [
    {
      id: '00000000-0000-4000-8000-000000000101',
      dayOfWeek: 1,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[0].id,
      teacherId: teacher.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000102',
      dayOfWeek: 1,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[1].id,
      teacherId: teacher.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000103',
      dayOfWeek: 1,
      periodNumber: 3,
      startTime: new Date('1970-01-01T11:00:00.000Z'),
      endTime: new Date('1970-01-01T11:45:00.000Z'),
      subjectId: subjects[2].id,
      teacherId: priya.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000104',
      dayOfWeek: 2,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[3].id,
      teacherId: daniel.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000105',
      dayOfWeek: 2,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[4].id,
      teacherId: priya.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000106',
      dayOfWeek: 3,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[5].id,
      teacherId: daniel.id,
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000107',
      dayOfWeek: 1,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[1].id,
      teacherId: teacher.id,
      classDivisionId: classB.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000108',
      dayOfWeek: 1,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[0].id,
      teacherId: priya.id,
      classDivisionId: classB.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000109',
      dayOfWeek: 2,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[2].id,
      teacherId: daniel.id,
      classDivisionId: classB.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000110',
      dayOfWeek: 3,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[4].id,
      teacherId: priya.id,
      classDivisionId: classB.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000111',
      dayOfWeek: 1,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[0].id,
      teacherId: teacher.id,
      classDivisionId: classC.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000112',
      dayOfWeek: 1,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[3].id,
      teacherId: daniel.id,
      classDivisionId: classC.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000113',
      dayOfWeek: 2,
      periodNumber: 1,
      startTime: new Date('1970-01-01T09:00:00.000Z'),
      endTime: new Date('1970-01-01T09:45:00.000Z'),
      subjectId: subjects[4].id,
      teacherId: priya.id,
      classDivisionId: classC.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000114',
      dayOfWeek: 4,
      periodNumber: 2,
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T10:45:00.000Z'),
      subjectId: subjects[5].id,
      teacherId: teacher.id,
      classDivisionId: classC.id,
    },
  ];

  for (const entry of timetableEntries) {
    await prisma.timeTable.upsert({
      where: { id: entry.id },
      update: entry,
      create: entry,
    });
  }

  const studentId = (admissionNumber: string) => {
    const student = seededStudents.get(admissionNumber);
    if (!student) {
      throw new Error(`Demo student ${admissionNumber} was not seeded`);
    }
    return student.id;
  };

  const attendanceRecords = [
    {
      id: '00000000-0000-4000-8000-000000000201',
      date: new Date('2026-12-01T00:00:00.000Z'),
      status: AttendanceStatus.PRESENT,
      remarks: null,
      organizationId: organization.id,
      studentId: studentId('DEMO-2026-001'),
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000202',
      date: new Date('2026-12-01T00:00:00.000Z'),
      status: AttendanceStatus.LATE,
      remarks: 'Arrived after the morning bell',
      organizationId: organization.id,
      studentId: studentId('DEMO-2026-002'),
      classDivisionId: classA.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000203',
      date: new Date('2026-12-01T00:00:00.000Z'),
      status: AttendanceStatus.ABSENT,
      remarks: null,
      organizationId: organization.id,
      studentId: studentId('DEMO-2026-003'),
      classDivisionId: classA.id,
    },
  ];

  for (const record of attendanceRecords) {
    await prisma.attendance.upsert({
      where: { id: record.id },
      update: record,
      create: record,
    });
  }

  const demoDates = [
    new Date('2026-12-02T00:00:00.000Z'),
    new Date('2026-12-03T00:00:00.000Z'),
    new Date('2026-12-04T00:00:00.000Z'),
    new Date('2026-12-07T00:00:00.000Z'),
  ];
  const statusPattern = [
    AttendanceStatus.PRESENT,
    AttendanceStatus.PRESENT,
    AttendanceStatus.LATE,
    AttendanceStatus.PRESENT,
  ];

  let attendanceIndex = 0;
  for (const date of demoDates) {
    for (const student of students) {
      const patternIndex = (attendanceIndex + Number(student.rollNumber)) % statusPattern.length;
      const status =
        student.admissionNumber === 'DEMO-2026-006' && date.getUTCDate() === 3
          ? AttendanceStatus.ABSENT
          : statusPattern[patternIndex];

      const idSuffix = (300 + attendanceIndex).toString().padStart(12, '0');
      await prisma.attendance.upsert({
        where: { id: `00000000-0000-4000-8000-${idSuffix}` },
        update: {
          date,
          status,
          remarks: status === AttendanceStatus.LATE ? 'Late arrival' : null,
          organizationId: organization.id,
          studentId: studentId(student.admissionNumber),
          classDivisionId: student.classDivisionId,
        },
        create: {
          id: `00000000-0000-4000-8000-${idSuffix}`,
          date,
          status,
          remarks: status === AttendanceStatus.LATE ? 'Late arrival' : null,
          organizationId: organization.id,
          studentId: studentId(student.admissionNumber),
          classDivisionId: student.classDivisionId,
        },
      });
      attendanceIndex += 1;
    }
  }

  const admin = seededUsers.get('admin@demo-academy.example');
  if (!admin) {
    throw new Error('Demo organization administrator was not seeded');
  }

  const reports = [
    {
      id: '00000000-0000-4000-8000-000000000401',
      reportType: 'DAILY_ATTENDANCE',
      status: ReportStatus.COMPLETED,
      parameters: {
        date: '2026-12-07',
        classDivisionId: classA.id,
        format: 'pdf',
      },
      filePath: '/reports/daily-attendance-2026-12-07.pdf',
      organizationId: organization.id,
      requestedById: admin.id,
      completedAt: new Date('2026-12-07T10:30:00.000Z'),
    },
    {
      id: '00000000-0000-4000-8000-000000000402',
      reportType: 'MONTHLY_ATTENDANCE',
      status: ReportStatus.PROCESSING,
      parameters: {
        month: '2026-12',
        includeExcused: true,
        format: 'xlsx',
      },
      filePath: null,
      organizationId: organization.id,
      requestedById: admin.id,
      completedAt: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000403',
      reportType: 'CLASS_SUMMARY',
      status: ReportStatus.PENDING,
      parameters: {
        classDivisionId: classC.id,
        academicYear: '2026-2027',
      },
      filePath: null,
      organizationId: organization.id,
      requestedById: admin.id,
      completedAt: null,
    },
  ];

  for (const report of reports) {
    await prisma.report.upsert({
      where: { id: report.id },
      update: report,
      create: report,
    });
  }

  console.info('Demo seed completed.');
  console.info(`Password for all demo users: ${demoPassword}`);
  for (const user of users) {
    console.info(`${user.role}: ${user.email}`);
  }
}

seed()
  .catch((error: unknown) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
