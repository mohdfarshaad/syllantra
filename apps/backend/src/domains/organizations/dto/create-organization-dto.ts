import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrgType } from '@prisma/client';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: 'Greenfield International School',
    description: 'Official name of the school or institution',
  })
  title: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'A premier CBSE-affiliated institution.',
    description: 'Brief description or bio of the organization',
  })
  bio?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'School',
    description: 'Type of organization',
  })
  type?: OrgType;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'CBSE',
    description: 'Affiliation or board name',
  })
  affiliation?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'SCH12345',
    description: 'Official registration or institution code',
  })
  registrationCode?: string;

  @IsEmail()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'info@greenfield.edu',
    description: 'Official contact email',
  })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: '+91 9876543210',
    description: 'Primary contact number',
  })
  phone?: string;

  @IsUrl()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'https://greenfield.edu',
    description: 'Official website URL',
  })
  website?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: '123 Main Road, Malappuram',
    description: 'Full address of the institution',
  })
  address?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Malappuram', description: 'City location' })
  city?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Kerala', description: 'State or region' })
  state?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: '676505', description: 'Postal or ZIP code' })
  postalCode?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'India', description: 'Country name' })
  country?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'Dr. Ramesh Nair',
    description: 'Principal or head of the institution',
  })
  principalName?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'Farhan Ali',
    description: 'Admin or manager responsible for app access',
  })
  adminName?: string;

  @IsEmail()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'admin@greenfield.edu',
    description: 'Admin contact email',
  })
  adminEmail?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: '+91 9998887776',
    description: 'Admin phone number',
  })
  adminPhone?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: '2025-2026', description: 'Academic year' })
  academicYear?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Asia/Kolkata', description: 'Timezone' })
  timezone?: string;

  @IsUrl()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'https://cdn.cohort360.app/logos/greenfield.png',
    description: 'Logo image URL',
  })
  logoUrl?: string;
}
