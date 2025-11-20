import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'John Doe',
    description: 'User Full name',
  })
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    example: 'johndoe123',
    description: 'unique username',
  })
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsNotEmpty()
  @IsEmail({}, { message: 'Please provide a valid email' })
  email: string;

  @ApiPropertyOptional({
    example: true,
    description: 'User avater url',
  })
  @IsOptional()
  avatarUrl?: string;

  @ApiPropertyOptional({
    example: 'TEACHER',
    enum: Role,
    description: 'User role',
    default: Role.TEACHER,
  })
  @IsEnum(Role)
  role: Role;

  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be atleast 6 characters long' })
  @MaxLength(16, { message: 'Password must be atleast 16 characters short' })
  password: string;

  @ApiPropertyOptional({
    example: true,
    description: 'User active status',
  })
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    example: '2025-10-19T14:13:25.103Z',
    description: 'User last login date (ISO format)',
  })
  @IsOptional()
  lastLoginAt: Date;
}
