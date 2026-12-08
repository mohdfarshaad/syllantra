import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateClassDivisonsDto {
  @ApiProperty({ example: 'Grade 10' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  gradeLevel: string;

  @ApiProperty({ example: 'A' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  divisionName: string;

  @ApiPropertyOptional({
    example: 'Grade 10 - A',
    description: 'Defaults to "<gradeLevel> - <divisionName>"',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;
}
