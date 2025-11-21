import { ApiProperty } from '@nestjs/swagger';

export class ClassDivisonsResponseDto {
  @ApiProperty({ example: 'class-101' })
  id: string;

  @ApiProperty({ example: '10' })
  gradeLevel: string;

  @ApiProperty({ example: 'G' })
  divisionName: string;

  @ApiProperty({ example: '10 - G' })
  fullName: string;

  @ApiProperty({ example: 'org-3' })
  organizationId: string;
}
