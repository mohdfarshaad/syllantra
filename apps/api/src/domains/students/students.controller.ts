import {
  OrgAdminOnly,
  OrgUsersOnly,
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
import type { Student, User } from '@prisma/client';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../../core/roles-permissions/permissions.enum';
import { StudentsService } from './students.service';
import { StudentReponseDto } from './dto/students-response.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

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
  @ApiResponse({
    status: 200,
    description: 'List of students with pagination',
    type: StudentReponseDto,
  })
  getAllStudents(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.studentsService.findManyStudents(
      parseInt(page, 1),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewStudent)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a Student by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Student retrieved successfully',
    type: StudentReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async getStudentById(@Param('id') id: string) {
    return this.studentsService.findStudentById(id);
  }

  @Post()
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new student' })
  @ApiResponse({
    status: 201,
    description: 'Student created successfully',
    type: StudentReponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Student already exists',
  })
  async createStudent(
    @Body() createStudentDto: CreateStudentDto,
    @CurrentUser() user: User,
  ) {
    const organizationId = user.organizationId || undefined;
    return this.studentsService.createStudent(createStudentDto, organizationId);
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
  @ApiResponse({ status: 403, description: 'Forbidden: Not your Student' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async updateStudent(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ): Promise<Student> {
    return this.studentsService.updateStudent(id, updateStudentDto);
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteStudent)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Delete a Student by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Student deleted successfully',
  })
  @ApiResponse({ status: 403, description: 'Forbidden: Not your Student' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async deleteStudent(@Param('id') id: string) {
    return this.studentsService.deleteStudent(id);
  }
}
