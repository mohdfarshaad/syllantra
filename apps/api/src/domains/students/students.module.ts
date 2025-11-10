import { Module } from '@nestjs/common';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { PrismaModule } from '@/core/prisma/prisma.module';
import { CloudinaryModule } from '@/core/cloudinary/cloudinary.module';

@Module({
  controllers: [StudentsController, PrismaModule, CloudinaryModule],
  providers: [StudentsService],
})
export class StudentsModule {}
