import { PrismaService } from '@/core/prisma/prisma.service';
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { Subject } from '@prisma/client';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSubject(
    createSubjectDto: CreateSubjectDto,
    orgId?: string,
  ): Promise<Subject> {
    if (!orgId) {
      throw new UnauthorizedException('Subject not found');
    }
    return await this.prisma.subject.create({
      data: {
        ...createSubjectDto,
        organizationId: orgId,
      },
    });
  }

  async findManySubject(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [subjects, total] = await Promise.all([
      this.prisma.subject.findMany({
        skip,
        take: limit,
      }),
      this.prisma.subject.count(),
    ]);

    return {
      subjects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findSubjectById(id: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return subject;
  }

  async updateSubject(id: string, updateSubjectDto: UpdateSubjectDto) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) throw new NotFoundException('Subject not found');

    return this.prisma.subject.update({
      where: { id },
      data: { ...updateSubjectDto },
    });
  }

  async deleteSubject(id: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) throw new NotFoundException('Subject not found');

    await this.prisma.subject.delete({ where: { id } });

    return { message: 'Subject deleted successfully' };
  }
}
