import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization-dto';
import {
  AttendanceStatus,
  Organization,
  OrganizationStatus,
  OrgType,
  Prisma,
  Role,
} from '@prisma/client';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { UsersService } from '@/core/users/users.service';
import { CloudinaryService } from '@/core/cloudinary/cloudinary.service';

export interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
  percentage: number;
}

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UsersService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private startOfToday(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  private async summarizeAttendance(
    organizationId: string,
    date: Date,
  ): Promise<AttendanceSummary> {
    const grouped = await this.prisma.attendance.groupBy({
      by: ['status'],
      where: { organizationId, date },
      _count: { _all: true },
    });

    const summary: AttendanceSummary = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: 0,
      percentage: 0,
    };

    for (const row of grouped) {
      const count = row._count._all;
      switch (row.status) {
        case AttendanceStatus.PRESENT:
          summary.present = count;
          break;
        case AttendanceStatus.ABSENT:
          summary.absent = count;
          break;
        case AttendanceStatus.LATE:
          summary.late = count;
          break;
        case AttendanceStatus.EXCUSED:
          summary.excused = count;
          break;
      }
      summary.total += count;
    }

    summary.percentage =
      summary.total > 0
        ? Math.round((summary.present / summary.total) * 1000) / 10
        : 0;

    return summary;
  }

  async createOrganization(
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<Organization> {
    return this.prisma.organization.create({
      data: {
        ...createOrganizationDto,
        status: OrganizationStatus.APPROVED,
        approvedAt: new Date(),
      },
    });
  }

  async getAllOrganizations(
    page = 1,
    limit = 10,
    type?: OrgType,
    search?: string,
    status?: OrganizationStatus,
  ) {
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 10;
    const skip = (safePage - 1) * safeLimit;

    const where: Prisma.OrganizationWhereInput = {};

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    const term = search?.trim();
    if (term) {
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { registrationCode: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
        { city: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              users: true,
              classDivisions: true,
              subjects: true,
            },
          },
        },
      }),
      this.prisma.organization.count({ where }),
    ]);

    return {
      organizations,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  /**
   * Organisation list enriched with the entity counts the platform dashboard
   * needs, without exposing users or student records.
   */
  async getOrganizationsOverview() {
    const organizations = await this.prisma.organization.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        _count: {
          select: {
            users: true,
            classDivisions: true,
            subjects: true,
          },
        },
      },
    });

    const today = this.startOfToday();

    const [studentCounts, attendanceCounts] = await Promise.all([
      this.prisma.student.groupBy({
        by: ['organizationId'],
        _count: { _all: true },
      }),
      this.prisma.attendance.groupBy({
        by: ['organizationId', 'status'],
        where: { date: today },
        _count: { _all: true },
      }),
    ]);

    const studentsByOrg = new Map(
      studentCounts.map((row) => [row.organizationId, row._count._all]),
    );

    const attendanceByOrg = new Map<
      string,
      { present: number; total: number }
    >();

    for (const row of attendanceCounts) {
      const entry = attendanceByOrg.get(row.organizationId) ?? {
        present: 0,
        total: 0,
      };
      entry.total += row._count._all;
      if (row.status === AttendanceStatus.PRESENT) {
        entry.present += row._count._all;
      }
      attendanceByOrg.set(row.organizationId, entry);
    }

    return organizations.map((organization) => {
      const attendance = attendanceByOrg.get(organization.id);
      return {
        ...organization,
        totalStudents: studentsByOrg.get(organization.id) ?? 0,
        todayAttendance: {
          present: attendance?.present ?? 0,
          total: attendance?.total ?? 0,
          percentage:
            attendance && attendance.total > 0
              ? Math.round((attendance.present / attendance.total) * 1000) / 10
              : 0,
        },
      };
    });
  }

  async getPlatformStats() {
    const today = this.startOfToday();

    const [
      totalOrganizations,
      totalSchools,
      totalColleges,
      totalUsers,
      totalTeachers,
      totalStudents,
      totalClasses,
      totalSubjects,
      todayAttendance,
      pendingOrganizations,
    ] = await Promise.all([
      this.prisma.organization.count(),
      this.prisma.organization.count({ where: { type: OrgType.SCHOOL } }),
      this.prisma.organization.count({ where: { type: OrgType.COLLEGE } }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.TEACHER } }),
      this.prisma.student.count(),
      this.prisma.classDivision.count(),
      this.prisma.subject.count(),
      this.prisma.attendance.groupBy({
        by: ['status'],
        where: { date: today },
        _count: { _all: true },
      }),
      this.prisma.organization.count({
        where: { status: OrganizationStatus.PENDING },
      }),
    ]);

    const attendance: AttendanceSummary = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: 0,
      percentage: 0,
    };

    for (const row of todayAttendance) {
      const count = row._count._all;
      if (row.status === AttendanceStatus.PRESENT) attendance.present = count;
      if (row.status === AttendanceStatus.ABSENT) attendance.absent = count;
      if (row.status === AttendanceStatus.LATE) attendance.late = count;
      if (row.status === AttendanceStatus.EXCUSED) attendance.excused = count;
      attendance.total += count;
    }

    attendance.percentage =
      attendance.total > 0
        ? Math.round((attendance.present / attendance.total) * 1000) / 10
        : 0;

    return {
      totalOrganizations,
      totalSchools,
      totalColleges,
      totalUsers,
      totalTeachers,
      totalStudents,
      totalClasses,
      totalSubjects,
      todayAttendance: attendance,
      pendingOrganizations,
    };
  }

  async getOrganizationsById(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            classDivisions: true,
            subjects: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const [totalStudents, todayAttendance] = await Promise.all([
      this.prisma.student.count({ where: { organizationId: id } }),
      this.summarizeAttendance(id, this.startOfToday()),
    ]);

    return {
      ...organization,
      totalStudents,
      todayAttendance,
    };
  }

  async getCurrentOrganization(orgId: string) {
    if (!orgId) {
      throw new NotFoundException(
        'No organization associated with this account',
      );
    }

    const organization = await this.prisma.organization.findUnique({
      where: { id: orgId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async updateCurrentOrganization(orgId: string, dto: UpdateOrganizationDto) {
    return this.updateOrganization(orgId, dto);
  }

  async getOrganizationStats(orgId: string) {
    if (!orgId) {
      throw new NotFoundException(
        'No organization associated with this account',
      );
    }

    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      todayAttendance,
    ] = await Promise.all([
      this.prisma.student.count({ where: { organizationId: orgId } }),
      this.prisma.user.count({
        where: { organizationId: orgId, role: Role.TEACHER },
      }),
      this.prisma.classDivision.count({ where: { organizationId: orgId } }),
      this.prisma.subject.count({ where: { organizationId: orgId } }),
      this.summarizeAttendance(orgId, this.startOfToday()),
    ]);

    return {
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      todayAttendance,
    };
  }

  async updateOrganization(
    id: string,
    updateOrganizationDto: UpdateOrganizationDto,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!organization) throw new NotFoundException('Organization not found');

    return this.prisma.organization.update({
      where: { id },
      data: { ...updateOrganizationDto },
    });
  }

  /**
   * Approves a pending onboarding request. Idempotent so a super administrator
   * can safely re-approve an institution that was previously declined.
   */
  async approveOrganization(id: string) {
    return this.setOrganizationStatus(
      id,
      OrganizationStatus.APPROVED,
      null,
    );
  }

  async rejectOrganization(id: string, reviewNote?: string) {
    return this.setOrganizationStatus(
      id,
      OrganizationStatus.REJECTED,
      reviewNote?.trim() ||
        'Registration was declined by the platform administrator.',
    );
  }

  private async setOrganizationStatus(
    id: string,
    status: OrganizationStatus,
    reviewNote: string | null,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!organization) throw new NotFoundException('Organization not found');

    return this.prisma.organization.update({
      where: { id },
      data: {
        status,
        reviewNote: status === OrganizationStatus.APPROVED ? null : reviewNote,
        approvedAt: status === OrganizationStatus.APPROVED ? new Date() : null,
      },
    });
  }

  async deleteOrganization(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!organization) throw new NotFoundException('Organization not found');

    await this.prisma.$transaction([
      this.prisma.attendance.deleteMany({ where: { organizationId: id } }),
      this.prisma.student.deleteMany({ where: { organizationId: id } }),
      this.prisma.timeTable.deleteMany({
        where: { classDivision: { organizationId: id } },
      }),
      this.prisma.report.deleteMany({ where: { organizationId: id } }),
      this.prisma.user.deleteMany({ where: { organizationId: id } }),
      this.prisma.classDivision.deleteMany({ where: { organizationId: id } }),
      this.prisma.subject.deleteMany({ where: { organizationId: id } }),
      this.prisma.organization.delete({ where: { id } }),
    ]);

    return { message: 'Organization deleted successfully' };
  }

  async findOneWithRelations(orgId: string) {
    return this.prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        users: {
          where: { role: { in: [Role.ORG_ADMIN, Role.TEACHER] } },
          select: {
            id: true,
            fullName: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            avatarUrl: true,
            createdAt: true,
          },
        },
        classDivisions: true,
        subjects: true,
      },
    });
  }
}
