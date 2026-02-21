import { IsNumber, IsPositive, IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateBidDto {
  @ApiProperty({ example: 1100, description: 'Proposed price in USD' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  proposedPrice: number;

  @ApiProperty({ example: '2025-03-25T06:00:00.000Z' })
  @IsDateString()
  proposedPickupDate: string;

  @ApiPropertyOptional({ example: 'Experienced with grain transport. Can provide moisture-proof covering.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
