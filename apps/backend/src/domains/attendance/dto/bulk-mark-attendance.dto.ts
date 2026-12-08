import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { AttendanceRecordDto } from './attendance-record.dto';
import { Type } from 'class-transformer';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';

export class MarkBulkAttendanceDto {
  @ApiPropertyOptional({ description: 'Timetable slot ID (optional)' })
  @IsUUID()
  @IsOptional()
  timetableId?: string;

  @ApiPropertyOptional({
    description: 'Class division ID for class-level attendance',
  })
  @IsUUID()
  @IsOptional()
  classDivisionId?: string;

  @ApiProperty({ description: 'Attendance date', example: '2026-02-18' })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  date: Date;

  @ApiProperty({ type: [AttendanceRecordDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceRecordDto)
  records: AttendanceRecordDto[];
}
