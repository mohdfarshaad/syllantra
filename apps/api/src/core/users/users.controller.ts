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
import { JwtAuthGuard } from '@/core/auth/guards/jwt-auth.gaurd';
import { RolesGuard } from '../roles-permissions/role.gaurd';
import { ApiFileFields } from '@/shared/decorators/api-file-field.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { Role } from '@prisma/client';
import { UserResponseDto } from './dto/user-response-dto';

@Controller('users')
@ApiBearerAuth('JWT-auth')
@ApiTags('User Management - Admins Only')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @RequirePermissions(Permission.ViewUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get all users with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of users with pagination',
    type: UserResponseDto,
  })
  getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @CurrentUser() user: User,
    userRole: Role,
  ) {
    return this.usersService.findAllUsers(
      parseInt(page, 10),
      parseInt(limit, 10),
      user,
      userRole,
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get user by id' })
  @ApiResponse({
    status: 200,
    description: 'User retrived successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'User not found',
  })
  getUserByid(@Param('id') userId: string) {
    return this.usersService.findById(userId);
  }

  @Post()
  @RequirePermissions(Permission.CreateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Create new user' })
  @ApiFileFields([
    {
      name: 'avatar',
      description: 'Avatar (max 5MB)',
      maxSize: '5MB',
    },
  ])
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'User already exists',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your user',
  })
  createUser(
    @Body() createUserDto: CreateUserDto,
    @UploadedFiles() files: { avatar?: Express.Multer.File[] },
    @CurrentUser() user: User,
  ) {
    const avatar = files?.avatar?.[0];
    const orgId = user.organizationId || undefined;
    return this.usersService.createUser(createUserDto, avatar, orgId, user);
  }

  @Put(':id')
  @RequirePermissions(Permission.UpdateUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Update user' })
  @ApiFileFields([
    {
      name: 'avatar',
      description: 'Avatar (max 5MB)',
      maxSize: '5MB',
    },
  ])
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'User already exists',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Not your user',
  })
  updateUser(
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFiles() files: { avatar?: Express.Multer.File[] },
    @Param('id') targetUserId: string,
    @CurrentUser() user: User,
  ) {
    const avatar = files?.avatar?.[0];
    return this.usersService.updateUser(
      targetUserId,
      updateUserDto,
      avatar,
      user,
    );
  }

  @AdminsOnly()
  @RequirePermissions(Permission.DeleteUser)
  @ApiOperation({ summary: 'Disable user' })
  @Put('disable/:id')
  disableUser(@Param('id') targetUserId: string) {
    return this.usersService.deactivateAccount(targetUserId);
  }

  @AdminsOnly()
  @RequirePermissions(Permission.DeleteUser)
  @ApiOperation({ summary: 'Delete user' })
  @Delete(':id')
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Not your user' })
  @ApiResponse({ status: 404, description: 'User not found' })
  deleteUser(@Param('id') targetUserId: string) {
    return this.usersService.delete(targetUserId);
  }
}
