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

import { TimetableService } from './timetable.service';
import { TimetableReponseDto } from './dto/timetable-response.dto';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { UpdateTimetableDto } from './dto/update-timetable.dto';
import type { TimeTable } from '@prisma/client';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('Timetable')
@ApiTags('Timetable - Org Admin & Teacher Only')
export class TimetableController {
  constructor(private readonly timetableService: TimetableService) {}

  @Get()
  @OrgUsersOnly()
  @RequirePermissions(Permission.ViewTimetable)
  @ApiOperation({ summary: 'Get all Timetable with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of Timetable with pagination',
    schema: {
      example: {
        statusCode: 201,
        message: 'Timetable created successfully',
        type: TimetableReponseDto,
      },
    },
  })
  getAllSubjects(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.timetableService.findManyTimetable(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewTimetable)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a Timetable by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable retrieved successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  async getTimetable(@Param('id') id: string): Promise<TimeTable> {
    return this.timetableService.findTimetableById(id);
  }

  @Post()
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new Timetable' })
  @ApiResponse({
    status: 201,
    description: 'Timetable created successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Timetable already exists',
  })
  async createTimetable(
    @Body() createTimetableDto: CreateTimetableDto,
  ): Promise<TimeTable> {
    return this.timetableService.createTimetable(createTimetableDto);
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateTimetable)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a Timetable by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable updated successfully',
    type: TimetableReponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Timetable',
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  async updateTimetable(
    @Param('id') id: string,
    @Body() updateTimetableDto: UpdateTimetableDto,
  ): Promise<TimeTable> {
    return this.timetableService.updateTimetable(id, updateTimetableDto);
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteTimetable)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete a Timetable by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Timetable deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Timetable',
  })
  @ApiResponse({ status: 404, description: 'Timetable not found' })
  async deleteTimetable(@Param('id') id: string) {
    return this.timetableService.deleteTimetable(id);
  }
}
