import {
  OrgAdminOnly,
  OrgUsersOnly,
  SuperAdminOnly,
} from '@/core/roles-permissions/role.decorator';
import { JwtAuthGuard } from '@/core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/core/roles-permissions/role.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { AttendanceService } from './attendance.service';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { MarkBulkAttendanceDto } from './dto/bulk-mark-attendance.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { AttendanceStatus } from '@prisma/client';
import { AttendanceResponseDto } from './dto/attendance-response.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('attendance')
@ApiTags('Attendance - Org Admin & Teacher Only')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  @RequirePermissions(Permission.ViewAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get attendance session by timetable and date' })
  @ApiQuery({ name: 'timetableId', required: true, type: String })
  @ApiQuery({
    name: 'date',
    required: true,
    type: String,
    example: '2025-11-13',
  })
  @ApiResponse({
    status: 200,
    description: 'Attendance session records',
    type: [AttendanceResponseDto],
  })
  async getAttendanceSession(
    @Query('timetableId') timetableId: string,
    @Query('date') date: string,
  ) {
    const parsedDate = new Date(date);
    return await this.attendanceService.getAttendanceSession(
      timetableId,
      parsedDate,
    );
  }

  @Get('student/:studentId')
  @RequirePermissions(Permission.ViewAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all attendance records for a student' })
  @ApiResponse({
    status: 200,
    description: 'Attendance records retrieved successfully',
    type: [AttendanceResponseDto],
  })
  async getAttendanceStatus(@Param('studentId') studentId: string) {
    return await this.attendanceService.getAttendanceStatus(studentId);
  }

  @Post()
  @RequirePermissions(Permission.CreateAttendance)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Mark single attendance record' })
  @ApiResponse({
    status: 201,
    description: 'Attendance record created successfully',
    type: AttendanceResponseDto,
  })
  async markAttendance(
    @Body() markAttendanceDto: MarkAttendanceDto,
    @CurrentUser() user: User,
  ) {
    const orgId = user.organizationId ?? '';
    return await this.attendanceService.markAttendance(
      markAttendanceDto,
      orgId,
    );
  }

  @Post('bulk')
  @RequirePermissions(Permission.CreateAttendance)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Mark attendance for multiple students' })
  @ApiResponse({
    status: 201,
    description: 'Bulk attendance operation completed',
  })
  async markBulkAttendance(
    @Body() markBulkAttendanceDto: MarkBulkAttendanceDto,
    @CurrentUser() user: User,
  ) {
    const orgId = user.organizationId ?? '';
    return await this.attendanceService.markBulkAttendance(
      markBulkAttendanceDto,
      orgId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateOrganization)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update attendance record' })
  @ApiResponse({
    status: 200,
    description: 'Attendance updated successfully',
    type: AttendanceResponseDto,
  })
  async updateAttendance(
    @Param('id') id: string,
    @Body() body: { status: AttendanceStatus; remarks?: string },
  ) {
    return await this.attendanceService.udpdateAttendance(
      id,
      body.status,
      body.remarks,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteAttendance)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete an attendance record' })
  @ApiResponse({ status: 200, description: 'Attendance deleted successfully' })
  async deleteAttendance(@Param('id') id: string) {
    return await this.attendanceService.deleteAttendance(id);
  }
}
