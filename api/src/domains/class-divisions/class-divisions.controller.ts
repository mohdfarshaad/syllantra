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

import type { ClassDivision, User } from '@prisma/client';
import { CurrentUser } from '@/core/users/current-user.decorator';
import { ClassDivisionsService } from './class-divisions.service';
import { ClassDivisonsResponseDto } from './dto/class-divisons-response.dto';
import { CreateClassDivisonsDto } from './dto/create-class-divisons.dto';
import { UpdateClassDivisonsDto } from './dto/update-class-divisons.dto';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('class divisions')
@ApiTags('Class & Divisions Management - Org Admin Only')
export class ClassDivisionsController {
  constructor(private readonly classDivisionsService: ClassDivisionsService) {}

  @Get()
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all Class Division with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of Class Division with pagination',
    schema: {
      example: {
        statusCode: 201,
        message: 'Class Division created successfully',
        type: ClassDivisonsResponseDto,
      },
    },
  })
  getAllOrganizations(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.classDivisionsService.findManyClassDivisions(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a Class Division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class Division retrieved successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Class Division not found' })
  async getclassDivisionById(@Param('id') id: string): Promise<ClassDivision> {
    return this.classDivisionsService.findClassDivisionById(id);
  }

  @Post()
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({
    status: 201,
    description: 'Class Division created successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Class Division already exists',
  })
  async createClassDivision(
    @Body() createClassDivisonsDto: CreateClassDivisonsDto,
    @CurrentUser() user: User,
  ): Promise<ClassDivision> {
    const orgId = user.organizationId || undefined;
    return this.classDivisionsService.createClassDivison(
      createClassDivisonsDto,
      orgId,
    );
  }

  @Put(':id')
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a Class Division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class Division updated successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Class Division',
  })
  @ApiResponse({ status: 404, description: 'Class Division not found' })
  async updateClassDivision(
    @Param('id') id: string,
    @Body() updateClassDivisonsDto: UpdateClassDivisonsDto,
  ): Promise<ClassDivision> {
    return this.classDivisionsService.updateClassDivison(
      id,
      updateClassDivisonsDto,
    );
  }

  @Delete(':id')
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete a Class Division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class Division deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your Class Division',
  })
  @ApiResponse({ status: 404, description: 'Class Division not found' })
  async deleteclassDivisions(@Param('id') id: string) {
    return this.classDivisionsService.deleteClassDivision(id);
  }
}
