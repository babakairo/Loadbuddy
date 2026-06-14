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

  // ── Optional marketplace profile (sent by the live-mode registration form) ──

  @ApiPropertyOptional({ example: '+263771234567' })
  @IsOptional()
  @Matches(/^\+263[0-9]{9}$/, {
    message: 'WhatsApp must be a valid Zimbabwe number (+263XXXXXXXXX)',
  })
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'Harare' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Retailer / trader' })
  @IsOptional()
  @IsString()
  businessType?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  vehicleCount?: string;

  @ApiPropertyOptional({ example: 'Harare ↔ Bulawayo' })
  @IsOptional()
  @IsString()
  primaryRoute?: string;
}
