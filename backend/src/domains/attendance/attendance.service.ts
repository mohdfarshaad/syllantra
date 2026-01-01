import { PrismaService } from '@/core/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { MarkBulkAttendanceDto } from './dto/bulk-mark-attendance.dto';
import { AttendanceStatus } from '@prisma/client';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async markAttendance(markAttendanceDto: MarkAttendanceDto, orgId: string) {
    return await this.prisma.attendance.create({
      data: { ...markAttendanceDto, organizationId: orgId },
    });
  }

  async markBulkAttendance(
    markBulkAttendanceDto: MarkBulkAttendanceDto,
    organizationId: string,
  ) {
    const { timetableId, date, records } = markBulkAttendanceDto;

    const data = records.map((record) => ({
      ...record,
      timetableId,
      date,
      organizationId,
    }));
    return await this.prisma.attendance.createMany({
      data,
    });
  }

  async getAttendanceStatus(studentId: string) {
    return await this.prisma.attendance.findMany({
      where: { studentId },
      include: {
        timeTable: {
          include: {
            subject: true,
            teacher: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async getAttendanceSession(timetableId: string, date: Date) {
    return await this.prisma.attendance.findMany({
      where: { timetableId, date },
      include: { student: true },
    });
  }

  async udpdateAttendance(
    id: string,
    status: AttendanceStatus,
    remarks?: string,
  ) {
    return await this.prisma.attendance.update({
      where: { id },
      data: { status, remarks },
    });
  }

  async deleteAttendance(id: string) {
    return await this.prisma.attendance.delete({
      where: { id },
    });
  }
}
