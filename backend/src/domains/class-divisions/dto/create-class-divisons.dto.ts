import { IsNotEmpty, IsString } from 'class-validator';

export class CreateClassDivisonsDto {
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
