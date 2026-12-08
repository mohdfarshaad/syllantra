import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateTimetableDto {
  @ApiProperty({
    example: 1,
    description: 'Day of week (0 = Sunday, 1 = Monday, ... 6 = Saturday)',
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ example: 1, description: 'Period number within the day' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  periodNumber: number;

  @ApiProperty({ example: '1970-01-01T08:30:00.000Z' })
  @Type(() => Date)
  @IsDate()
  startTime: Date;

  @ApiProperty({ example: '1970-01-01T09:15:00.000Z' })
  @Type(() => Date)
  @IsDate()
  endTime: Date;

  @ApiProperty({ example: '3c92e0c1-12ab-4e5f-b9d0-1a2b3c4d5e6f' })
  @IsUUID()
  @IsNotEmpty()
  subjectId: string;

  @ApiProperty({ example: '8f14e45f-ceea-467a-9c0b-2c1f5a0f7d21' })
  @IsUUID()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({ example: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed' })
  @IsUUID()
  @IsNotEmpty()
  classDivisionId: string;
}
