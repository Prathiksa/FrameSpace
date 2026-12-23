import { IsInt, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateReportDto {
  @IsInt()
  photoId!: number;

  @IsString()
  @MinLength(5, { message: 'Please briefly describe the reason for reporting.' })
  @MaxLength(1000)
  reason!: string;
}
