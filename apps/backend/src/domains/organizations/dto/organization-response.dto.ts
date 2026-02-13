import { ApiProperty } from '@nestjs/swagger';

export class OrganizationResponseDto {
  @ApiProperty({ example: 'd1b65c4b-8c32-4b94-9345-9b7a6efc3f3e' })
  id: string;

  @ApiProperty({ example: 'Greenfield International School' })
  title: string;

  @ApiProperty({ example: 'A premier CBSE-affiliated institution.' })
  bio?: string;

  @ApiProperty({ example: 'School' })
  type?: string;

  @ApiProperty({ example: 'CBSE' })
  affiliation?: string;

  @ApiProperty({ example: 'SCH12345' })
  registrationCode?: string;

  @ApiProperty({ example: 'info@greenfield.edu' })
  email?: string;

  @ApiProperty({ example: '+91 9876543210' })
  phone?: string;

  @ApiProperty({ example: 'https://greenfield.edu' })
  website?: string;

  @ApiProperty({ example: '123 Main Road, Malappuram' })
  address?: string;

  @ApiProperty({ example: 'Malappuram' })
  city?: string;

  @ApiProperty({ example: 'Kerala' })
  state?: string;

  @ApiProperty({ example: '676505' })
  postalCode?: string;

  @ApiProperty({ example: 'India' })
  country?: string;

  @ApiProperty({ example: 'Dr. Ramesh Nair' })
  principalName?: string;

  @ApiProperty({ example: 'Farhan Ali' })
  adminName?: string;

  @ApiProperty({ example: 'admin@greenfield.edu' })
  adminEmail?: string;

  @ApiProperty({ example: '+91 9998887776' })
  adminPhone?: string;

  @ApiProperty({ example: '2025-2026' })
  academicYear?: string;

  @ApiProperty({ example: 'Asia/Kolkata' })
  timezone?: string;

  @ApiProperty({ example: 'en' })
  preferredLang?: string;

  @ApiProperty({ example: 'https://cdn.cohort360.app/logos/greenfield.png' })
  logoUrl?: string;

  @ApiProperty({
    example: 'https://cdn.cohort360.app/docs/greenfield_cert.pdf',
  })
  verificationDoc?: string;

  @ApiProperty({ example: '2025-11-10T10:15:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-11-11T08:45:00Z' })
  updatedAt: Date;
}
