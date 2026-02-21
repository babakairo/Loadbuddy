import { IsString, IsEnum, IsNumber, IsPositive, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VehicleType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateTransporterProfileDto {
  @ApiPropertyOptional({ example: 'Fast Freight Zimbabwe' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ enum: VehicleType, example: VehicleType.FLATBED })
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @ApiProperty({ example: 30, description: 'Vehicle capacity in tons' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  vehicleCapacity: number;

  @ApiProperty({ example: 'ZW-COM-2019-4421' })
  @IsString()
  @MinLength(5)
  licenseNumber: string;

  @ApiPropertyOptional({ example: 'Reliable bulk cargo transport across Zimbabwe.' })
  @IsOptional()
  @IsString()
  bio?: string;
}

export class AddVehicleDto {
  @ApiProperty({ example: 'Hino' })
  @IsString()
  make: string;

  @ApiProperty({ example: '700 Series' })
  @IsString()
  model: string;

  @ApiProperty({ example: 2020 })
  @Type(() => Number)
  @IsNumber()
  year: number;

  @ApiProperty({ example: 'ABF 1234' })
  @IsString()
  plateNumber: string;

  @ApiProperty({ enum: VehicleType })
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @ApiProperty({ example: 30 })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  capacityTons: number;
}
