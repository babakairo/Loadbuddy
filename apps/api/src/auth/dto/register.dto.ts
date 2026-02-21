import { IsEmail, IsString, IsEnum, MinLength, IsOptional, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'tinashe@agroexports.co.zw' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({ example: 'Tinashe' })
  @IsString()
  @MinLength(2)
  firstName: string;

  @ApiProperty({ example: 'Moyo' })
  @IsString()
  @MinLength(2)
  lastName: string;

  @ApiPropertyOptional({ example: '+263771100001' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'Please provide a valid phone number' })
  phone?: string;

  @ApiProperty({ example: 'SecurePass@1234', minLength: 8 })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password: string;

  @ApiProperty({ enum: Role, example: Role.SHIPPER })
  @IsEnum(Role, { message: 'Role must be SHIPPER, TRANSPORTER, or ADMIN' })
  role: Role;
}
