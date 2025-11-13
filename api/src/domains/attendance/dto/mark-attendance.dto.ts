import { AttendanceStatus } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class MarkAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @IsUUID()
  @IsNotEmpty()
  timetableId: string;

  @IsNotEmpty()
  date: Date;

  @IsNotEmpty()
  @IsEnum({ default: AttendanceStatus.ABSENT })
  status: AttendanceStatus;

  @IsString()
  @IsOptional()
  remarks: string;

  @IsNotEmpty()
  createdAt: Date;
}
