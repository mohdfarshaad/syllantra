import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClassDivisonsDto } from './dto/create-class-divisons.dto';
import { ClassDivision, Prisma } from '@prisma/client';
import { PrismaService } from '@/core/prisma/prisma.service';
import { UpdateClassDivisonsDto } from './dto/update-class-divisons.dto';

@Injectable()
export class ClassDivisionsService {
  constructor(private readonly prisma: PrismaService) {}

  private requireOrganization(orgId?: string | null): string {
    if (!orgId) {
      throw new ForbiddenException(
        'No organization associated with this account',
      );
    }
    return orgId;
  }

  private assertUniqueCombination(
    organizationId: string,
    gradeLevel: string,
    divisionName: string,
    excludeId?: string,
  ) {
    return this.prisma.classDivision
      .findFirst({
        where: {
          organizationId,
          gradeLevel,
          divisionName,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      })
      .then((existing) => {
        if (existing) {
          throw new ConflictException(
            'This class and division already exists',
          );
        }
      });
  }

  async createClassDivison(
    createClassDivisonDto: CreateClassDivisonsDto,
    orgId?: string | null,
  ): Promise<ClassDivision> {
    const organizationId = this.requireOrganization(orgId);

    await this.assertUniqueCombination(
      organizationId,
      createClassDivisonDto.gradeLevel,
      createClassDivisonDto.divisionName,
    );

    return this.prisma.classDivision.create({
      data: {
        gradeLevel: createClassDivisonDto.gradeLevel,
        divisionName: createClassDivisonDto.divisionName,
        fullName:
          createClassDivisonDto.fullName?.trim() ||
          `${createClassDivisonDto.gradeLevel} - ${createClassDivisonDto.divisionName}`,
        organizationId,
      },
    });
  }

  async findManyClassDivisions(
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

    const where: Prisma.ClassDivisionWhereInput = { organizationId: orgId };

    const term = search?.trim();
    if (term) {
      where.OR = [
        { fullName: { contains: term, mode: 'insensitive' } },
        { gradeLevel: { contains: term, mode: 'insensitive' } },
        { divisionName: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [classDivisions, total] = await Promise.all([
      this.prisma.classDivision.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: [{ gradeLevel: 'asc' }, { divisionName: 'asc' }],
        include: {
          _count: {
            select: { students: true, timeTables: true },
          },
        },
      }),
      this.prisma.classDivision.count({ where }),
    ]);

    return {
      classDivisions,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findClassDivisionById(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const classDivison = await this.prisma.classDivision.findFirst({
      where: { id, organizationId: orgId },
      include: {
        _count: {
          select: { students: true, timeTables: true },
        },
      },
    });

    if (!classDivison) {
      throw new NotFoundException('Class Division not found');
    }

    return classDivison;
  }

  async updateClassDivison(
    id: string,
    updateClassDivisonsDto: UpdateClassDivisonsDto,
    organizationId?: string | null,
  ) {
    const orgId = this.requireOrganization(organizationId);

    const classDivision = await this.prisma.classDivision.findFirst({
      where: { id, organizationId: orgId },
    });

    if (!classDivision) throw new NotFoundException('Class Division not found');

    const gradeLevel =
      updateClassDivisonsDto.gradeLevel ?? classDivision.gradeLevel;
    const divisionName =
      updateClassDivisonsDto.divisionName ?? classDivision.divisionName;

    await this.assertUniqueCombination(
      orgId,
      gradeLevel,
      divisionName,
      classDivision.id,
    );

    const fullName =
      updateClassDivisonsDto.fullName?.trim() ||
      (updateClassDivisonsDto.gradeLevel || updateClassDivisonsDto.divisionName
        ? `${gradeLevel} - ${divisionName}`
        : classDivision.fullName);

    return this.prisma.classDivision.update({
      where: { id },
      data: {
        gradeLevel,
        divisionName,
        fullName,
      },
    });
  }

  async deleteClassDivision(id: string, organizationId?: string | null) {
    const orgId = this.requireOrganization(organizationId);

    const classDivision = await this.prisma.classDivision.findFirst({
      where: { id, organizationId: orgId },
      include: {
        _count: { select: { students: true, timeTables: true } },
      },
    });

    if (!classDivision) throw new NotFoundException('Class Division not found');

    if (classDivision._count.students > 0) {
      throw new BadRequestException(
        'Move or remove the students in this class before deleting it',
      );
    }

    if (classDivision._count.timeTables > 0) {
      throw new BadRequestException(
        'Remove the timetable entries for this class before deleting it',
      );
    }

    await this.prisma.classDivision.delete({ where: { id } });

    return { message: 'Class Division deleted successfully' };
  }
}
