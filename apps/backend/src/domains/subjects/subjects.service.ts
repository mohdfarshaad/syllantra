import { PrismaService } from '@/core/prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { Subject, Prisma } from '@prisma/client';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private requireOrganization(orgId?: string | null): string {
    if (!orgId) {
      throw new ForbiddenException(
        'No organization associated with this account',
      );
    }
    return orgId;
  }

  private async assertUniqueName(
    organizationId: string,
    name: string,
    excludeId?: string,
  ) {
    const existing = await this.prisma.subject.findFirst({
      where: {
        organizationId,
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('This subject already exists');
    }
  }

  async createSubject(
    createSubjectDto: CreateSubjectDto,
    orgId?: string | null,
  ): Promise<Subject> {
    const organizationId = this.requireOrganization(orgId);

    await this.assertUniqueName(organizationId, createSubjectDto.name);

    return this.prisma.subject.create({
      data: {
        name: createSubjectDto.name.trim(),
        code: createSubjectDto.code?.trim() || null,
        organizationId,
      },
    });
  }

  async findManySubject(
    page = 1,
    limit = 10,
    organizationId?: string | null,
    search?: string,
  ) {
    const orgId = this.requireOrganization(organizationId);
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 200) : 10;
    const skip = (safePage - 1) * safeLimit;

    const where: Prisma.SubjectWhereInput = { organizationId: orgId };

    const term = search?.trim();
    if (term) {
      where.OR = [
        { name: { contains: term, mode: 'insensitive' } },
        { code: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [subjects, total] = await Promise.all([
      this.prisma.subject.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { timeTables: true } },
        },
      }),
      this.prisma.subject.count({ where }),
    ]);

    return {
      subjects,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findSubjectById(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const subject = await this.prisma.subject.findFirst({
      where: { id, organizationId: orgId },
      include: {
        _count: { select: { timeTables: true } },
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return subject;
  }

  async updateSubject(
    id: string,
    updateSubjectDto: UpdateSubjectDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const subject = await this.prisma.subject.findFirst({
      where: { id, organizationId: orgId },
    });

    if (!subject) throw new NotFoundException('Subject not found');

    if (updateSubjectDto.name && updateSubjectDto.name !== subject.name) {
      await this.assertUniqueName(orgId, updateSubjectDto.name, subject.id);
    }

    return this.prisma.subject.update({
      where: { id },
      data: {
        ...(updateSubjectDto.name !== undefined
          ? { name: updateSubjectDto.name.trim() }
          : {}),
        ...(updateSubjectDto.code !== undefined
          ? { code: updateSubjectDto.code.trim() || null }
          : {}),
      },
    });
  }

  async deleteSubject(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const subject = await this.prisma.subject.findFirst({
      where: { id, organizationId: orgId },
      include: {
        _count: { select: { timeTables: true } },
      },
    });

    if (!subject) throw new NotFoundException('Subject not found');

    if (subject._count.timeTables > 0) {
      throw new BadRequestException(
        'Remove the timetable entries for this subject before deleting it',
      );
    }

    await this.prisma.subject.delete({ where: { id } });

    return { message: 'Subject deleted successfully' };
  }
}
