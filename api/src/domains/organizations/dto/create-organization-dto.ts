import { ApiProperty } from '@nestjs/swagger';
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
  @ApiProperty({
    example: 'A premier CBSE-affiliated institution.',
    description: 'Brief description or bio of the organization',
  })
  bio?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'School', description: 'Type of organization' })
  type?: OrgType;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'CBSE', description: 'Affiliation or board name' })
  affiliation?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'SCH12345',
    description: 'Official registration or institution code',
  })
  registrationCode?: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({
    example: 'info@greenfield.edu',
    description: 'Official contact email',
  })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: '+91 9876543210',
    description: 'Primary contact number',
  })
  phone?: string;

  @IsUrl()
  @IsOptional()
  @ApiProperty({
    example: 'https://greenfield.edu',
    description: 'Official website URL',
  })
  website?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: '123 Main Road, Malappuram',
    description: 'Full address of the institution',
  })
  address?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Malappuram', description: 'City location' })
  city?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Kerala', description: 'State or region' })
  state?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: '676505', description: 'Postal or ZIP code' })
  postalCode?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'India', description: 'Country name' })
  country?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'Dr. Ramesh Nair',
    description: 'Principal or head of the institution',
  })
  principalName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'Farhan Ali',
    description: 'Admin or manager responsible for app access',
  })
  adminName?: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({
    example: 'admin@greenfield.edu',
    description: 'Admin contact email',
  })
  adminEmail?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: '+91 9998887776',
    description: 'Admin phone number',
  })
  adminPhone?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: '2025-2026', description: 'Academic year' })
  academicYear?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Asia/Kolkata', description: 'Timezone' })
  timezone?: string;

  @IsUrl()
  @IsOptional()
  @ApiProperty({
    example: 'https://cdn.cohort360.app/logos/greenfield.png',
    description: 'Logo image URL',
  })
  logoUrl?: string;
}
