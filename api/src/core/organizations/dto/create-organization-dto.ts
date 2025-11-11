import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateOrganizationDto {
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
  bio: string;

  @IsEmail()
  email: string;

  password: string;
}
