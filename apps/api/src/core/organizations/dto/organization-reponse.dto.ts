import { ApiProperty } from '@nestjs/swagger';

export class OrganizationReponseDto {
  @ApiProperty()
  title: string;

  @ApiProperty()
  bio: string;
}
