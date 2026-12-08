import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateStudentDto {
  @ApiProperty({ example: 'Aarav Sharma' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  @ApiProperty({ example: '12' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  rollNumber: string;

  @ApiProperty({ example: 'ADM-2025-0042' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  admissionNumber: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/student.png' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ example: '2012-04-18' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateOfBirth?: Date;

  @ApiPropertyOptional({ example: 'Rakesh Sharma' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  guardianName?: string;

  @ApiPropertyOptional({ example: '+91 98765 43210' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  guardianContact?: string;

  @ApiPropertyOptional({ example: '2025-06-01' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  admissionDate?: Date;

  @ApiProperty({
    example: '3c92e0c1-12ab-4e5f-b9d0-1a2b3c4d5e6f',
    description: 'Class division the student belongs to',
  })
  @IsUUID()
  @IsNotEmpty()
  classDivisionId: string;
}
