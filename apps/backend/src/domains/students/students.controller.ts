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
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../../core/roles-permissions/permissions.enum';
import { StudentsService } from './students.service';
import { StudentReponseDto } from './dto/students-response.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('students')
@ApiTags('Students Management - Org Admin & Teacher Only')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @RequirePermissions(Permission.ViewStudent)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all students with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'classDivisionId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, type: StudentReponseDto })
  getAllStudents(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('classDivisionId') classDivisionId?: string,
    @Query('search') search?: string,
  ) {
    return this.studentsService.findManyStudents(
      parseInt(page, 10),
      parseInt(limit, 10),
      user.organizationId,
      classDivisionId,
      search,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewStudent)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a student by its ID' })
  @ApiResponse({ status: 200, type: StudentReponseDto })
  getStudentById(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.studentsService.findStudentById(id, user.organizationId);
  }

  @Post()
  @RequirePermissions(Permission.CreateStudent)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new student' })
  @ApiResponse({ status: 201, type: StudentReponseDto })
  createStudent(
    @Body() createStudentDto: CreateStudentDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.studentsService.createStudent(
      createStudentDto,
      user.organizationId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateStudent)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a student by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Student updated successfully',
    type: StudentReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  updateStudent(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.studentsService.updateStudent(
      id,
      updateStudentDto,
      user.organizationId,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteStudent)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Delete a student by its ID' })
  @ApiResponse({ status: 200, description: 'Student deleted successfully' })
  deleteStudent(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.studentsService.deleteStudent(id, user.organizationId);
  }
}
