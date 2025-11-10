import {
  AdminsOnly,
  OrgAdminOnly,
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
} from '@nestjs/swagger';
import { OrganizationReponseDto } from './dto/organization-reponse.dto';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization-dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import type { Organization, User } from '@prisma/client';
import { CurrentUser } from '@/core/users/current-user.decorator';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../roles-permissions/permissions.enum';

@UseGuards(RolesGuard, JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
@RequirePermissions(
  Permission.ManageOrganization,
  Permission.CreateOrganization,
)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Get all organizations with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of organizations with pagination',
    schema: {
      example: {
        statusCode: 201,
        message: 'Organization created successfully',
        data: {
          organization: [
            {
              id: 'cf86cd799439011',
              title: 'ABC Corp',
              bio: 'ABC Corp Founded in 1988...',
              createdAt: '2025-10-20T00:00:00.000Z',
              updatedAt: '2025-10-20T00:00:00.000Z',
            },
          ],
          pagination: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
          },
        },
      },
    },
  })
  getAllOrganizations(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.organizationsService.getAllOrganizations(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @AdminsOnly()
  @ApiOperation({ summary: 'Get a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization retrieved successfully',
    type: OrganizationReponseDto,
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async getOrganizationById(@Param('id') id: string) {
    return this.organizationsService.getOrganizationsById(id);
  }

  @Post()
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({
    status: 201,
    description: 'Organization created successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'Organization created successfully',
        schema: {
          example: {
            organization: [
              {
                id: 'cf86cd799439011',
                title: 'ABC Corp',
                bio: 'ABC Corp Founded in 1988...',
                createdAt: '2025-10-20T00:00:00.000Z',
                updatedAt: '2025-10-20T00:00:00.000Z',
              },
            ],
            pagination: {
              total: 1,
              page: 1,
              limit: 10,
              totalPages: 1,
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Organization already exists',
  })
  async createOragnization(
    @Body() createOrganizationDto: CreateOrganizationDto,
    @CurrentUser() user: User,
  ) {
    return this.organizationsService.createOrganization(
      createOrganizationDto,
      user.id,
    );
  }

  @Put(':id')
  @OrgAdminOnly()
  @ApiOperation({ summary: 'Update a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully',
    type: OrganizationReponseDto,
  })
  @ApiResponse({ status: 403, description: 'Forbidden: Not your Organization' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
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
