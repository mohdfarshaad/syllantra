import { PrismaService } from '@/core/prisma/prisma.service';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { MarkBulkAttendanceDto } from './dto/bulk-mark-attendance.dto';
import { AttendanceStatus, Prisma } from '@prisma/client';

const ATTENDANCE_STUDENT_INCLUDE = {
  student: {
    select: {
      id: true,
      fullName: true,
      rollNumber: true,
      admissionNumber: true,
    },
  },
} satisfies Prisma.AttendanceInclude;

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private requireOrganization(organizationId?: string | null): string {
    if (!organizationId) {
      throw new ForbiddenException(
        'No organization associated with this account',
      );
    }
    return organizationId;
  }

  /** Normalises a date to midnight UTC so `@db.Date` comparisons are stable. */
  private normalizeDate(date: Date | string): Date {
    const value = date instanceof Date ? date : new Date(date);

    if (Number.isNaN(value.getTime())) {
      throw new BadRequestException('Invalid attendance date');
    }

    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()),
    );
  }

  private async assertStudentInOrganization(
    studentId: string,
    organizationId: string,
  ) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, organizationId },
      select: { id: true, classDivisionId: true },
    });

    if (!student) {
      throw new BadRequestException('Student not found in this organization');
    }

    return student;
  }

  private async assertClassDivisionInOrganization(
    classDivisionId: string,
    organizationId: string,
  ) {
    const classDivision = await this.prisma.classDivision.findFirst({
      where: { id: classDivisionId, organizationId },
      select: { id: true },
    });

    if (!classDivision) {
      throw new BadRequestException('Class division not found');
    }
  }

  private async assertTimetableInOrganization(
    timetableId: string,
    organizationId: string,
  ) {
    const timetable = await this.prisma.timeTable.findFirst({
      where: { id: timetableId, classDivision: { organizationId } },
      select: { id: true },
    });

    if (!timetable) {
      throw new BadRequestException('Timetable slot not found');
    }
  }

  async markAttendance(
    markAttendanceDto: MarkAttendanceDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);
    const student = await this.assertStudentInOrganization(
      markAttendanceDto.studentId,
      orgId,
    );

    if (markAttendanceDto.classDivisionId) {
      await this.assertClassDivisionInOrganization(
        markAttendanceDto.classDivisionId,
        orgId,
      );
    }

    if (markAttendanceDto.timetableId) {
      await this.assertTimetableInOrganization(
        markAttendanceDto.timetableId,
        orgId,
      );
    }

    const date = this.normalizeDate(markAttendanceDto.date);

    const existing = await this.prisma.attendance.findFirst({
      where: {
        studentId: markAttendanceDto.studentId,
        organizationId: orgId,
        date,
        ...(markAttendanceDto.classDivisionId
          ? { classDivisionId: markAttendanceDto.classDivisionId }
          : {}),
        ...(markAttendanceDto.timetableId
          ? { timetableId: markAttendanceDto.timetableId }
          : {}),
      },
      select: { id: true },
    });

    if (existing) {
      return this.prisma.attendance.update({
        where: { id: existing.id },
        data: {
          status: markAttendanceDto.status,
          remarks: markAttendanceDto.remarks,
        },
        include: ATTENDANCE_STUDENT_INCLUDE,
      });
    }

    return this.prisma.attendance.create({
      data: {
        studentId: markAttendanceDto.studentId,
        date,
        status: markAttendanceDto.status,
        remarks: markAttendanceDto.remarks,
        organizationId: orgId,
        timetableId: markAttendanceDto.timetableId ?? null,
        classDivisionId:
          markAttendanceDto.classDivisionId ?? student.classDivisionId,
      },
      include: ATTENDANCE_STUDENT_INCLUDE,
    });
  }

  async markBulkAttendanceUpsert(
    markBulkAttendanceDto: MarkBulkAttendanceDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);
    const { timetableId, classDivisionId, records } = markBulkAttendanceDto;
    const date = this.normalizeDate(markBulkAttendanceDto.date);

    if (records.length === 0) {
      throw new BadRequestException(
        'At least one attendance record is required',
      );
    }

    if (classDivisionId) {
      await this.assertClassDivisionInOrganization(classDivisionId, orgId);
    }

    if (timetableId) {
      await this.assertTimetableInOrganization(timetableId, orgId);
    }

    const studentIds = records.map((record) => record.studentId);
    const uniqueStudentIds = Array.from(new Set(studentIds));

    const students = await this.prisma.student.findMany({
      where: { id: { in: uniqueStudentIds }, organizationId: orgId },
      select: { id: true, classDivisionId: true },
    });

    if (students.length !== uniqueStudentIds.length) {
      throw new BadRequestException(
        'One or more students do not belong to this organization',
      );
    }

    const studentClassMap = new Map(
      students.map((student) => [student.id, student.classDivisionId]),
    );

    const results = await this.prisma.$transaction(async (tx) => {
      const processed: Prisma.AttendanceGetPayload<{
        include: typeof ATTENDANCE_STUDENT_INCLUDE;
      }>[] = [];

      for (const record of records) {
        const existing = await tx.attendance.findFirst({
          where: {
            studentId: record.studentId,
            organizationId: orgId,
            date,
            ...(classDivisionId ? { classDivisionId } : {}),
            ...(timetableId ? { timetableId } : {}),
          },
          select: { id: true },
        });

        if (existing) {
          processed.push(
            await tx.attendance.update({
              where: { id: existing.id },
              data: {
                status: record.status,
                remarks: record.remarks,
                ...(timetableId ? { timetableId } : {}),
                ...(classDivisionId ? { classDivisionId } : {}),
              },
              include: ATTENDANCE_STUDENT_INCLUDE,
            }),
          );
          continue;
        }

        processed.push(
          await tx.attendance.create({
            data: {
              studentId: record.studentId,
              date,
              status: record.status,
              remarks: record.remarks,
              organizationId: orgId,
              timetableId: timetableId ?? null,
              classDivisionId:
                classDivisionId ??
                studentClassMap.get(record.studentId) ??
                null,
            },
            include: ATTENDANCE_STUDENT_INCLUDE,
          }),
        );
      }

      return processed;
    });

    return { count: results.length, records: results };
  }

  async getAttendanceStatus(studentId: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);
    await this.assertStudentInOrganization(studentId, orgId);

    return this.prisma.attendance.findMany({
      where: { studentId, organizationId: orgId },
      include: {
        timeTable: {
          include: {
            subject: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async getAttendanceSession(
    timetableId: string,
    date: Date,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);
    await this.assertTimetableInOrganization(timetableId, orgId);

    return this.prisma.attendance.findMany({
      where: {
        timetableId,
        date: this.normalizeDate(date),
        organizationId: orgId,
      },
      include: ATTENDANCE_STUDENT_INCLUDE,
      orderBy: [{ student: { rollNumber: 'asc' } }],
    });
  }

  async getAttendanceByClassAndDate(
    classDivisionId: string,
    date: Date,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);
    await this.assertClassDivisionInOrganization(classDivisionId, orgId);

    return this.prisma.attendance.findMany({
      where: {
        classDivisionId,
        date: this.normalizeDate(date),
        organizationId: orgId,
      },
      include: ATTENDANCE_STUDENT_INCLUDE,
      orderBy: [{ student: { rollNumber: 'asc' } }],
    });
  }

  async getAttendanceSummary(
    classDivisionId: string,
    date: Date,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);
    await this.assertClassDivisionInOrganization(classDivisionId, orgId);

    const where: Prisma.AttendanceWhereInput = {
      classDivisionId,
      date: this.normalizeDate(date),
      organizationId: orgId,
    };

    const grouped = await this.prisma.attendance.groupBy({
      by: ['status'],
      where,
      _count: { _all: true },
    });

    const summary = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: 0,
      percentage: 0,
    };

    for (const row of grouped) {
      const count = row._count._all;
      if (row.status === AttendanceStatus.PRESENT) summary.present = count;
      if (row.status === AttendanceStatus.ABSENT) summary.absent = count;
      if (row.status === AttendanceStatus.LATE) summary.late = count;
      if (row.status === AttendanceStatus.EXCUSED) summary.excused = count;
      summary.total += count;
    }

    summary.percentage =
      summary.total > 0
        ? Math.round((summary.present / summary.total) * 1000) / 10
        : 0;

    return summary;
  }

  async updateAttendance(
    id: string,
    status: AttendanceStatus,
    remarks?: string,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const existing = await this.prisma.attendance.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Attendance record not found');
    }

    return this.prisma.attendance.update({
      where: { id },
      data: { status, remarks },
      include: ATTENDANCE_STUDENT_INCLUDE,
    });
  }

  async deleteAttendance(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const existing = await this.prisma.attendance.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Attendance record not found');
    }

    await this.prisma.attendance.delete({ where: { id } });

    return { message: 'Attendance deleted successfully' };
  }
}
