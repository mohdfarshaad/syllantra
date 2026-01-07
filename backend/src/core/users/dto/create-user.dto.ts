import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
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

  @ApiProperty({
    example: 'strongPassword123',
    description: 'User password (minimum 6 characters)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be atleast 6 characters long' })
  @MaxLength(16, { message: 'Password must be atleast 16 characters short' })
  password: string;

  @ApiPropertyOptional({
    example: 'TEACHER',
    enum: Role,
    description: 'User role',
    default: Role.TEACHER,
  })
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({
    example: 'abc-123',
    description: 'Organization ID',
  })
  orgId?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  avatar?: any;
}
