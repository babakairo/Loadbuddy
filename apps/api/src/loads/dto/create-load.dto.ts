import {
  IsString,
  IsNumber,
  IsPositive,
  IsDateString,
  MinLength,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateLoadDto {
  @ApiProperty({ example: 'Harare' })
  @IsString()
  @MinLength(2)
  pickupCity: string;

  @ApiProperty({ example: 'Bulawayo' })
  @IsString()
  @MinLength(2)
  deliveryCity: string;

  @ApiProperty({ example: 10, description: 'Tonnage in metric tons' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  @Max(100)
  tonnage: number;

  @ApiProperty({ example: 'Maize grain in 50kg bags, 200 bags total.' })
  @IsString()
  @MinLength(10)
  description: string;

  @ApiPropertyOptional({ example: 'Agricultural Produce' })
  @IsOptional()
  @IsString()
  cargoType?: string;

  @ApiProperty({ example: 1200, description: 'Maximum budget in USD' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  budget: number;

  @ApiProperty({ example: '2025-03-25T06:00:00.000Z' })
  @IsDateString()
  pickupDate: string;

  @ApiProperty({ example: '2025-03-27T18:00:00.000Z' })
  @IsDateString()
  deliveryDeadline: string;

  @ApiPropertyOptional({ example: '+263771100001' })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiPropertyOptional({ example: 'Please ensure proper securing of load.' })
  @IsOptional()
  @IsString()
  notes?: string;
}
