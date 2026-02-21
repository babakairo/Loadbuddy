import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'tinashe@agroexports.co.zw' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass@1234' })
  @IsString()
  @MinLength(6)
  password: string;
}
