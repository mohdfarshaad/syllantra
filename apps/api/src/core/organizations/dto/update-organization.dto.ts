import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ABC Corp',
    description: 'Organization Name',
  })
  title: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'The ABC Corp is a comapany founded in ....',
    description: 'Organization description',
  })
  bio?: string;
}
