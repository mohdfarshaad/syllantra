import { IsArray, IsNotEmpty, IsUUID, ValidateNested } from 'class-validator';
import { AttendanceRecordDto } from './attendance-record.dto';
import { Type } from 'class-transformer';
export class MarkBulkAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  timetableId: string;

  @IsNotEmpty()
  date: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceRecordDto)
  records: AttendanceRecordDto[];
}
