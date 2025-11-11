import { Module } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { CloudinaryModule } from '@/core/cloudinary/cloudinary.module';
import { UsersModule } from '../../core/users/users.module';
import { PrismaModule } from '@/core/prisma/prisma.module';
import { OrganizationDataPipe } from './organization-data.pipe';

@Module({
  imports: [UsersModule, PrismaModule, CloudinaryModule],
  providers: [OrganizationsService, OrganizationDataPipe],
  controllers: [OrganizationsController],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
