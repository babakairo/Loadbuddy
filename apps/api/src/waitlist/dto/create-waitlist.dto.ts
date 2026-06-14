import { IsString, IsNotEmpty, IsEnum, IsOptional, Matches, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class CreateWaitlistDto {
  @ApiProperty({ example: 'Tafadzwa' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Moyo' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '+263771234567' })
  @Matches(/^\+263[0-9]{9}$/, {
    message: 'WhatsApp must be a valid Zimbabwe number (+263XXXXXXXXX)',
  })
  whatsapp: string;

  @ApiProperty({ example: 'Harare' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ enum: Role, example: Role.TRANSPORTER })
  @IsEnum(Role, { message: 'Role must be SHIPPER, TRANSPORTER, or ADMIN' })
  role: Role;

  @ApiProperty({ example: 'Owner-driver (1 truck)' })
  @IsString()
  @IsNotEmpty()
  businessType: string;

  @ApiPropertyOptional({ example: '1', description: 'Required for transporters' })
  @ValidateIf((o: CreateWaitlistDto) => o.role === Role.TRANSPORTER)
  @IsString()
  @IsNotEmpty({ message: 'Number of vehicles is required for transporters' })
  vehicleCount?: string;

  @ApiPropertyOptional({ example: 'Harare ↔ Bulawayo' })
  @IsOptional()
  @IsString()
  primaryRoute?: string;
}
