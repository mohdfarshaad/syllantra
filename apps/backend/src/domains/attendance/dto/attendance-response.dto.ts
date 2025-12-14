import { ApiProperty } from '@nestjs/swagger';
import { AttendanceStatus } from '@prisma/client';

class StudentShortDto {
  @ApiProperty() id: string;
  @ApiProperty() fullName: string;
  @ApiProperty() rollNumber: string;
  @ApiProperty() admissionNumber: string;
}

class TeacherShortDto {
  @ApiProperty() id: string;
  @ApiProperty() fullName: string;
}

class SubjectShortDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ required: false }) code?: string;
}

class TimeTableShortDto {
  @ApiProperty() id: string;
  @ApiProperty() dayOfWeek: number;
  @ApiProperty() periodNumber: number;
  @ApiProperty({ type: String }) startTime: string;
  @ApiProperty({ type: String }) endTime: string;

  @ApiProperty({ type: () => SubjectShortDto })
  subject: SubjectShortDto;

  @ApiProperty({ type: () => TeacherShortDto })
  teacher: TeacherShortDto;
}

export class AttendanceResponseDto {
  @ApiProperty({ example: 'd1b65c4b-8c32-4b94-9345-9b7a6efc3f3e' })
  id: string;

  @ApiProperty({ example: '2025-11-10T10:15:00Z', type: String })
  date: string;

  @ApiProperty({
    example: 'PRESENT',
    enum: ['PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE'],
  })
  status: AttendanceStatus;

  @ApiProperty({ example: 'Student arrived late', required: false })
  remarks?: string;

  @ApiProperty({ example: '2025-11-10T10:15:00Z', type: String })
  createdAt: string;

  @ApiProperty({ type: () => StudentShortDto })
  student: StudentShortDto;

  @ApiProperty({ type: () => TimeTableShortDto })
  timeTable: TimeTableShortDto;
}
