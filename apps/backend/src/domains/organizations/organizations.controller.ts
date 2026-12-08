import {
  AdminsOnly,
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
  NotFoundException,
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
import { OrgType, OrganizationStatus, Role } from '@prisma/client';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { Permission } from '../../core/roles-permissions/permissions.enum';
import { OrganizationResponseDto } from './dto/organization-response.dto';
import { ReviewOrganizationDto } from './dto/review-organization.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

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
  @ApiQuery({ name: 'type', required: false, enum: OrgType })
  @ApiQuery({ name: 'status', required: false, enum: OrganizationStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of organizations with pagination',
    type: OrganizationResponseDto,
  })
  getAllOrganizations(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('type') type?: OrgType,
    @Query('search') search?: string,
    @Query('status') status?: OrganizationStatus,
  ) {
    return this.organizationsService.getAllOrganizations(
      parseInt(page, 10),
      parseInt(limit, 10),
      type,
      search,
      status,
    );
  }

  @Get('platform/stats')
  @RequirePermissions(Permission.ViewOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Get platform-wide statistics' })
  getPlatformStats() {
    return this.organizationsService.getPlatformStats();
  }

  @Get('platform/overview')
  @RequirePermissions(Permission.ViewOrganization)
  @SuperAdminOnly()
  @ApiOperation({
    summary: 'Get every organization with aggregated entity counts',
  })
  getOrganizationsOverview() {
    return this.organizationsService.getOrganizationsOverview();
  }

  @Get('current')
  @RequirePermissions(Permission.ViewOrganization)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get current user organization' })
  @ApiResponse({
    status: 200,
    description: 'Current organization retrieved successfully',
    type: OrganizationResponseDto,
  })
  async getCurrentOrganization(@CurrentUser() user: AuthenticatedUser) {
    return this.organizationsService.getCurrentOrganization(
      user.organizationId ?? '',
    );
  }

  @Get('stats')
  @RequirePermissions(Permission.ViewOrganization)
  @OrgUsersOnly()
  @ApiOperation({ summary: 'Get organization dashboard statistics' })
  @ApiResponse({
    status: 200,
    description: 'Organization statistics retrieved successfully',
  })
  async getOrganizationStats(@CurrentUser() user: AuthenticatedUser) {
    return this.organizationsService.getOrganizationStats(
      user.organizationId ?? '',
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewOrganization)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get an organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization retrieved successfully',
    type: OrganizationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async getOrganizationById(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (user.role === Role.ORG_ADMIN && user.organizationId !== id) {
      throw new NotFoundException('Organization not found');
    }

    return this.organizationsService.getOrganizationsById(id);
  }

  @Post(':id/approve')
  @RequirePermissions(Permission.UpdateOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Approve a pending institution onboarding request' })
  @ApiResponse({
    status: 201,
    description: 'Institution approved. Its administrators can now sign in.',
    type: OrganizationResponseDto,
  })
  approveOrganization(@Param('id') id: string) {
    return this.organizationsService.approveOrganization(id);
  }

  @Post(':id/reject')
  @RequirePermissions(Permission.UpdateOrganization)
  @SuperAdminOnly()
  @ApiBody({ type: ReviewOrganizationDto })
  @ApiOperation({ summary: 'Reject a pending institution onboarding request' })
  @ApiResponse({
    status: 201,
    description: 'Institution rejected. Sign-in remains disabled.',
    type: OrganizationResponseDto,
  })
  rejectOrganization(
    @Param('id') id: string,
    @Body() dto: ReviewOrganizationDto,
  ) {
    return this.organizationsService.rejectOrganization(id, dto.reviewNote);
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
  createOrganization(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationsService.createOrganization(createOrganizationDto);
  }

  @Put('current')
  @RequirePermissions(Permission.UpdateOrganization)
  @OrgAdminOnly()
  @ApiBody({ type: UpdateOrganizationDto })
  @ApiOperation({ summary: 'Update current organization' })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully',
    type: OrganizationResponseDto,
  })
  updateCurrentOrganization(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.updateCurrentOrganization(
      user.organizationId ?? '',
      dto,
    );
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Update an organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully',
    type: OrganizationResponseDto,
  })
  updateOrganization(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.updateOrganization(
      id,
      updateOrganizationDto,
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteOrganization)
  @SuperAdminOnly()
  @ApiOperation({ summary: 'Delete an organization by its ID' })
  @ApiResponse({
    status: 200,
    description: 'Organization deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  deleteOrganization(@Param('id') id: string) {
    return this.organizationsService.deleteOrganization(id);
  }
}
