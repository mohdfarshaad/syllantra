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
import { Role } from '../roles-permissions/roles.enum';
import { RequirePermissions } from '@/core/roles-permissions/permissions.guard';
import { CurrentUser } from '@/core/users/current-user.decorator';
import type { User } from '@prisma/client';

@Controller('users')
@ApiBearerAuth('JWT-auth')
@ApiTags('User Management - Admins Only')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @RequirePermissions(Permission.ViewUser, Permission.ViewTeacher)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get all users with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'List of users with pagination',
    schema: {
      example: {
        statusCode: 201,
        message: 'User created successfully',
        data: {
          user: {
            id: 'cf86cd7994390mluj11',
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            avatarUrl: 'cd7994qweqejqe8eu1cf8639011',
            Role: 'Teacher',
            isActive: true,
            lastLoginAt: '',
          },
        },
      },
    },
  })
  getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.usersService.findAllUsers(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  @RequirePermissions(Permission.ViewUser)
  @AdminsOnly()
  @ApiOperation({ summary: 'Get user by id' })
  @ApiResponse({
    status: 200,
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
  @ApiFileFields(
    [
      {
        name: 'avatar',
        description: 'Avatar (max 5MB)',
        maxSize: '5MB',
      },
    ],
    [
      {
        name: 'firstName',
        type: 'string',
        required: true,
        example: 'John',
      },
      {
        name: 'lastName',
        type: 'string',
        required: true,
        example: 'Doe',
      },
      {
        name: 'username',
        type: 'string',
        required: true,
        example: 'jonhdoe',
      },

      {
        name: 'email',
        type: 'string',
        required: true,
        example: 'johndoe@example.com',
      },
      {
        name: 'password',
        type: 'string',
        required: true,
        example: '6b7d@263$d1&h8',
      },
      {
        name: 'role',
        type: 'string',
        enum: Object.values(Role),
        description: 'User role',
        example: Role.Teacher,
        required: true,
      },
    ],
  )
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'User created successfully',
        data: {
          user: {
            id: 'cf86cd7994390mluj11',
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            avatarUrl: 'cd7994qweqejqe8eu1cf8639011',
            Role: 'Teacher',
            isActive: true,
            lastLoginAt: '',
          },
        },
      },
    },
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
  @ApiFileFields(
    [
      {
        name: 'avatar',
        description: 'Avatar (max 5MB)',
        maxSize: '5MB',
      },
    ],
    [
      {
        name: 'firstName',
        type: 'string',
        required: true,
        example: 'John',
      },
      {
        name: 'lastName',
        type: 'string',
        required: true,
        example: 'Doe',
      },
      {
        name: 'username',
        type: 'string',
        required: true,
        example: 'jonhdoe',
      },

      {
        name: 'email',
        type: 'string',
        required: true,
        example: 'johndoe@example.com',
      },
      {
        name: 'role',
        type: 'string',
        enum: Object.values(Role),
        description: 'User role',
        example: Role.Teacher,
        required: true,
      },
    ],
  )
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'User created successfully',
        data: {
          user: {
            id: 'cf86cd7994390mluj11',
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            avatarUrl: 'cd7994qweqejqe8eu1cf8639011',
            Role: 'Teacher',
            isActive: true,
            lastLoginAt: '',
          },
        },
      },
    },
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
  ) {
    const avatar = files?.avatar?.[0];
    return this.usersService.updateUser(targetUserId, updateUserDto, avatar);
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
