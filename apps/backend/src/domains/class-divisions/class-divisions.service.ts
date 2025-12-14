import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateClassDivisonsDto } from './dto/create-class-divisons.dto';
import { ClassDivision } from '@prisma/client';
import { PrismaService } from '@/core/prisma/prisma.service';
import { UpdateClassDivisonsDto } from './dto/update-class-divisons.dto';

@Injectable()
export class ClassDivisionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createClassDivison(
    createClassDivisonDto: CreateClassDivisonsDto,
    orgId?: string,
  ): Promise<ClassDivision> {
    if (!orgId) {
      throw new UnauthorizedException('Class Division not found');
    }
    return await this.prisma.classDivision.create({
      data: {
        ...createClassDivisonDto,
        organizationId: orgId,
      },
    });
  }

  async findManyClassDivisions(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [classDivisions, total] = await Promise.all([
      this.prisma.classDivision.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.classDivision.count(),
    ]);

    return {
      classDivisions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findClassDivisionById(id: string) {
    const classDivison = await this.prisma.classDivision.findUnique({
      where: { id },
    });

    if (!classDivison) {
      throw new NotFoundException('Class Division not found');
    }

    return classDivison;
  }

  async updateClassDivison(
    id: string,
    updateClassDivisonsDto: UpdateClassDivisonsDto,
  ) {
    const classDivision = await this.prisma.classDivision.findUnique({
      where: { id },
    });

    if (!classDivision) throw new NotFoundException('Class Division not found');

    return this.prisma.classDivision.update({
      where: { id },
      data: { ...updateClassDivisonsDto },
    });
  }

  async deleteClassDivision(id: string) {
    const classDivision = await this.prisma.classDivision.findUnique({
      where: { id },
    });

    if (!classDivision) throw new NotFoundException('Class Division not found');

    await this.prisma.classDivision.delete({ where: { id } });

    return { message: 'Class Division deleted successfully' };
  }
}
