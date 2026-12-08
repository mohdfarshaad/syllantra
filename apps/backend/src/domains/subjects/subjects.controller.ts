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
import type { Subject } from '@prisma/client';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { SubjectsService } from './subjects.service';
import { SubjectResponseDto } from './dto/subject-response.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('subjects')
@ApiTags('Subjects - Org Admin & Teacher Only')
export class SubjectsController {
  constructor(private readonly subjectService: SubjectsService) {}

  @Get()
  @RequirePermissions(Permission.ViewSubject)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all subjects with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of subjects with pagination',
  })
  getAllSubjects(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.subjectService.findManySubject(
      parseInt(page, 10),
      parseInt(limit, 10),
      user.organizationId,
      search,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewSubject)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject retrieved successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  getSubjectById(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.subjectService.findSubjectById(id, user.organizationId);
  }

  @Post()
  @RequirePermissions(Permission.CreateSubject)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new subject' })
  @ApiResponse({
    status: 201,
    description: 'Subject created successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Subject already exists',
  })
  createSubject(
    @Body() createSubjectDto: CreateSubjectDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Subject> {
    return this.subjectService.createSubject(
      createSubjectDto,
      user.organizationId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateSubject)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject updated successfully',
    type: SubjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  updateSubject(
    @Param('id') id: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Subject> {
    return this.subjectService.updateSubject(
      id,
      updateSubjectDto,
      user.organizationId,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteSubject)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Delete a subject by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Subject deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  deleteSubject(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.subjectService.deleteSubject(id, user.organizationId);
  }
}
