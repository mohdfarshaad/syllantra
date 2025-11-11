import { PrismaService } from '@/core/prisma/prisma.service';
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { TimeTable } from '@prisma/client';
import { UpdateTimetableDto } from './dto/update-timetable.dto';

@Injectable()
export class TimetableService {
  constructor(private readonly prisma: PrismaService) {}

  async createTimetable(
    createTimetableDto: CreateTimetableDto,
    orgId?: string,
  ): Promise<TimeTable> {
    if (!orgId) {
      throw new UnauthorizedException('Timetable not found');
    }
    return await this.prisma.timeTable.create({
      data: {
        ...createTimetableDto,
      },
    });
  }

  async findManyTimetable(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [timetables, total] = await Promise.all([
      this.prisma.timeTable.findMany({
        skip,
        take: limit,
      }),
      this.prisma.timeTable.count(),
    ]);

    return {
      timetables,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findTimetableById(id: string) {
    const timetable = await this.prisma.timeTable.findUnique({
      where: { id },
    });

    if (!timetable) {
      throw new NotFoundException('Timetable not found');
    }

    return timetable;
  }

  async updateTimetable(id: string, updateTimetableDto: UpdateTimetableDto) {
    const timetable = await this.prisma.timeTable.findUnique({
      where: { id },
    });

    if (!timetable) throw new NotFoundException('Timetable not found');

    return this.prisma.timeTable.update({
      where: { id },
      data: { ...updateTimetableDto },
    });
  }

  async deleteTimetable(id: string) {
    const timetable = await this.prisma.timeTable.findUnique({
      where: { id },
    });

    if (!timetable) throw new NotFoundException('Timetable not found');

    await this.prisma.timeTable.delete({ where: { id } });

    return { message: 'Timetable deleted successfully' };
  }
}
