import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateClassDivisonsDto {
  @ApiPropertyOptional({ example: 'Grade 10' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  gradeLevel?: string;

  @ApiPropertyOptional({ example: 'A' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  divisionName?: string;

  @ApiPropertyOptional({ example: 'Grade 10 - A' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;
}
