import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'strongPassword123',
    description: 'User current password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Password must contain 6 characters' })
  currentPassword!: string;

  @ApiProperty({
    example: 'strongPassword321',
    description: 'User new password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Password must contain 6 characters' })
  newPassword!: string;
}
