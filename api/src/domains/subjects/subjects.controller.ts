import {
  OrgAdminOnly,
  OrgUsersOnly,
  SuperAdminOnly,
} from '@/core/roles-permissions/role.decorator';
import { JwtAuthGuard } from '@/core/auth/guards/jwt-auth.gaurd';
import { RolesGuard } from '@/core/roles-permissions/role.gaurd';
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

import type { Subject, User } from '@prisma/client';
import { CurrentUser } from '@/core/users/current-user.decorator';
import { SubjectsService } from './subjects.service';
import { SubjectResponseDto } from './dto/subject-response.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('subjects')
@ApiTags('Subjects - Org Admin & Teacher Only')
export class SubjectsController {
  constructor(private readonly subjectService: SubjectsService) {}

  @Get()
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all subjects with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of subject with pagination',
    schema: {
      example: {
        statusCode: 201,
        message: 'Subject created successfully',
        type: SubjectResponseDto,
      },
    },
  })
  getAllSubjects(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.subjectService.findManySubject(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a Subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject retrieved successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  async getSubjects(@Param('id') id: string): Promise<Subject> {
    return this.subjectService.findSubjectById(id);
  }

  @Post()
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new Subject' })
  @ApiResponse({
    status: 201,
    description: 'Subject created successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Subject already exists',
  })
  async createSubject(
    @Body() createSubjectDto: CreateSubjectDto,
    @CurrentUser() user: User,
  ): Promise<Subject> {
    const orgId = user.organizationId || undefined;
    return this.subjectService.createSubject(createSubjectDto, orgId);
  }

  @Put(':id')
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a Subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject updated successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Subject',
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  async updateSubject(
    @Param('id') id: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
  ): Promise<Subject> {
    return this.subjectService.updateSubject(id, updateSubjectDto);
  }

  @Delete(':id')
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete a Subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Subject',
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  async deleteSubject(@Param('id') id: string) {
    return this.subjectService.deleteSubject(id);
  }
}
