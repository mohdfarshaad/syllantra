import { ApiProperty } from '@nestjs/swagger';

export class TimetableReponseDto {
  @ApiProperty({ example: 'd1b65c4b-8c32-4b94-9345-9b7a6efc3f3e' })
  id: string;

  @ApiProperty({ example: 'Monday' })
  dayOfWeek: number;

  @ApiProperty({ example: '3' })
  periodNumber: number;

  @ApiProperty({ example: '2025-11-10T10:15:00Z' })
  startTime: Date;

  @ApiProperty({ example: '2025-11-10T10:15:00Z' })
  endTime: Date;

  @ApiProperty({ example: 'd1b65c4b-8c32-4b94' })
  subjectId: string;

  @ApiProperty({ example: 'd1b65c4b-8c32-4b94' })
  teacherId: string;

  @ApiProperty({ example: 'd1b65c4b-8c32-4b94' })
  classDivisionId: string;
}
