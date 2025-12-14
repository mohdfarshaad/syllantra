import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateClassDivisonsDto {
  @IsNotEmpty()
  @IsString()
  gradeLevel: string;

  @IsNotEmpty()
  @IsString()
  divisionName: string;

  @IsNotEmpty()
  @IsString()
  fullName: string;
}
