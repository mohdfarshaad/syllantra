import { Module } from '@nestjs/common';
import { ClassDivisionsController } from './class-divisions.controller';
import { ClassDivisionsService } from './class-divisions.service';
import { PrismaModule } from '@/core/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ClassDivisionsController],
  providers: [ClassDivisionsService],
})
export class ClassDivisionsModule {}
