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
import type { ClassDivision } from '@prisma/client';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ClassDivisionsService } from './class-divisions.service';
import { ClassDivisonsResponseDto } from './dto/class-divisons-response.dto';
import { CreateClassDivisonsDto } from './dto/create-class-divisons.dto';
import { UpdateClassDivisonsDto } from './dto/update-class-divisons.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '@/core/roles-permissions/permissions.enum';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('class-divisions')
@ApiTags('Class & Divisions Management - Org Admin Only')
export class ClassDivisionsController {
  constructor(private readonly classDivisionsService: ClassDivisionsService) {}

  @Get()
  @RequirePermissions(Permission.ViewClassDivision)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get all class divisions with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of class divisions with pagination',
  })
  getAllClassDivisions(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.classDivisionsService.findManyClassDivisions(
      parseInt(page, 10),
      parseInt(limit, 10),
      user.organizationId,
      search,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewClassDivision)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get a class division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class division retrieved successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Class division not found' })
  getClassDivisionById(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.classDivisionsService.findClassDivisionById(
      id,
      user.organizationId,
    );
  }

  @Post()
  @RequirePermissions(Permission.CreateClassDivision)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a class division' })
  @ApiResponse({
    status: 201,
    description: 'Class division created successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Class division already exists',
  })
  createClassDivision(
    @Body() createClassDivisonsDto: CreateClassDivisonsDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ClassDivision> {
    return this.classDivisionsService.createClassDivison(
      createClassDivisonsDto,
      user.organizationId,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateClassDivision)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a class division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class division updated successfully',
    type: ClassDivisonsResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Class division not found' })
  updateClassDivision(
    @Param('id') id: string,
    @Body() updateClassDivisonsDto: UpdateClassDivisonsDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ClassDivision> {
    return this.classDivisionsService.updateClassDivison(
      id,
      updateClassDivisonsDto,
      user.organizationId,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteClassDivision)
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Delete a class division by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Class division deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Class division not found' })
  deleteClassDivision(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.classDivisionsService.deleteClassDivision(
      id,
      user.organizationId,
    );
  }
}
