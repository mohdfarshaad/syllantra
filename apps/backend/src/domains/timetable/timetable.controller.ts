import {
  OrgAdminOnly,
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
import { TimetableService } from './timetable.service';
import { TimetableReponseDto } from './dto/timetable-response.dto';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { UpdateTimetableDto } from './dto/update-timetable.dto';
import type { TimeTable } from '@prisma/client';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('timetable')
@ApiTags('Timetable - Org Admin & Teacher Only')
export class TimetableController {
  constructor(private readonly timetableService: TimetableService) {}

  @Get()
  @OrgUsersOnly()
  @RequirePermissions(Permission.ViewTimetable)
  @ApiOperation({ summary: 'Get timetable slots with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 100 })
  @ApiQuery({ name: 'classDivisionId', required: false, type: String })
  @ApiQuery({ name: 'dayOfWeek', required: false, type: Number })
  @ApiQuery({ name: 'teacherId', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of timetable slots with pagination',
  })
  getAllTimetables(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '100',
    @Query('classDivisionId') classDivisionId?: string,
    @Query('dayOfWeek') dayOfWeek?: string,
    @Query('teacherId') teacherId?: string,
  ) {
    return this.timetableService.findManyTimetable(
      parseInt(page, 10),
      parseInt(limit, 10),
      user.organizationId,
      classDivisionId,
      dayOfWeek !== undefined ? parseInt(dayOfWeek, 10) : undefined,
      teacherId,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewTimetable)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a timetable slot by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable retrieved successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  getTimetable(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<TimeTable> {
    return this.timetableService.findTimetableById(id, user.organizationId);
  }

  @Post()
  @RequirePermissions(Permission.CreateTimetable)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new timetable slot' })
  @ApiResponse({
    status: 201,
    description: 'Timetable created successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'A slot already exists for this class and period',
  })
  createTimetable(
    @Body() createTimetableDto: CreateTimetableDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<TimeTable> {
    return this.timetableService.createTimetable(
      createTimetableDto,
      user.organizationId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateTimetable)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a timetable slot by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable updated successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  updateTimetable(
    @Param('id') id: string,
    @Body() updateTimetableDto: UpdateTimetableDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<TimeTable> {
    return this.timetableService.updateTimetable(
      id,
      updateTimetableDto,
      user.organizationId,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteTimetable)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Delete a timetable slot by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  deleteTimetable(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.timetableService.deleteTimetable(id, user.organizationId);
  }
}
