import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrgType } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateOrganizationDto {
  @ApiProperty({
    example: 'Greenfield International School',
    description: 'Official name of the school or institution',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({
    example: 'A premier CBSE-affiliated institution.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(300)
  bio?: string;

  @ApiPropertyOptional({ example: OrgType.SCHOOL, enum: OrgType })
  @IsEnum(OrgType)
  @IsOptional()
  type?: OrgType;

  @ApiPropertyOptional({ example: 'CBSE' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  affiliation?: string;

  @ApiPropertyOptional({ example: 'SCH12345' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  registrationCode?: string;

  @ApiPropertyOptional({ example: 'info@greenfield.edu' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: '+91 9876543210' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'https://greenfield.edu' })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  website?: string;

  @ApiPropertyOptional({ example: '123 Main Road, Malappuram' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  address?: string;

  @ApiPropertyOptional({ example: 'Malappuram' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'Kerala' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  state?: string;

  @ApiPropertyOptional({ example: '676505' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  postalCode?: string;

  @ApiPropertyOptional({ example: 'India' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  country?: string;

  @ApiPropertyOptional({ example: 'Dr. Ramesh Nair' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  principalName?: string;

  @ApiPropertyOptional({ example: 'Farhan Ali' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  adminName?: string;

  @ApiPropertyOptional({ example: 'admin@greenfield.edu' })
  @IsEmail()
  @IsOptional()
  adminEmail?: string;

  @ApiPropertyOptional({ example: '+91 9998887776' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  adminPhone?: string;

  @ApiPropertyOptional({ example: '2025-2026' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  academicYear?: string;

  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  timezone?: string;

  @ApiPropertyOptional({ example: 'https://cdn.syllantra.app/logos/greenfield.png' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  logoUrl?: string;
}
