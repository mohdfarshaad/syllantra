import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  rollNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsNotEmpty()
  admissionNumber: string;

  @IsNotEmpty()
  dateOfBirth: Date;

  @IsString()
  @IsNotEmpty()
  guardianName: string;

  @IsString()
  @IsNotEmpty()
  guardianContact: string;

  @IsNotEmpty()
  admissionDate: Date;

  @IsNotEmpty()
  classDivisionId: string;
}
