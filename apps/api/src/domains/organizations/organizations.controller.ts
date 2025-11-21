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
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization-dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import type { Organization, User } from '@prisma/client';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../../core/roles-permissions/permissions.enum';
import { OrganizationResponseDto } from './dto/organization-response.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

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
    schema: {
      example: {
        statusCode: 201,
        message: 'Organization created successfully',
        type: OrganizationResponseDto,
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
  @OrgAdminOnly()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'logo', maxCount: 1 }]))
  @ApiBody({
    schema: {
      type: 'object',
      allOf: [
        {
          type: 'object',
          properties: {
            avatar: {
              type: 'string',
              format: 'binary',
              description: 'Organization Logo (max 5MB)',
            },
          },
        },
        { $ref: getSchemaPath(UpdateOrganizationDto) },
      ],
    },
  })
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({
    status: 201,
    description: 'Organization created successfully',
    type: OrganizationResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Organization already exists',
  })
  async createOrganization(
    @Body() createOrganizationDto: CreateOrganizationDto,
    @UploadedFiles() files: { logo?: Express.Multer.File[] },
    @CurrentUser() user: User,
  ) {
    const logo = files?.logo?.[0];
    return this.organizationsService.createOrganization(
      createOrganizationDto,
      user.id,
      logo,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateOrganization)
  @OrgAdminOnly()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'logo', maxCount: 1 }]))
  @ApiOperation({ summary: 'Update a Organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully',
    type: OrganizationResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Forbidden: Not your Organization' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async updateOrganization(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
    @UploadedFiles() files: { logo?: Express.Multer.File[] },
  ): Promise<Organization> {
    const logo = files?.logo?.[0];
    return this.organizationsService.updateOrganization(
      id,
      updateOrganizationDto,
      logo,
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
