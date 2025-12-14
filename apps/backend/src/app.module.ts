import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './core/auth/auth.module';
import { PrismaModule } from './core/prisma/prisma.module';
import { PrismaService } from './core/prisma/prisma.service';
import { OrganizationsModule } from './domains/organizations/organizations.module';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from './core/roles-permissions/role.guard';
import { JwtAuthGuard } from './core/auth/guards/jwt-auth.guard';
import { RolesPermissionsModule } from './core/roles-permissions/roles-persmissions.module';
import { PermissionsGuard } from './core/roles-permissions/permissions.guard';
import { StudentsModule } from './domains/students/students.module';
import { ClassDivisionsModule } from './domains/class-divisions/class-divisions.module';
import { SubjectsModule } from './domains/subjects/subjects.module';
import { TimetableModule } from './domains/timetable/timetable.module';
import { AttendanceModule } from './domains/attendance/attendance.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    OrganizationsModule,
    PrismaModule,
    RolesPermissionsModule,
    StudentsModule,
    ClassDivisionsModule,
    SubjectsModule,
    TimetableModule,
    AttendanceModule,
  ],
  providers: [
    PrismaService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
})
export class AppModule {}
