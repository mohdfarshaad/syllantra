import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class UpdateTimetableDto {
  @IsNumber()
  @IsNotEmpty()
  dayOfWeek: number;

  @IsNumber()
  @IsNotEmpty()
  periodNumber: number;

  @IsNotEmpty()
  startTime: Date;

  @IsNotEmpty()
  endTime: Date;

  @IsNotEmpty()
  @IsString()
  subjectId: string;

  @IsNotEmpty()
  @IsString()
  teacherId: string;

  @IsNotEmpty()
  @IsString()
  classDivisionId: string;
}
