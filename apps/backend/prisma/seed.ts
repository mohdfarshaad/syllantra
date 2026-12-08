import {
  AttendanceStatus,
  OrganizationStatus,
  OrgType,
  PrismaClient,
  Role,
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
  ]);

  const teacher = seededUsers.get('teacher@demo-academy.example');
  if (!teacher) {
    throw new Error('Demo teacher was not seeded');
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
