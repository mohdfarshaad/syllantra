import { ApiProperty } from '@nestjs/swagger';

export class StudentReponseDto {
  @ApiProperty({ example: 'John Doe' })
  fullName: string;

  @ApiProperty({ example: '10' })
  rollNumber: string;

  @ApiProperty({ example: '' })
  imageUrl?: string;

  @ApiProperty()
  admissionNumber: string;

  @ApiProperty()
  dateOfBirth: Date;

  @ApiProperty()
  guardianName: string;

  @ApiProperty()
  guardianContact: string;

  @ApiProperty()
  admissionDate: Date;

  @ApiProperty()
  OrganzationId: string;

  @ApiProperty()
  classId: string;
}
