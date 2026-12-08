import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrgType } from '@prisma/client';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class OnboardTenantDto {
  // --- Institution Details ---
  @ApiProperty({
    example: 'Springfield Academy',
    description: 'Institution or school name',
  })
  @IsString()
  @IsNotEmpty()
  organizationName: string;

  @ApiPropertyOptional({
    example: OrgType.SCHOOL,
    enum: OrgType,
    description: 'Organization type',
  })
  @IsEnum(OrgType)
  @IsOptional()
  type?: OrgType;

  @ApiPropertyOptional({
    example: 'CBSE',
    description: 'Affiliation or educational board',
  })
  @IsString()
  @IsOptional()
  affiliation?: string;

  @ApiPropertyOptional({
    example: 'REG-2025-001',
    description: 'Government or state registration code',
  })
  @IsString()
  @IsOptional()
  registrationCode?: string;

  @ApiPropertyOptional({
    example: 'contact@springfieldacademy.edu',
    description: 'Official school contact email',
  })
  @IsEmail()
  @IsOptional()
  organizationEmail?: string;

  @ApiPropertyOptional({
    example: '+1 555-0199',
    description: 'School phone number',
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({
    example: 'https://springfield.edu',
    description: 'School website',
  })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiPropertyOptional({
    example: '123 Education Lane',
    description: 'Campus address',
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: 'Springfield' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Illinois' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ example: 'USA' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: '62701' })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiPropertyOptional({ example: '2025-2026' })
  @IsString()
  @IsOptional()
  academicYear?: string;

  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  @IsString()
  @IsOptional()
  timezone?: string;

  // --- Administrator Details ---
  @ApiProperty({
    example: 'Dr. Jane Smith',
    description: 'Primary administrator full name',
  })
  @IsString()
  @IsNotEmpty()
  adminName: string;

  @ApiProperty({
    example: 'admin_jane',
    description: 'Unique administrator username',
  })
  @IsString()
  @IsNotEmpty()
  adminUsername: string;

  @ApiProperty({
    example: 'admin@springfieldacademy.edu',
    description: 'Administrator email for login',
  })
  @IsEmail()
  @IsNotEmpty()
  adminEmail: string;

  @ApiProperty({
    example: 'StrongPassword123!',
    description: 'Administrator account password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  // --- Initial Academic Setup ---
  @ApiPropertyOptional({
    example: ['Grade 9 - A', 'Grade 10 - A'],
    description: 'Initial class divisions to bootstrap',
    type: [String],
  })
  @IsArray()
  @IsOptional()
  initialClasses?: string[];
}
