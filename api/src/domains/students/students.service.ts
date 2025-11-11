import { PrismaService } from '@/core/prisma/prisma.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findManyStudents(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      this.prisma.student.findMany({
        skip,
        take: limit,
        orderBy: { rollNumber: 'desc' },
      }),
      this.prisma.student.count(),
    ]);

    return {
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findStudentById(studentId: string) {
    return await this.prisma.student.findUnique({ where: { id: studentId } });
  }

  async createStudent(createStudentDto: CreateStudentDto, orgId?: string) {
    if (!orgId) {
      throw new UnauthorizedException('User not found');
    }
    return await this.prisma.student.create({
      data: {
        ...createStudentDto,
        organizationId: orgId,
      },
    });
  }

  async updateStudent(studentId: string, updateUserDto: UpdateStudentDto) {
    return await this.prisma.student.update({
      where: { id: studentId },
      data: { ...updateUserDto },
    });
  }

  async deleteStudent(studentId: string) {
    return await this.prisma.student.delete({ where: { id: studentId } });
  }
}
