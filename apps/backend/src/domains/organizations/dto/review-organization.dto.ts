import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewOrganizationDto {
  @ApiPropertyOptional({
    example: 'Registration certificate could not be verified.',
    description: 'Optional note shown to the platform team and stored with the decision.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(300)
  reviewNote?: string;
}
