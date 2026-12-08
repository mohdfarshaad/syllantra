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
  UploadedFiles,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Permission } from '../roles-permissions/permissions.enum';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminsOnly } from '../roles-permissions/role.decorator';
import { JwtAuthGuard } from '@/core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../roles-permissions/role.guard';
import { ApiFileFields } from '@/shared/decorators/api-file-field.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { UserResponseDto } from './dto/user-response-dto';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';
import type { UserScope } from './users.service';

@Controller('users')
@ApiBearerAuth('JWT-auth')
@ApiTags('User Management - Admins Only')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private toScope(user: AuthenticatedUser): UserScope {
    return {
      id: user.id,
      role: user.role,
      organizationId: user.organizationId,
    };
  }

  @Get()
  @RequirePermissions(Permission.ViewUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get users with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'role', required: false, enum: Role })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({
    name: 'organizationId',
    required: false,
    type: String,
    description: 'Super administrators only',
  })
  @ApiResponse({
    status: 200,
    description: 'List of users with pagination',
  })
  async getAllUsers(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('role') role?: Role,
    @Query('search') search?: string,
    @Query('organizationId') organizationId?: string,
  ) {
    const scope = this.toScope(currentUser);

    return this.usersService.findAllUsers(
      parseInt(page, 10),
      parseInt(limit, 10),
      {
        role,
        search,
        organizationId:
          scope.role === Role.SUPER_ADMIN
            ? organizationId
            : scope.organizationId,
      },
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get user by id' })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    type: UserResponseDto,
  })
  async getUserById(
    @Param('id') userId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    const user = await this.usersService.findPublicById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (
      currentUser.role === Role.ORG_ADMIN &&
      user.organizationId !== currentUser.organizationId
    ) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  @Post()
  @RequirePermissions(Permission.CreateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Create new user' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  async createUser(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    const user = await this.usersService.createUser(
      createUserDto,
      this.toScope(currentUser),
    );

    return this.usersService.findPublicById(user.id);
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserResponseDto,
  })
  updateUser(
    @Body() updateUserDto: UpdateUserDto,
    @Param('id') targetUserId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.usersService.updateUser(
      targetUserId,
      updateUserDto,
      this.toScope(currentUser),
    );
  }

  @Post(':id/avatar/upload')
  @RequirePermissions(Permission.UpdateUser)
  @AdminsOnly()
  @ApiFileFields([
    {
      name: 'avatar',
      description: 'Avatar (max 5MB)',
      maxSize: '5MB',
    },
  ])
  uploadAvatar(
    @UploadedFiles() files: { avatar?: Express.Multer.File[] },
    @Param('id') targetUserId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    const avatar = files?.avatar?.[0];
    return this.usersService.uploadAvatar(
      targetUserId,
      avatar,
      this.toScope(currentUser),
    );
  }

  @Put(':id/disable')
  @RequirePermissions(Permission.UpdateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Deactivate a user' })
  disableUser(
    @Param('id') targetUserId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.usersService.deactivateAccount(
      targetUserId,
      this.toScope(currentUser),
    );
  }

  @Put(':id/activate')
  @RequirePermissions(Permission.UpdateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Activate a user' })
  activateUser(
    @Param('id') targetUserId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.usersService.activateAccount(
      targetUserId,
      this.toScope(currentUser),
    );
  }

  @Delete(':id')
  @RequirePermissions(Permission.DeleteUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  deleteUser(
    @Param('id') targetUserId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.usersService.delete(targetUserId, this.toScope(currentUser));
  }
}
