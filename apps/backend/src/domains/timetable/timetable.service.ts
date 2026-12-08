import { PrismaService } from '@/core/prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { TimeTable, Prisma, Role } from '@prisma/client';
import { UpdateTimetableDto } from './dto/update-timetable.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

const TIMETABLE_INCLUDE = {
  subject: true,
  teacher: {
    select: { id: true, fullName: true, email: true },
  },
  classDivision: true,
} satisfies Prisma.TimeTableInclude;

@Injectable()
export class TimetableService {
  constructor(private readonly prisma: PrismaService) {}

  private requireOrganization(orgId?: string | null): string {
    if (!orgId) {
      throw new ForbiddenException(
        'No organization associated with this account',
      );
    }
    return orgId;
  }

  private async assertReferencesBelongToOrganization(
    organizationId: string,
    references: {
      subjectId?: string;
      teacherId?: string;
      classDivisionId?: string;
    },
  ) {
    const [subject, teacher, classDivision] = await Promise.all([
      references.subjectId
        ? this.prisma.subject.findFirst({
            where: { id: references.subjectId, organizationId },
            select: { id: true },
          })
        : Promise.resolve(true),
      references.teacherId
        ? this.prisma.user.findFirst({
            where: {
              id: references.teacherId,
              organizationId,
              role: Role.TEACHER,
            },
            select: { id: true },
          })
        : Promise.resolve(true),
      references.classDivisionId
        ? this.prisma.classDivision.findFirst({
            where: { id: references.classDivisionId, organizationId },
            select: { id: true },
          })
        : Promise.resolve(true),
    ]);

    if (!subject) {
      throw new BadRequestException('Subject not found in this organization');
    }
    if (!teacher) {
      throw new BadRequestException('Teacher not found in this organization');
    }
    if (!classDivision) {
      throw new BadRequestException(
        'Class division not found in this organization',
      );
    }
  }

  private rethrowConflict(error: unknown): never {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'This class already has a period scheduled at that time',
      );
    }
    throw error;
  }

  async createTimetable(
    createTimetableDto: CreateTimetableDto,
    orgId?: string | null,
  ): Promise<TimeTable> {
    const organizationId = this.requireOrganization(orgId);

    if (createTimetableDto.endTime <= createTimetableDto.startTime) {
      throw new BadRequestException('End time must be after start time');
    }

    await this.assertReferencesBelongToOrganization(organizationId, {
      subjectId: createTimetableDto.subjectId,
      teacherId: createTimetableDto.teacherId,
      classDivisionId: createTimetableDto.classDivisionId,
    });

    try {
      return await this.prisma.timeTable.create({
        data: {
          dayOfWeek: createTimetableDto.dayOfWeek,
          periodNumber: createTimetableDto.periodNumber,
          startTime: createTimetableDto.startTime,
          endTime: createTimetableDto.endTime,
          subjectId: createTimetableDto.subjectId,
          teacherId: createTimetableDto.teacherId,
          classDivisionId: createTimetableDto.classDivisionId,
        },
        include: TIMETABLE_INCLUDE,
      });
    } catch (error) {
      this.rethrowConflict(error);
    }
  }

  async findManyTimetable(
    page = 1,
    limit = 100,
    organizationId?: string | null,
    classDivisionId?: string,
    dayOfWeek?: number,
    teacherId?: string,
  ) {
    const orgId = this.requireOrganization(organizationId);
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 500) : 100;
    const skip = (safePage - 1) * safeLimit;

    const where: Prisma.TimeTableWhereInput = {
      classDivision: { organizationId: orgId },
    };

    if (classDivisionId) {
      where.classDivisionId = classDivisionId;
    }

    if (teacherId) {
      where.teacherId = teacherId;
    }

    if (dayOfWeek !== undefined && dayOfWeek !== null) {
      where.dayOfWeek = dayOfWeek;
    }

    const [timetables, total] = await Promise.all([
      this.prisma.timeTable.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: [{ dayOfWeek: 'asc' }, { periodNumber: 'asc' }],
        include: TIMETABLE_INCLUDE,
      }),
      this.prisma.timeTable.count({ where }),
    ]);

    return {
      timetables,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findTimetableById(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const timetable = await this.prisma.timeTable.findFirst({
      where: { id, classDivision: { organizationId: orgId } },
      include: TIMETABLE_INCLUDE,
    });

    if (!timetable) {
      throw new NotFoundException('Timetable not found');
    }

    return timetable;
  }

  async updateTimetable(
    id: string,
    updateTimetableDto: UpdateTimetableDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const timetable = await this.prisma.timeTable.findFirst({
      where: { id, classDivision: { organizationId: orgId } },
    });

    if (!timetable) throw new NotFoundException('Timetable not found');

    await this.assertReferencesBelongToOrganization(orgId, {
      subjectId: updateTimetableDto.subjectId,
      teacherId: updateTimetableDto.teacherId,
      classDivisionId: updateTimetableDto.classDivisionId,
    });

    const startTime = updateTimetableDto.startTime ?? timetable.startTime;
    const endTime = updateTimetableDto.endTime ?? timetable.endTime;

    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }

    try {
      return await this.prisma.timeTable.update({
        where: { id },
        data: { ...updateTimetableDto },
        include: TIMETABLE_INCLUDE,
      });
    } catch (error) {
      this.rethrowConflict(error);
    }
  }

  async deleteTimetable(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const timetable = await this.prisma.timeTable.findFirst({
      where: { id, classDivision: { organizationId: orgId } },
      select: { id: true },
    });

    if (!timetable) throw new NotFoundException('Timetable not found');

    await this.prisma.timeTable.delete({ where: { id } });

    return { message: 'Timetable deleted successfully' };
  }
}
