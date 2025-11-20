import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({ example: 'd7f8c4b2-91ae-4fb1-8e6d-123abc456def' })
  id: string;

  @ApiProperty({ example: 'ORG_ADMIN', enum: Role })
  role: Role;

  @ApiProperty({ example: 'John Doe' })
  fullName: string;

  @ApiProperty({ example: 'johndoe' })
  username: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({
    example: 'https://cdn.example.com/avatar.png',
    required: false,
  })
  avatarUrl?: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2025-01-15T10:20:30.000Z', required: false })
  lastLoginAt?: Date;

  @ApiProperty({ example: '2025-01-10T08:15:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T09:45:00.000Z' })
  updatedAt: Date;

  @ApiProperty({
    example: '3c92e0c1-12ab-4e5f-b9d0-1a2b3c4d5e6f',
    required: false,
  })
  organizationId?: string;
}
