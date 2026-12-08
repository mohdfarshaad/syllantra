import { PrismaService } from '@/core/prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { AttendanceStatus, Prisma } from '@prisma/client';

const CLASS_DIVISION_SELECT = {
  id: true,
  gradeLevel: true,
  divisionName: true,
  fullName: true,
} satisfies Prisma.ClassDivisionSelect;

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  private requireOrganization(organizationId?: string | null): string {
    if (!organizationId) {
      throw new ForbiddenException('No organization associated with this account');
    }
    return organizationId;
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

  /**
   * Computes attendance rates for a batch of students in a single query.
   */
  private async getAttendanceRates(
    organizationId: string,
    studentIds: string[],
  ): Promise<Map<string, number | null>> {
    const rates = new Map<string, number | null>();

    if (studentIds.length === 0) {
      return rates;
    }

    const rows = await this.prisma.attendance.groupBy({
      by: ['studentId', 'status'],
      where: { organizationId, studentId: { in: studentIds } },
      _count: { _all: true },
    });

    const totals = new Map<string, { present: number; total: number }>();

    for (const row of rows) {
      const entry = totals.get(row.studentId) ?? { present: 0, total: 0 };
      entry.total += row._count._all;
      if (row.status === AttendanceStatus.PRESENT) {
        entry.present += row._count._all;
      }
      totals.set(row.studentId, entry);
    }

    for (const studentId of studentIds) {
      const entry = totals.get(studentId);
      rates.set(
        studentId,
        entry && entry.total > 0
          ? Math.round((entry.present / entry.total) * 1000) / 10
          : null,
      );
    }

    return rates;
  }

  async findManyStudents(
    page = 1,
    limit = 10,
    organizationId?: string | null,
    classDivisionId?: string,
    search?: string,
  ) {
    const orgId = this.requireOrganization(organizationId);
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 200) : 10;
    const skip = (safePage - 1) * safeLimit;

    const where: Prisma.StudentWhereInput = { organizationId: orgId };

    if (classDivisionId) {
      where.classDivisionId = classDivisionId;
    }

    const term = search?.trim();
    if (term) {
      where.OR = [
        { fullName: { contains: term, mode: 'insensitive' } },
        { admissionNumber: { contains: term, mode: 'insensitive' } },
        { rollNumber: { contains: term, mode: 'insensitive' } },
        { guardianName: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [students, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: [{ rollNumber: 'asc' }, { fullName: 'asc' }],
        include: {
          classDivision: { select: CLASS_DIVISION_SELECT },
        },
      }),
      this.prisma.student.count({ where }),
    ]);

    const rates = await this.getAttendanceRates(
      orgId,
      students.map((student) => student.id),
    );

    return {
      students: students.map((student) => ({
        ...student,
        attendanceRate: rates.get(student.id) ?? null,
      })),
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findStudentById(
    studentId: string,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const student = await this.prisma.student.findFirst({
      where: { id: studentId, organizationId: orgId },
      include: {
        classDivision: { select: CLASS_DIVISION_SELECT },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const rates = await this.getAttendanceRates(orgId, [student.id]);

    return {
      ...student,
      attendanceRate: rates.get(student.id) ?? null,
    };
  }

  async createStudent(
    createStudentDto: CreateStudentDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    await this.assertClassDivisionInOrganization(
      createStudentDto.classDivisionId,
      orgId,
    );

    const duplicate = await this.prisma.student.findUnique({
      where: { admissionNumber: createStudentDto.admissionNumber },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        'A student with this admission number already exists',
      );
    }

    const student = await this.prisma.student.create({
      data: {
        ...createStudentDto,
        organizationId: orgId,
      },
      include: {
        classDivision: { select: CLASS_DIVISION_SELECT },
      },
    });

    return { ...student, attendanceRate: null };
  }

  async updateStudent(
    studentId: string,
    updateStudentDto: UpdateStudentDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const existing = await this.prisma.student.findFirst({
      where: { id: studentId, organizationId: orgId },
      select: { id: true, admissionNumber: true },
    });

    if (!existing) {
      throw new NotFoundException('Student not found');
    }

    if (updateStudentDto.classDivisionId) {
      await this.assertClassDivisionInOrganization(
        updateStudentDto.classDivisionId,
        orgId,
      );
    }

    if (
      updateStudentDto.admissionNumber &&
      updateStudentDto.admissionNumber !== existing.admissionNumber
    ) {
      const duplicate = await this.prisma.student.findUnique({
        where: { admissionNumber: updateStudentDto.admissionNumber },
        select: { id: true },
      });

      if (duplicate && duplicate.id !== studentId) {
        throw new ConflictException(
          'A student with this admission number already exists',
        );
      }
    }

    const student = await this.prisma.student.update({
      where: { id: studentId },
      data: { ...updateStudentDto },
      include: {
        classDivision: { select: CLASS_DIVISION_SELECT },
      },
    });

    const rates = await this.getAttendanceRates(orgId, [student.id]);

    return { ...student, attendanceRate: rates.get(student.id) ?? null };
  }

  async deleteStudent(studentId: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const existing = await this.prisma.student.findFirst({
      where: { id: studentId, organizationId: orgId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Student not found');
    }

    await this.prisma.student.delete({ where: { id: studentId } });

    return { message: 'Student deleted successfully' };
  }
}
