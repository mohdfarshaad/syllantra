import {
  AdminsOnly,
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
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization-dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import type { Organization } from '@prisma/client';
import { OrgType } from '@prisma/client';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../../core/roles-permissions/permissions.enum';
import { OrganizationResponseDto } from './dto/organization-response.dto';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@Controller('organizations')
@ApiTags('Organization Management - Super & Org Admin Only')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  @RequirePermissions(Permission.ViewOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Get all organizations with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of organizations with pagination',
    type: OrganizationResponseDto,
  })
  getAllOrganizations(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('type') type: OrgType = OrgType.SCHOOL,
  ) {
    return this.organizationsService.getAllOrganizations(
      parseInt(page, 10),
      parseInt(limit, 10),
      type,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewOrganization)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization retrieved successfully',
    type: OrganizationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async getOrganizationById(@Param('id') id: string) {
    return this.organizationsService.getOrganizationsById(id);
  }

  @Post()
  @RequirePermissions(Permission.CreateOrganization)
  @SuperAdminOnly()
  @ApiBody({ type: CreateOrganizationDto })
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({
    status: 201,
    description: 'Organization created successfully',
    type: OrganizationResponseDto,
  })
  async createOrganization(
    @Body() createOrganizationDto: CreateOrganizationDto,
  ) {
    return this.organizationsService.createOrganization(createOrganizationDto);
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateOrganization)
  @AdminsOnly()
  @ApiOperation({ summary: 'Update a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully',
    type: OrganizationResponseDto,
  })
  async updateOrganization(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
  ): Promise<Organization> {
    return this.organizationsService.updateOrganization(
      id,
      updateOrganizationDto,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization deleted successfully',
  })
  @ApiResponse({ status: 403, description: 'Forbidden: Not your course' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async deleteOrganization(@Param('id') id: string) {
    return this.organizationsService.deleteOrganization(id);
  }
}
