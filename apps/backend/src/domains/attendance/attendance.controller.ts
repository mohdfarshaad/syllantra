import {
  OrgUsersOnly,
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
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { AttendanceResponseDto } from './dto/attendance-response.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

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
    example: '2026-02-18',
  })
  @ApiResponse({
    status: 200,
    description: 'Attendance session records',
    type: [AttendanceResponseDto],
  })
  getAttendanceSession(
    @CurrentUser() user: AuthenticatedUser,
    @Query('timetableId') timetableId: string,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getAttendanceSession(
      timetableId,
      new Date(date),
      user.organizationId,
    );
  }

  @Get('class')
  @RequirePermissions(Permission.ViewAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get attendance records for a class on a date' })
  @ApiQuery({ name: 'classDivisionId', required: true, type: String })
  @ApiQuery({
    name: 'date',
    required: true,
    type: String,
    example: '2026-02-18',
  })
  @ApiResponse({
    status: 200,
    description: 'Class attendance records',
    type: [AttendanceResponseDto],
  })
  getClassAttendance(
    @CurrentUser() user: AuthenticatedUser,
    @Query('classDivisionId') classDivisionId: string,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getAttendanceByClassAndDate(
      classDivisionId,
      new Date(date),
      user.organizationId,
    );
  }

  @Get('summary')
  @RequirePermissions(Permission.ViewAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get attendance summary for a class on a date' })
  @ApiQuery({ name: 'classDivisionId', required: true, type: String })
  @ApiQuery({
    name: 'date',
    required: true,
    type: String,
    example: '2026-02-18',
  })
  @ApiResponse({ status: 200, description: 'Attendance summary' })
  getAttendanceSummary(
    @CurrentUser() user: AuthenticatedUser,
    @Query('classDivisionId') classDivisionId: string,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getAttendanceSummary(
      classDivisionId,
      new Date(date),
      user.organizationId,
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
  getAttendanceStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('studentId') studentId: string,
  ) {
    return this.attendanceService.getAttendanceStatus(
      studentId,
      user.organizationId,
    );
  }

  @Post()
  @RequirePermissions(Permission.CreateAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Mark a single attendance record' })
  @ApiResponse({
    status: 201,
    description: 'Attendance record saved successfully',
    type: AttendanceResponseDto,
  })
  markAttendance(
    @Body() markAttendanceDto: MarkAttendanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.markAttendance(
      markAttendanceDto,
      user.organizationId,
    );
  }

  @Post('bulk')
  @RequirePermissions(Permission.CreateAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Mark attendance for multiple students (upsert)' })
  @ApiResponse({
    status: 201,
    description: 'Bulk attendance operation completed',
  })
  markBulkAttendance(
    @Body() markBulkAttendanceDto: MarkBulkAttendanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.markBulkAttendanceUpsert(
      markBulkAttendanceDto,
      user.organizationId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Update an attendance record' })
  @ApiResponse({
    status: 200,
    description: 'Attendance updated successfully',
    type: AttendanceResponseDto,
  })
  updateAttendance(
    @Param('id') id: string,
    @Body() body: UpdateAttendanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.updateAttendance(
      id,
      body.status,
      body.remarks,
      user.organizationId,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteAttendance)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Delete an attendance record' })
  @ApiResponse({ status: 200, description: 'Attendance deleted successfully' })
  deleteAttendance(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.deleteAttendance(
      id,
      user.organizationId,
    );
  }
}
