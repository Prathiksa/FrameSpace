import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(1, { message: 'Please enter your email or username.' })
  identifier!: string;

  @IsString()
  @MinLength(1, { message: 'Please enter your password.' })
  password!: string;
}
