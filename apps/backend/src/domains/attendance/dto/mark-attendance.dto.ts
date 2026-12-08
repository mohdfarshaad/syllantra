import { AttendanceStatus } from '@prisma/client';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class MarkAttendanceDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiPropertyOptional({ description: 'Timetable ID (optional)' })
  @IsUUID()
  @IsOptional()
  timetableId?: string;

  @ApiPropertyOptional({ description: 'Class division ID (optional)' })
  @IsUUID()
  @IsOptional()
  classDivisionId?: string;

  @ApiProperty({ example: '2026-02-18' })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  date: Date;

  @ApiProperty({ enum: AttendanceStatus })
  @IsNotEmpty()
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(255)
  @IsOptional()
  remarks?: string;
}
